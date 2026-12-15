# Technical Specification — Child of Balance

Versione iniziale 0.1 — 9 ottobre 2026

## 1. Ambiente target

- Hosting primario: The Forge.
- Foundry Virtual Tabletop: v14 Stable 7, build 365 — versione indicata dal GM. **Verificato 12/10/2026 via web: release reale, uscita il 15 luglio 2026.**
- Sistema Dungeons & Dragons Fifth Edition (dnd5e): 5.3.3 — confermato dal GM. **Verificato 12/10/2026: release reale (patch di compendio e bug fix).**
- Plutonium: 2.18.1-v14 — versione indicata dal GM. **Verificato 12/10/2026: release reale (uscita 2 settembre 2026), ma non è più l'ultima disponibile (attuale: 2.19.5.v14, minima Foundry 14, verificata su 14.368) e il repository è stato rinominato `TheGiddyLimit/plutonium-next`. Non aggiornare il pin ora — nessun modulo Foundry esiste ancora — ma riverificare versione e nome repo al Gate F/G prima di costruire il manifest di installazione.**
- Regole di gioco della campagna: D&D 5e 2014.

Qualsiasi upgrade deve essere verificato rispetto alle versioni di Foundry, del sistema e dei moduli installati.

## 2. Ruoli delle piattaforme

- **Claude Code (questa sessione e le successive in questo repository): interfaccia primaria per decisioni creative e tecniche dal 12 ottobre 2026 (DEC-0022). ChatGPT non è più usato per questo progetto.**
- **Google Drive: archivio storico delle ricostruzioni e deposito di asset grezzi pre-ottimizzazione (immagini, audio) — non più luogo di editing del testo narrativo canonico, che vive esclusivamente in `docs/` su questo repository (principio §3: una sola versione approvata).**
- GitHub: codice, Markdown canonico approvato, template/sorgenti LaTeX, script e release.
- LaTeX: PDF del manuale GM, appendici e player handout.
- Foundry su The Forge: modulo giocabile con journal, scene, asset e contenuti importabili.

## 3. Principi architetturali

- Una sola versione approvata di ciascun contenuto; nessuna modifica parallela non riconciliata tra Drive e GitHub.
- Contenuti narrativi strutturati e indipendenti dalle presentazioni; output LaTeX e Foundry generati o adattati da tali contenuti.
- Asset raw conservati in Drive; asset approvati e ottimizzati distribuiti nel modulo con percorsi locali al package.
- Scene, muri, luci, token e configurazioni VTT sono dati specifici di Foundry e possono richiedere editing nell'applicazione.
- UUID di creature importate con Plutonium non assunti stabili tra mondi; usare mapping/logiche di riferimento configurabili.
- Plutonium deve restare opzionale per il modulo, ove possibile.

## 4. Compatibilità e dipendenze

- Target iniziale di sviluppo: Foundry 14.365 con dnd5e 5.3.3.
- Compatibilità runtime del nostro modulo: NON ANCORA TESTATA su The Forge.
- Plutonium può importare mostri standard nel mondo del GM. Il nostro modulo distribuirà solo contenuti pubblicabili e originali/appropriatamente licenziati.
- Per le release pubbliche rispettare licenze di template, testo, stat block, mappe, illustrazioni e audio.

## 5. Pubblicazione e test

- Prototipo locale v0.1.1 già preparato nella conversazione, ma installazione e test su The Forge in sospeso.
- Futuro repository dedicato e pubblico: **questo repository locale**, da collegare a GitHub dopo analisi template (vedi sezione 7).
- Obiettivo build: PDF dal template LaTeX; ZIP installabile Foundry; module.json con versioni minime e URL validi; GitHub Releases.
- Per repository privati, gli URL di installazione non sono automaticamente accessibili. Con repository pubblico, i release artifact possono essere esposti tramite URL stabili.
- Test minimi: manifest valido, attivazione, macro/prototipo, creazione journal e scena, accesso ai media, import Adventure Compendium, isolamento spoiler.
- **Aggiornamento 15/12/2026 (DEC-0087)**: superati i due punti sul repository pubblico e sulle GitHub Releases. Il repository è privato; il modulo si costruisce e si carica nella Assets Library di The Forge con la GitHub Action "Deploy su The Forge", che parte **solo a comando** (Actions → Run workflow, oppure `gh workflow run deploy-forge.yml -f version=X.Y.Z`), mai su push o pull request. L'URL del `module.json` caricato resta stabile fra le versioni: su The Forge si installa una volta da Bazaar → Install From Manifest e poi si aggiorna. Serve il secret `FORGE_API_KEY` (chiave API di The Forge con permesso di scrittura sugli asset). Le mappe si generano con il tool `vvt-map-builder` (repo privato), dove stanno i pack di asset: la Action non li scarica (6 GB e banda Git LFS).

## 6. Sicurezza editoriale e licenze

- Tenere distinti materiali Player e Game Master.
- Non redistribuire automaticamente contenuti proprietari importati con Plutonium; usare fonti autorizzate e licenze applicabili.
- Rivedere il diritto d'uso del template LaTeX prima della pubblicazione pubblica. **Verificato 12/10/2026: licenza MIT (Evan Bergeron, 2017) — nessuna restrizione all'uso/modifica/redistribuzione. Punto chiuso.**
- Confermare con il GM operazioni distruttive, pubblicazione e cambiamenti di ampia portata.

## 7. Stato implementazione

- Drive: struttura e documenti base inizializzati.
- **GitHub: repository locale impostato il 12 ottobre 2026 (`~/DnD/child-of-balance`), sincronizzato come git repo; collegato come remoto pubblico [`fpetrulio/child-of-balance`](https://github.com/fpetrulio/child-of-balance) lo stesso giorno (branch `main`).**
- **LaTeX: motore del template `fpetrulio/DnD_Campaigns` (cartella "Ritorno a Bloodstone") copiato in `latex/manual/` — dndbook.cls, dnd.sty, lib/, bin/, Makefile. Nessun capitolo scritto: non esiste ancora materiale narrativo approvato da impaginare.**
- **Foundry: nessuno scheletro di modulo creato finché non sono definite le regole minime (vedi Narrative Roadmap, Gate A/F). Il prototipo ZIP v0.1.1 menzionato in chat precedente non è recuperabile da Drive né da questo archivio.**
- The Forge: test effettivo non ancora eseguito.
- **Generazione asset visivi (mappe, token, ritratti): Claude non genera immagini nativamente. Risolto il 12/10/2026: chiave API OpenAI fornita dall'autore, salvata in `.env` locale (escluso da git, permessi 600). Modello di default: `gpt-image-2.5-sunburst` (il più dettagliato dei due disponibili al 12/10/2026; l'altro, `flare`, è più rapido/economico per bozze). Aggiornare al modello più recente disponibile quando se ne rilascia uno nuovo. Fallback sempre disponibile: SVG scritto a mano per sigilli/icone/schemi semplici.**
- **Workflow verificato end-to-end il 12/10/2026**: immagine generata, copiata in `latex/manual/img/` e inserita in `Introduzione.tex` come `figure*` — compila senza errori. Richiede credito attivo sull'account OpenAI (billing) oltre alla chiave valida.

- **Protocollo asset visivi (stabilito 12/10/2026, dopo un primo errore: genere di Lathander/Shar invertito, Eos assente dall'immagine) — REGOLA FISSA, non opzionale: ogni generazione parte sempre da almeno un'immagine di riferimento, mai da solo testo "a freddo" per un personaggio nominato.**
  1. **Elementi canonici Forgotten Realms/mostri noti** (divinità, luoghi, creature standard): prima di scrivere qualsiasi prompt, cercare online l'aspetto/iconografia reale (WebSearch/WebFetch — wiki, art ufficiale, D&D Beyond, descrizioni di sourcebook). **Aggiornamento 15/10/2026**: per creature con un'illustrazione ufficiale riconoscibile (es. il quasit, l'orco del Manuale dei Mostri), scaricare l'immagine ufficiale e usarla direttamente come immagine di input (`/v1/images/edits`), non solo come riferimento testuale -- decisione esplicita dell'autore, consapevole che l'arte ufficiale WotC è protetta da copyright: per una campagna a uso personale (non distribuzione commerciale) il rischio è accettato. Quanto più la creatura generata si avvicina alla resa ufficiale, meglio è. Resta valida la logica dei riferimenti (punto 2 sotto) per personaggi homebrew senza arte ufficiale.
  1bis. **Verifica sempre anche la taglia/scala reale, non solo l'aspetto (lezione del 15/10/2026)**: cercare la categoria di taglia (Minuscola/Piccola/Media/Grande/ecc.) e, se disponibile, l'altezza in metri/piedi dal manuale -- non dare per scontato che "piccolo" nel nome o nell'aspetto corrisponda alla taglia reale (il quasit è Minuscolo, 30-60cm, ma un primo piano ravvicinato lo aveva fatto sembrare un bestione). Il modello di immagini non ha senso della scala intrinseco: va forzato esplicitamente nel prompt con elementi di confronto di dimensione nota nello stesso inquadramento (una porta/arco di altezza umana normale, una torcia montata ad altezza normale, una mano/stivale umano) e un'inquadratura larga che mostri quel confronto, non un primo piano che riempie il frame. Applicare questa verifica a ogni creatura/oggetto futuro, non solo a quelli con arte ufficiale.
  2. **Un ritratto di riferimento per personaggio/elemento ricorrente**: generare una volta un bust/ritratto pulito tramite `/v1/images/generations`, informato dalla ricerca del punto 1, salvarlo in `assets/concept-art/references/<nome>-ref.png`.
  3. **Ogni scena successiva usa quei riferimenti** via `/v1/images/edits` (multipart/form-data, non JSON): campo `image[]` ripetuto per ogni immagine di riferimento (fino a 16), `model=gpt-image-2.5-sunburst`, prompt che descrive la nuova scena e richiede esplicitamente di mantenere coerenti volto/proporzioni/abiti con "l'immagine di riferimento N". **Non passare `input_fidelity`**: per gpt-image-2.5 la richiesta fallisce se specificato, il modello lavora sempre ad alta fedeltà.
  4. **Qualsiasi elemento che cambia nel tempo** (non solo personaggi che invecchiano come Eos — anche luoghi che si trasformano, oggetti danneggiati o riparati, fazioni che mutano simboli/uniformi, ecc.): non un'unica immagine fissa. Mantenere una breve descrizione scritta dei tratti distintivi permanenti (colorazione, aura, segni particolari, elementi architettonici riconoscibili) e, quando serve una nuova fase, generarla passando come riferimento l'immagine della fase più recente disponibile, chiedendo esplicitamente una trasformazione coerente che preservi quei tratti — non una rigenerazione indipendente. L'immagine risultante diventa il nuovo riferimento per quella fase. Esempio: Eos (neonato → bambino → ragazzo → adulto) — aspetto non ancora definito, nessun riferimento creato finché non serve davvero (Gate F+).
  5. Riferimenti già stabiliti: `lathander-ref.png` (maschio, pelle dorata, capelli fiamma, vesti rosso/rosa/oro, simbolo del sole), `shar-ref.png` (femmina, capelli corvini, occhi viola pieni con pupille nere, vesti nero/porpora, simbolo disco nero bordato di porpora) — riusarli per qualsiasi scena futura che includa questi due, non rigenerarli.
  6. **Composizione delle scene (lezione del 15/10/2026, dopo che tutte le illustrazioni con PNG/creature erano venute statiche)**: il modello, se non guidato esplicitamente, produce soggetti in posa rivolti verso l'osservatore (linguaggio del ritratto), anche quando il prompt chiede una "scena d'azione". Ogni prompt con personaggi deve includere esplicitamente: corpo orientato verso ciò che sta facendo (non verso la camera), sguardo rivolto al bersaglio/all'azione, inquadratura "rubata" (profilo, tre quarti di spalle, dietro un angolo) come se la scena fosse sorpresa in corso, non posata -- parole chiave utili: "candid", "caught mid-action", "not looking at camera", "not posing", "unaware of being observed".

## 8. Log di sincronizzazione locale

- 2026-10-12 — Cartella Drive "Child of Balance" esplorata e sincronizzata in questo repository locale. Tutti i documenti di `01 — Campaign Design`, `00 — Project Management` e `02 — Sessions` convertiti in Markdown. Le cartelle `03 — Assets`, `04 — Publications` e `99 — Archive` erano vuote su Drive al momento della sincronizzazione — replicate come scheletro locale (`assets/`, `foundry/`, `archive/`) pronto a ricevere contenuto.
- 2026-10-12 — Revisione completa del progetto su richiesta dell'autore: versioni tecniche verificate via web (Foundry 14.365, dnd5e 5.3.3, Plutonium reali; Plutonium non più l'ultima versione e repo rinominato), licenza LaTeX chiarita (MIT), interfaccia creativa migrata da ChatGPT a Claude Code (DEC-0022), ruolo di Drive ridotto ad archivio/asset grezzi, tensione sul Bene Assoluto risolta (DEC-0021), binario romanzo rimandato (DEC-0023). Dettagli in [Campaign Bible §12](../01-campaign-design/campaign-bible.md#12-registro-delle-decisioni) e nel [changelog](session-archive/2026-10-09-changelog-handoff.md).
