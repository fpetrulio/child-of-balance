#!/usr/bin/env node
/**
 * Costruisce il modulo Foundry di Child of Balance e lo carica nella Assets Library di The Forge.
 *
 * Uso:
 *   node scripts/deploy-forge.mjs --version 0.1.0            build + upload (serve FORGE_API_KEY)
 *   node scripts/deploy-forge.mjs --version 0.1.0 --dry-run  solo build: lo zip resta in foundry/dist/
 *
 * Gira dalla GitHub Action "Deploy su The Forge", che parte solo a comando (workflow_dispatch).
 *
 * Cosa fa:
 *   1. legge foundry/child-of-balance/module.json (se manca si ferma: il modulo nasce dopo il Gate F);
 *   2. compila i compendi da packs/_source/<nome>/*.json in LevelDB (packs/<nome>/);
 *   3. crea lo zip versionato, senza sorgenti JSON né lock di LevelDB;
 *   4. carica lo zip in <cartella>/<versione>/ e poi module.json in <cartella>/module.json,
 *      con "manifest" e "download" che puntano agli URL della Assets Library.
 *   L'URL di module.json non cambia fra le versioni: su The Forge si installa una volta da
 *   Bazaar → Install From Manifest, poi ogni deploy compare come aggiornamento del modulo.
 *
 * API di The Forge (la stessa del modulo client ufficiale): POST /api/assets/upload, multipart
 * path + file, header Access-Key. La chiave deve avere il permesso "write-assets".
 */
import { readFile, writeFile, readdir, rm, mkdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { compilePack } from "@foundryvtt/foundryvtt-cli";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MODULE_DIR = join(ROOT, "child-of-balance");
const DIST = join(ROOT, "dist");
const FORGE_URL = process.env.FORGE_URL || "https://forge-vtt.com";

function args(argv) {
  const o = { dryRun: false, version: undefined, folder: "child-of-balance/module" };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--dry-run") o.dryRun = true;
    else if (argv[i] === "--version") o.version = argv[++i];
    else if (argv[i] === "--folder") o.folder = argv[++i];
    else throw new Error(`Opzione sconosciuta: ${argv[i]}`);
  }
  return o;
}

function fail(msg) {
  console.error(`ERRORE: ${msg}`);
  process.exit(1);
}

async function upload(apiKey, path, data, type) {
  const name = path.split("/").pop();
  const form = new FormData();
  form.append("path", path);
  form.append("file", new Blob([data], { type }), name);
  const res = await fetch(`${FORGE_URL}/api/assets/upload`, { method: "POST", headers: { "Access-Key": apiKey }, body: form });
  const body = await res.json().catch(() => null);
  if (!res.ok || body?.error) throw new Error(`The Forge ${res.status}: ${body?.error ?? res.statusText} (${path})`);
  if (!body?.url) throw new Error(`Caricato ${path}, ma The Forge non ha restituito l'URL`);
  console.log(`  caricato ${path}`);
  return body.url;
}

async function main() {
  const o = args(process.argv.slice(2));
  const manifestPath = join(MODULE_DIR, "module.json");
  if (!existsSync(manifestPath)) {
    fail("foundry/child-of-balance/module.json non esiste ancora. Il modulo si crea dopo la chiusura del Gate F " +
      "(vedi foundry/child-of-balance/README.md e la Narrative Roadmap). Niente da caricare.");
  }
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  const version = o.version ?? manifest.version;
  if (!/^\d+\.\d+\.\d+$/.test(version ?? "")) fail(`versione non valida: "${version}" (formato atteso 1.2.3)`);
  if (!/^[a-z0-9-]+$/.test(manifest.id ?? "")) fail(`id del modulo non valido in module.json: "${manifest.id}"`);
  manifest.version = version;

  // 1. compendi: packs/_source/<nome>/*.json → packs/<nome>/ (LevelDB)
  for (const pack of manifest.packs ?? []) {
    const name = pack.path.replace(/^packs\//, "");
    const src = join(MODULE_DIR, "packs", "_source", name);
    if (!existsSync(src)) fail(`sorgente del compendio "${name}" mancante: ${relative(ROOT, src)}`);
    const dest = join(MODULE_DIR, "packs", name);
    await rm(dest, { recursive: true, force: true });
    await compilePack(src, dest, { log: false });
    console.log(`compendio ${name} compilato`);
  }

  // 2. module.json con gli URL definitivi (se si carica) e zip versionato
  const base = o.folder.replace(/\/+$/, "");
  const apiKey = process.env.FORGE_API_KEY;
  if (!o.dryRun && !apiKey) fail("FORGE_API_KEY mancante: impostala come secret del repository (Settings → Secrets → Actions).");

  await mkdir(DIST, { recursive: true });
  const zipName = `${manifest.id}-${version}.zip`;
  const zipPath = join(DIST, zipName);
  await rm(zipPath, { force: true });

  // URL definitivi: si conoscono solo dopo il primo upload, quindi lo zip contiene un module.json
  // con il manifest stabile e il download versionato, ricavati dall'URL che The Forge restituisce.
  let downloadUrl = manifest.download ?? "";
  let manifestUrl = manifest.manifest ?? "";
  if (!o.dryRun) {
    const probe = await upload(apiKey, `${base}/.deploy-probe.json`, JSON.stringify({ version }), "application/json");
    const root = probe.slice(0, probe.lastIndexOf("/"));
    manifestUrl = `${root}/module.json`;
    downloadUrl = `${root}/${version}/${zipName}`;
  }
  manifest.manifest = manifestUrl;
  manifest.download = downloadUrl;
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");

  execFileSync("zip", ["-r", "-q", zipPath, ".", "-x", "packs/_source/*", "-x", "*/LOCK", "-x", "*.log", "-x", "README.md"], { cwd: MODULE_DIR, stdio: "inherit" });
  const size = (await stat(zipPath)).size;
  console.log(`zip: ${relative(ROOT, zipPath)} (${(size / 1048576).toFixed(1)} MB)`);

  if (o.dryRun) {
    console.log("Prova a secco: nessun upload. Lo zip resta in foundry/dist/.");
    return;
  }

  // 3. upload: prima lo zip della versione, poi il manifest stabile che lo indica
  const zipUrl = await upload(apiKey, `${base}/${version}/${zipName}`, await readFile(zipPath), "application/zip");
  if (zipUrl !== downloadUrl) {
    manifest.download = zipUrl;
    console.log(`  (URL dello zip diverso dal previsto: uso ${zipUrl})`);
  }
  const mUrl = await upload(apiKey, `${base}/module.json`, JSON.stringify(manifest, null, 2), "application/json");
  console.log(`\nModulo ${manifest.id} ${version} caricato.`);
  console.log(`Manifest (da incollare una volta in The Forge → Bazaar → Install From Manifest):\n  ${mUrl}`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    await writeFile(process.env.GITHUB_STEP_SUMMARY,
      `### ${manifest.title ?? manifest.id} ${version} caricato su The Forge\n\nManifest: ${mUrl}\n\nZip: ${manifest.download}\n`, { flag: "a" });
  }
}

main().catch((e) => fail(e.message));
