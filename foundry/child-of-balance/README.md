# Foundry module — Child of Balance (non ancora creato)

Per decisione presa durante la sincronizzazione (12 ottobre 2026), non è stato generato uno scheletro `module.json` perché nessuna regola giocabile è ancora approvata: il modulo dipenderebbe da meccaniche (potere di Eos, Impronte, statistiche di incontri) che la [Narrative Roadmap](../../docs/00-project-management/narrative-roadmap.md) classifica come **Gate A** e **Gate F**, entrambi ancora aperti.

Target tecnico confermato (da [Technical Specification](../../docs/00-project-management/technical-specification.md)):

- Foundry VTT v14 Stable 7, build 365
- Sistema dnd5e 5.3.3
- Plutonium 2.18.1-v14 (opzionale per il modulo, non una dipendenza hard)
- Hosting: The Forge

Quando il Gate F (primo vertical slice giocabile — prologo "Nascita e fuga") sarà chiuso, questo README va sostituito da un `module.json` reale con: id, title, versione, compatibility (minimum/verified per Foundry 14.365 e dnd5e 5.3.3), pacchetti di journal/scene/compendi originali. Non importare qui asset proprietari di Plutonium: solo contenuto originale o referenziato.

## Deploy su The Forge (aggiornamento 15/12/2026, DEC-0087)

La pipeline è pronta, ma si rifiuta di partire finché in questa cartella non c'è un `module.json` (cioè fino alla chiusura del Gate F, come stabilito sopra).

- **Quando parte**: solo a comando. GitHub → Actions → "Deploy su The Forge" → Run workflow, con la versione (es. `0.1.0`); oppure `gh workflow run deploy-forge.yml -f version=0.1.0`. Mai su push o pull request.
- **Cosa fa** (`foundry/scripts/deploy-forge.mjs`): compila i compendi da `packs/_source/<nome>/*.json`, crea lo zip versionato e lo carica nella Assets Library di The Forge in `child-of-balance/module/<versione>/`, poi carica `child-of-balance/module/module.json` con `manifest` e `download` già corretti.
- **Prima installazione**: The Forge → Bazaar → Install From Manifest, incollando l'URL del manifest che la Action stampa nel riepilogo. Le versioni successive compaiono come aggiornamento del modulo.
- **Prova a secco**: spuntare "Solo build" nel Run workflow; lo zip resta scaricabile come artifact. In locale: `cd foundry && npm ci && npm run build`.
- **Segreto richiesto**: `FORGE_API_KEY` (Settings → Secrets and variables → Actions), una chiave API di The Forge con permesso di scrittura sugli asset.
- **Mappe**: le scene si generano con `vvt-map-builder` (repo privato con i pack di asset) e si copiano qui con le loro immagini (`--out` del comando `build`). La Action non scarica i pack.
