# MeteOlivelli

**Una piattaforma meteorologica scolastica, aperta alla curiosità e all'apprendimento.**

Il sito MeteOlivelli è sviluppato da **Pietro Giudici e Nicholas Borin**, studenti del Liceo Teresio Olivelli di Pavia. L'obiettivo è rendere consultabili dal web le misurazioni di una stazione meteorologica Arduino della scuola e offrire uno strumento educativo per esplorare temperatura, umidità e pressione nel tempo.

**Sito:** [meteolivelli.vercel.app](https://meteolivelli.vercel.app/) · **Roadmap:** [plan.md](plan.md) · **Come contribuire:** [CONTRIBUTING.md](CONTRIBUTING.md)

> **Stato del progetto:** il sito è online; frontend, backend e uploader sono implementati. Il collaudo della catena Arduino/CSV/uploader sul PC Windows della scuola resta da eseguire. I dati sintetici e quelli senza provenienza verificata sono esclusi dalla dashboard, dai PDF e dalle stime. Le condizioni meteorologiche osservate manualmente e il fenomeno rilevato sono stati pubblicati il 25 novembre 2026. Il repository include il confronto con le medie giornaliere; la sua pubblicazione va verificata nel deploy. [Audit del 27 ottobre](docs/release-audit-20261027.md) · [Operazioni e verifiche](docs/operations.md).

## Cosa offre

- Dashboard responsive con temperatura, umidità e pressione, tema chiaro/scuro, cinque lingue e selezione °C/°F.
- Cielo illustrativo che segue l’ora di Pavia e le condizioni modellistiche Open-Meteo, distinto dalle osservazioni della stazione.
- Grafici esplorabili e ingrandibili, cronologia, statistiche e record, con indicazioni su qualità, provenienza e orari; esportazioni PDF.
- Osservazioni manuali di cielo, pioggia, vento e fenomeni, con cronologia e confronto con le misure; inserimento e modifica nell’area amministrativa `/data`.
- Sezione educativa **Gioca con il meteo**, con quiz e spiegazioni.
- Pagina Informazioni con la [presentazione del progetto su Google Slides](https://docs.google.com/presentation/d/1TXA6DSeQ71MS3sXNFUUVh5apkh_8HF90EZ6Kqbn9-og/edit?usp=sharing).
- Previsioni sperimentali ibride, con dati Open-Meteo e adattamento alle osservazioni ammesse della stazione.
- Backend Supabase con API di lettura e ingestione; uploader Python resiliente con coda SQLite e retry.

**Flusso previsto, da verificare sul dispositivo reale:** sensori → Arduino → file CSV sul PC Windows → uploader Python → Supabase → dashboard web.


## Stato del progetto

Il sito è online su [meteolivelli.vercel.app](https://meteolivelli.vercel.app/). La dashboard è su `/` e `/home`; `/info` presenta il progetto, la stazione e la provenienza dei dati. Sono disponibili tema chiaro/scuro, logo scolastico e layout responsive. Il codice usa React, TypeScript e Vite.

La schermata [Gioca con il meteo](https://meteolivelli.vercel.app/gioca) è disponibile su `/gioca`: presenta dieci domande casuali fra venti curiosità, mescola le risposte e spiega il risultato di ogni scelta.

La dashboard mostra temperatura, umidità e pressione, grafici e cronologia con qualità e orari. Legge l’endpoint pubblico senza chiavi client; ultimi valori e feed dei grafici si aggiornano ogni 15 secondi mentre la pagina è visibile. I 15 secondi indicano la frequenza di lettura del sito, non quella della stazione. La cronologia completa si rilegge quando cambia l’ultima lettura e al ritorno alla pagina o online, al più una volta al minuto; “Aggiorna cronologia” recupera anche importazioni storiche. Non viene riletta integralmente a ogni polling. I tempi fisici, PC e server restano distinti. Le previsioni sperimentali combinano i dati Open-Meteo disponibili con un adattamento basato sulle osservazioni ammesse; la fonte e gli orari sono indicati nella sezione dedicata. Le previsioni sono distinte dalle misure della stazione.

Le condizioni meteorologiche osservate manualmente sono distinte dalle misure dei sensori e dalle condizioni modellistiche. La home mostra l’ultima osservazione, il fenomeno indicato e uno storico con riepilogo; `/data` consente la gestione autenticata e propone suggerimenti Open-Meteo applicabili solo su scelta. Il codice del repository confronta le medie valide della stessa giornata civile in Europe/Rome. Nell’ultimo rilascio verificato il 25 novembre il confronto usava invece la misura fisica più vicina e mostrava la distanza temporale; verificare il deploy per confermare la pubblicazione del nuovo confronto. I record precedenti senza fenomeno indicato restano tali. [Dettagli e limiti](docs/frontend.md).

I grafici sul sito e nei PDF distinguono i dati sintetici, comprese le ricostruzioni Open-Meteo, con punti vuoti, linee tratteggiate e legenda. Ultime misure, cronologia, statistiche, record e previsioni usano i campioni della stazione ammessi per ciascuna funzione. [Contratto ed evidenze](docs/data-preview.md).

Le misure inserite manualmente sono identificate come tali e, se ammesse, possono comparire nella dashboard, nei grafici e nelle previsioni. Le statistiche e i record della stazione escludono gli inserimenti manuali.

Il backend Supabase (database, RPC e funzioni di ingestione/lettura) è configurato. Il contratto ammette campioni sintetici soltanto con provenienza esplicita `_provenance.kind=synthetic`; la lettura conserva la provenienza. L’uploader Python con outbox SQLite e retry è implementato e verificato con fixture sintetiche. Le previsioni usano Open-Meteo e, quando disponibili, osservazioni reali ammesse per l’adattamento locale. Il campione CSV, il writer e l’installazione Windows/Arduino restano da verificare.

Il repository documenta rilasci e verifiche con date e ambiti distinti. Le procedure operative e di qualità sono raccolte in [docs/operations.md](docs/operations.md) e [docs/qa.md](docs/qa.md).

**Grafici:** Auto, 24 ore, 7/14/30 giorni e il periodo personalizzato mostrano i singoli campioni validi. Lo switch cambia il valore in evidenza sopra tutti i grafici, dall’ultima misura alla media del periodo. Auto adatta la scala allo storico breve e mostra le ultime sette date se lo storico supera sette giorni. I PDF esportano le singole misure del periodo. [Specifiche](design.md#auto-predefinito-e-campioni-singoli).

**Cronologia:** la tabella legge separatamente l’intero archivio, raggruppa le righe per giorno in Europe/Rome e offre il download PDF. I grafici includono anche le misure storiche datate. Su richiesta dell’utente, 141 orari storici sono approssimati e appaiono senza etichetta automatica. Le nuove righe non ricevono automaticamente una data di misura.

Le verifiche e le correzioni sono registrate nei [verbali](docs/project-review/README.md) e nel [registro correzioni](CORRECTIONS.md), con data e ambito di ciascuna prova.

## Documentazione e collaborazione

| Documento | Uso |
|---|---|
| [plan.md](plan.md) | Unica roadmap: requisiti, decisioni e limiti |
| [tasks.md](tasks.md) | Checklist numerata; “Fase 8” indica il blocco 8 |
| [AGENTS.md](AGENTS.md) | Regole operative prima di intervenire |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Linee guida per issue, pull request e verifiche |
| [LICENSE](LICENSE) | Testo della licenza MIT proposta per il codice originale |
| [Frontend](docs/frontend.md) | Pagine, funzioni, polling, provenienza e verifiche |
| [Design](design.md) | Aspetto, motion, hover e accessibilità |
| [Campioni di prova](docs/data-preview.md) | Tipo distinto, batch pubblico e prove SQL/API/UI |
| [Operazioni](docs/operations.md) | Target, diagnosi e rilascio |
| [QA](docs/qa.md) | Criteri e procedure di qualità |
| [Backend](docs/backend.md) | Contratto e integrazione dati |
| [Uploader](uploader/README.md) | Acquisizione PC, outbox e limiti Windows |

Il [file Figma Obsidian v5](https://www.figma.com/design/dMJqTphynvTgGm6yqUsVrP/MeteOlivelli?node-id=7-2) e la [storia delle revisioni](docs/design-review/README.md) documentano il design. Il riferimento visuale corrente del codice è [design.md](design.md). Per contribuire, consultare [CONTRIBUTING.md](CONTRIBUTING.md).

## Licenza e collaborazione

Il codice originale e la documentazione di MeteOlivelli sono proposti con licenza **MIT** (vedi [LICENSE](LICENSE)), subordinatamente all'approvazione dei titolari dei diritti indicati nel file: Pietro Giudici, Nicholas Borin e Liceo Teresio Olivelli di Pavia. La licenza consente il riutilizzo e la modifica del materiale coperto, conservando la nota di copyright. **Marchi, stemmi e logo scolastico, immagini o altri materiali di terzi non diventano automaticamente disponibili sotto MIT:** verificare separatamente le autorizzazioni e le rispettive licenze.

Le verifiche sul campo, backup e ripristino restano attività aperte. Segnalazioni riproducibili e contributi mirati sono benvenuti: leggere [CONTRIBUTING.md](CONTRIBUTING.md) e aprire una issue prima di modifiche architetturali importanti. Non pubblicare dati personali, credenziali o misurazioni non verificate.

## Requisiti locali

- Node.js 26 per build e test frontend TypeScript tramite il supporto nativo di Node. Vite da solo supporta `^20.19.0 || >=22.12.0`, secondo il pacchetto installato.
- npm e il lockfile del repository. Il setup locale è stato verificato con Node 26 e npm 11.
- Deno 2.9.6 è una dipendenza di sviluppo locale installata da npm: non serve installarlo globalmente.
- Python 3.11+ per uploader e relativi test, senza dipendenze pip; verificato localmente con Python 3.15.0.

Docker, Supabase CLI e Vercel CLI non servono per compilare il frontend o eseguire i
controlli backend attuali. Serviranno strumenti ulteriori per prove reali e deploy,
da configurare nei task pertinenti.

## Installazione e avvio

Dal repository eseguire:

```sh
npm ci
npm run dev
```

Aprire l'indirizzo stampato da Vite. Per avviare il frontend non servono credenziali. Per leggere i campioni serve la connessione all’endpoint pubblico. Il server di sviluppo non avvia né configura Supabase.

## Configurazione: cosa è pubblico e cosa è segreto

| File | Destinatario | Contenuto ammesso |
|---|---|---|
| `.env.example` | Collaboratori | Nomi delle future variabili frontend, con valori vuoti |
| `.env.local` | Solo PC di sviluppo, escluso da Git | Configurazione locale; non sovrascrivere il file già presente |
| `supabase/functions/.env.example` | Collaboratori | Nomi per il futuro endpoint, senza segreti |
| Eventuale file ambiente server locale | Solo backend, escluso da Git | Valori necessari alle prove autorizzate, mai copiati nel client |

Le convenzioni introdotte sono `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`
per il futuro client; `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `STATION_SOURCE_ID`
e `STATION_INGEST_TOKEN` per gli endpoint server.
Gli esempi non attestano quali variabili siano già presenti in `.env.local`.
Gli entrypoint Edge richiedono le variabili server all’avvio; i test usano store
simulati; il frontend usa esclusivamente il GET pubblico documentato, senza SDK o credenziali. Configurazione server e prove remote eseguite in BE-07;
[verbale e limiti](docs/backend-verification.md).

Il prefisso `VITE_` rende una variabile adatta all'esposizione nel browser: non usarlo
per segreti. Il token uploader deve restare sul PC autorizzato e sul server; una
chiave DB privilegiata non va né nel browser né nell'uploader. La credenziale DB
server scelta è service_role, custodita esclusivamente nel runtime Edge;
[matrice accessi e limiti](docs/backend-schema.md).

Non è necessario creare o copiare file `.env` per eseguire i test attuali. Non
stampare questi file o i relativi valori per diagnosticare la configurazione.

## Comandi di verifica

| Comando | Cosa verifica |
|---|---|
| `npm run lint` | ESLint su frontend e configurazioni Node; esclude esplicitamente il codice Deno |
| `npm run build` | TypeScript/Vite e bundle del frontend |
| `npm run frontend:test` | Test Node su lettura, serie, qualità, polling, previsioni e quiz; senza rete o segreti |
| `npm run backend:check` | Typecheck dei moduli backend con Deno |
| `npm run backend:lint` | Lint e formato dei file backend con Deno |
| `npm run backend:test` | Test backend senza accesso ad ambiente, rete o file dell'applicazione |
| `npm run uploader:test` | Test sintetici Python con SQLite temporaneo, senza rete; richiede `python3` |
| `node scripts/check-station-health.mjs` | Controllo salute pipeline in sola lettura (endpoint, provenienza, età campioni, orologio); esito 0/1/2 |
| `npm run perf:check` | Controllo del budget degli asset sulla build esistente |
| `npm run check` | Lint, build, budget, test frontend, controlli backend e test uploader; si ferma al primo errore. Il controllo salute della stazione è separato |
| `npm run preview` | Anteprima della build frontend già generata |

I test backend usano dati sintetici per configurazione, contratto, adattatore CSV e handler HTTP con store simulati. Ordine e unità dichiarati dall’utente: secondi dall’accensione, temperatura °C, umidità % e pressione hPa; il CSV e il writer reali restano da verificare. Le prove BE-07 hanno verificato RPC, privilegi/RLS e ingestione HTTP sintetica sul progetto autorizzato; le fixture sono state rimosse. Le prove SQL in `supabase/tests/` sono separate dai test Deno.
La suite frontend nativa non richiede nuove dipendenze. Una QA browser opzionale
con Playwright esterno è descritta in [docs/frontend.md](docs/frontend.md);
le fixture positive vengono intercettate soltanto nel browser di prova.
Contratto e limiti in [docs/backend.md](docs/backend.md).

L'uploader e la procedura Windows sono descritti in [uploader/README.md](uploader/README.md).
La catena CSV sintetico → uploader → HTTPS → Supabase è stata provata con esito
positivo, rimuovendo tutti gli eventi di test: [verbale](docs/backend-csv-verification.md).
Per impostazione iniziale conserva lo storico senza attribuirgli date di misura;
la modalità di acquisizione PC richiede verifica del writer. Su Windows senza alias
`python3` eseguire i test con `py -3 -m unittest discover -s uploader/tests -v`,
separatamente dai comandi npm frontend/backend.

## Struttura essenziale

```text
src/                          Frontend React/TypeScript
public/                       Asset statici
supabase/functions/           Moduli TypeScript per il backend Deno
  deno.json                   Controlli backend e formattazione
  _shared/config.ts           Lettura richiesta di configurazione, senza effetti all'import
  _shared/config_test.ts      Test isolati, senza segreti reali
  _shared/measurement.ts      Validazione pura e qualità del contratto locale v1
  _shared/measurement_test.ts Test sintetici sui controlli dati
  _shared/measurement_csv.ts  Adattatore CSV provvisorio con dialetto esplicito
  _shared/measurement_csv_test.ts Test sintetici del parser CSV
supabase/migrations/          Migrazioni versionate
supabase/tests/               Prove SQL con rollback e protocollo concorrenza
docs/backend-schema.md        Schema, accessi e lettura
docs/backend-verification.md  Target, prove live, recupero e limiti BE-07
docs/backend.md               Contratto dati, runtime e limiti delle verifiche
docs/services.md              Inventario servizi in sola lettura e quote consultate
uploader/                     Lettore CSV provvisorio Python, outbox/retry, CLI e test
uploader/README.md            Configurazione, installazione Windows e limiti da provare
plan.md                       Requisiti e decisioni
tasks.md                      Checklist operativa ed esiti
CORRECTIONS.md                Bug confermati e correzioni verificate
```

La separazione fra frontend e Deno segue il runtime delle Edge Functions:
[ambiente di sviluppo Supabase](https://supabase.com/docs/guides/functions/development-environment).
Installare i controlli non pubblica funzioni né applica migrazioni.

## Cielo atmosferico della dashboard

La home usa una scena illustrativa per le coordinate fisse di Pavia già adottate dalle previsioni (45,185 N, 9,156 E; `src/sky/location.ts`); non richiede la posizione del visitatore. SunCalc 2 calcola posizioni e fasi di Sole e Luna, alba, tramonto e crepuscoli su istanti assoluti. La traiettoria orizzontale del Sole è una proiezione grafica, non un panorama orientato. Il cielo si aggiorna ogni minuto; la Luna appare solo sopra l'orizzonte durante la notte rappresentata.

Il modulo `src/sky/weather.ts` chiede le condizioni correnti modellistiche a Open-Meteo, distinte dalle osservazioni della stazione e dal modello previsionale della dashboard. Richiede anche la probabilità oraria di precipitazione e gli orari di alba e tramonto del provider: l'indicatore presenta la probabilità per un'ora interamente futura senza usarla come condizione attuale; gli orari solari sono disponibili per confronto diagnostico con SunCalc. Interpreta i codici WMO e usa nuvolosità, pioggia, rovesci, neve e vento quando disponibili; non attribuisce il totale di un temporale alla pioggia se la fase non è nota. Il browser conserva la risposta per 15 minuti e, in caso di errore, al massimo sei ore dall'ora del dato e dal recupero; un dato del modello più vecchio di 45 minuti è segnalato come ultimo disponibile anche se appena scaricato. Le richieste contemporanee sono condivise, con timeout di otto secondi. Se non ci sono dati validi, la condizione è dichiarata non disponibile e resta il cielo astronomico. L'orario indicato è quello del dato modellistico. La richiesta diretta al fornitore può trasmettere l'indirizzo IP del visitatore, come descritto nella pagina privacy.

In sviluppo `npm run dev` mostra in basso a destra «Anteprima cielo · sviluppo»: scegliere ora e condizione per simulare alba, mattina, mezzogiorno, tramonto, notte, fenomeni o offline. I valori simulati sono etichettati e i controlli sono esclusi dalla build di produzione. In sviluppo `?sky-fail=1` simula un errore di caricamento della scena per verificare che la dashboard resti consultabile. La scena è decorativa per gli screen reader; `prefers-reduced-motion` arresta il movimento. Nel tema chiaro velatura e schede semitrasparenti lasciano visibile il cielo mantenendo leggibili i contenuti. I dettagli grafici sono una rappresentazione stilizzata: non misurano visibilità o intensità luminosa e non sostituiscono un'osservazione del cielo.
