# Backend: setup locale e controllo dati

> **Decisione locale 30 ottobre 2026:** su richiesta dell’utente, il feed previsionale usa `captured_at` per ordinare i campioni live/historical, anche quando `measured_at` manca o differisce. L’orario è di acquisizione sul PC e non attesta l’istante fisico della misura. I campioni sintetici restano esclusi; i limiti di cadenza, storico e verifica del modello restano attivi. La modifica è locale: non implica deploy o modifiche a Supabase.

> **Previsioni — aggiornamento 30 ottobre 2026:** per la Home è stata aggiunta una base gratuita di previsioni orarie per le coordinate fisse della scuola a Pavia, con correzione locale prudente delle letture fisiche recenti. La richiesta è fatta dal browser, senza chiavi o abbonamento; cache per 30 minuti e riuso fino a 6 ore. L’attribuzione è in piccolo nel footer; la Privacy dichiara IP e coordinate trasmessi. Nessun dato di misura viene inviato al provider, e nessuna configurazione Supabase viene modificata. L’accuratezza va ancora valutata sul funzionamento reale.

> **Aggiornamento 24 ottobre:** tipo applicativo `synthetic` distinto; batch pubblico corrente di 241 campioni amministrativi ogni tre ore, in sostituzione dei record presenti; [contratto ed evidenze](data-preview.md). Le descrizioni storiche dei soli tipi live/historical sotto sono precedenti agli aggiornamenti sintetici.

## Cosa è pronto

Il backend previsto è una Supabase Edge Function TypeScript per ricevere eventi
dall'uploader Windows. Sono pronti runtime, configurazione e validazione pura del
contratto locale v1. Migrazione, database/RPC e handler HTTP ingest/read sono
ora applicati e verificati nel progetto Supabase MeteOlivelli scelto dall’utente.
[Verbale BE-07](backend-verification.md): prove sintetiche SQL/HTTPS, fixture rimosse;
CSV, clock, writer e PC reali ancora da convalidare.

Schema, matrice accessi, letture, applicazione e limiti: [backend-schema.md](backend-schema.md).

## Previsioni orarie e adattamento locale

`src/forecast-provider.ts` legge i valori orari di temperatura a 2 m, umidità relativa e pressione al suolo, chiedendo timestamp Unix per evitare che il browser interpreti il fuso nel luogo del visitatore. Alcune risposte API comprendono 384 ore: il parser le accetta (fino a 400) e ritaglia le 33 ore necessarie per +1, +6 e +24 ore e per il confronto locale. La pagina mostra i valori in `Europe/Rome`. I dati meteorologici restano separati dalle osservazioni della stazione.

`src/forecast-hybrid.ts` può applicare alla previsione una correzione limitata derivata dal residuo dell’ultima osservazione `live`/`historical` valida e non sospetta rispetto al dato orario nel suo momento di acquisizione. La correzione ha peso massimo 25%, limiti di ±3 °C, ±12 punti percentuali e ±6 hPa; decade con l’età della misura e con l’orizzonte. Se la misura non è recente o non si allinea a un’ora di previsione, si usa la base senza correzione. Il backtest locale precedente resta fallback solo quando il servizio non risponde.

La risposta viene conservata nel `localStorage` del dispositivo per riuso: aggiornamento dopo 30 minuti, ultima risposta riutilizzabile fino a 6 ore. Non viene fatto un fetch a ogni polling dei dati della stazione (15 secondi). In assenza di rete e senza una risposta in cache valida, il client prova il modello locale verificato; le misure del sito continuano indipendentemente. La previsione non è garantita e i test locali dimostrano solo parsing, fusi, interpolazione e limiti dell’adattamento, non accuratezza meteorologica.

Fonte, licenza, condizioni e limiti sono riportati in fondo alla pagina e nella [Privacy](../src/pages/PrivacyPage.tsx). Il servizio gratuito è destinato all’uso non commerciale/educativo, ha limiti di richiesta e richiede attribuzione CC BY 4.0; non è stato attivato alcun piano a pagamento. Verificare le condizioni correnti prima di cambiare uso o traffico.

La Fase 6 ha predisposto l'[uploader Python](../uploader/README.md) sul contratto v1:
outbox SQLite, lettura incrementale configurabile, retry e quarantena. Test solo
locali/sintetici; nessuna prova CSV/Windows o invio remoto aggiuntivo. Il default
storico senza `captured_at` non alimenta le schede live o i grafici datati.

Su successiva richiesta esplicita è stata provata anche la catena CSV sintetico →
uploader → HTTPS → Supabase, con retry, conflitti, concorrenza e verifica dei flag.
Tutti i sette eventi sintetici sono stati rimossi; conteggio finale zero, RLS
attiva. [Esiti e limiti](backend-csv-verification.md). Nessun CSV/PC reale provato.

Sono presenti:

- Deno 2.9.6, fissato nelle dipendenze di sviluppo npm e nel lockfile;
- `supabase/functions/deno.json`, con controlli separati da TypeScript/ESLint del frontend;
- `_shared/config.ts`, che richiede esplicitamente una variabile e segnala un valore
  mancante senza includere valori nell'errore;
- `_shared/measurement.ts`, con parsing JSON, validazione, flag per campo e confronto canonico;
- `_shared/measurement_csv.ts`, adattatore provvisorio di una riga completa, senza dialetto predefinito;
- 39 test con valori sintetici (3 configurazione, 14 controllo dati, 10 CSV, 12 HTTP/adapter), senza permessi su ambiente, rete o file applicativi;
- esempi di configurazione vuoti, distinti per browser e server.

Importare `config.ts` non legge variabili ambiente o file: il chiamante deve passare
esplicitamente un lettore. Non viene enumerato l'ambiente. Una stringa composta solo
da spazi viene rifiutata; una stringa valida viene preservata senza modificarla.

`config.ts` è una base per il futuro controllo della configurazione, non verifica
connessione al database, forza del token o correttezza di un payload meteorologico.

## Perché Deno è separato da React

Il codice React resta in `src/`, compilato con TypeScript/Vite e controllato da ESLint.
Il codice Edge resta in `supabase/functions/`, controllato da Deno. Il lint browser
esclude questa cartella: `npm run lint` da solo non prova il backend.

La CLI Deno è adatta ai controlli locali. Il runtime Edge di Supabase usato per
servire le funzioni è un ambiente distinto: i test qui non sostituiscono la prova
della funzione nell'ambiente effettivo. [Fonte ufficiale Supabase](https://supabase.com/docs/guides/functions/development-environment).

Non sono stati installati Docker, un database locale o servizi aggiuntivi.
`supabase/config.toml`, cartelle ingest/read, migrazione e prove SQL sono presenti.
La migrazione è applicata e le funzioni pubblicate in BE-07; i controlli Deno
continuano a non eseguire SQL o collegarsi al servizio.

## Comandi, dalla root del repository

```sh
npm ci
npm run backend:check
npm run backend:lint
npm run backend:test
```

- `backend:check` controlla tutti i moduli `.ts` in `supabase/functions/`, ricorsivamente.
- `backend:lint` controlla lint e formato dell'intera cartella funzioni, incluso `deno.json`.
- `backend:test` cerca i test ricorsivamente nella cartella funzioni, fallisce se non ci sono test e non carica `.env`.

Endpoint e sottocartelle TypeScript sono inclusi nei controlli. Il 22 ottobre una
prova in copia temporanea con un modulo annidato volutamente errato ha verificato
la scoperta ricorsiva da parte di check, lint e test. Eventuali nuovi linguaggi o
esclusioni richiederanno una verifica specifica.
Le opzioni `--no-remote` e `--no-npm` impediscono ai controlli attuali di scaricare
moduli; non ci sono dipendenze server esterne. Aggiungerne richiederà una scelta e
un lockfile coerenti, senza rimuovere questi vincoli per nascondere un errore.

Nell'ambiente ristretto dell'agente è stato usato `DENO_DIR` su una directory
temporanea scrivibile per la cache. Non è una variabile del prodotto e non va
aggiunta a `.env.local`.

## Convenzioni per la configurazione

| Nome introdotto nel setup | Destinatario | Stato |
|---|---|---|
| `VITE_SUPABASE_URL` | Futuro browser | Pubblico; nessun client collegato oggi |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Futuro browser | Solo chiave pubblicabile; non fornisce da sola protezione dei dati |
| `SUPABASE_URL` | Futuro backend | URL server; fornito dal runtime in produzione |
| `STATION_INGEST_TOKEN` | Endpoint e futuro uploader | Token dedicato, almeno 32 caratteri; esempio vuoto |
| `STATION_SOURCE_ID` | Endpoint server | Sorgente associata al token; esempio vuoto |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo runtime Edge | Credenziale DB privilegiata; mai browser/uploader; esempio vuoto |
| `METEOLIVELLI_ADMIN_PASSWORD` | Solo `manage-measurements` Edge Function | Segreto casuale ≥24 caratteri; mai frontend/uploader; esempio vuoto |

Questi sono nomi definiti per il progetto; non descrivono il contenuto dei file
locali o delle configurazioni remote, che non è stato letto. `SUPABASE_URL` è una
variabile predefinita del runtime: [documentazione ufficiale](https://supabase.com/docs/guides/functions/secrets).

BE-03 sceglie la credenziale service_role fornita dal runtime solo sul server,
con grant espliciti e RPC invoker; poteri e limiti sono documentati nella matrice
[backend-schema.md](backend-schema.md). Non è stato letto o generato alcun segreto.
Sorgente e token sono stati configurati tramite un canale protetto in BE-07; una
configurazione incompleta restituisce 503. Gli handler non registrano credenziali.

## Cosa serve prima dell'ingestione

1. **DATA-01:** campione CSV e osservazione del writer; nessun delimitatore definitivo presunto.
2. **DATA-02:** punto di timestamp sul PC, clock e buffering; storico senza date conservato senza inventarle.
3. **DATA-03:** contratto JSON, identità dell'evento e risposte di conferma/conflitto.
4. **BE-01:** validazione locale v1 implementata e testata; riallineare contratto e test dopo il campione reale.
5. **BE-02–BE-04:** schema/accessi revisionabili prima delle migrazioni.
6. **BE-05–BE-07:** handler, lettura e applicazione richiesta nel target verificato, con prove reali.

Il contatore Arduino non è una data o un'identità evento sufficiente. Un evento
ritentato deve conservare ID e primo `received_at`. La persistenza di queste regole è implementata nei file SQL e
verificata nel DB reale in BE-07; resta da realizzare/provare l’outbox nell’uploader. Il validatore non salva eventi.

Le scelte delegate del 22 ottobre sono in [plan.md §18](../plan.md#18-revisione-delle-criticità-e-scelte-delegate--22-ottobre-2026):
`captured_at` completo nell’evento quando viene osservata una nuova riga completa,
SQLite per identità/coda/cursore, endpoint di lettura limitato, valori sospetti
conservati con “probabile errato” e modello sperimentale nostro senza provider meteo.
Non equiparare il timestamp di osservazione del CSV all’ora fisica della misura.
Il contratto definitivo e il parser restano dipendenti dal campione futuro.

Vedere [tasks.md](../tasks.md) per i singoli passaggi e [plan.md](../plan.md) per
semantica, requisiti e decisioni. L'inventario corrente dei servizi è in
[services.md](services.md).

## Formato sorgente: dichiarazione dell'utente del 22 ottobre 2026

Ordine dichiarato: **secondi dall'accensione Arduino, temperatura °C, umidità %, pressione hPa**.
È un'informazione dell'utente, non l'esito dell'ispezione di un CSV. Il primo campo
è `arduino_seconds`, non Unix time. Nessuna conversione di unità o arrotondamento.
Risoluzione del contatore (intera/frazionaria), encoding, separatore, decimali,
intestazioni, valori vuoti/sentinelle, flush e append/riscrittura restano da osservare.
L'utente dichiara di non conoscere questi dettagli e ipotizza un formato “standard”:
non è una conferma di delimitatore o decimali. L'adattatore provvisorio descritto
sotto richiede una scelta esplicita, senza presumere un formato della stazione.

## Adattatore CSV provvisorio

`parseMeasurementCsvRow(rawRow, dialect, context, ranges?)` adatta **una riga dati
già completa, senza terminatore** al contratto JSON v1 e riusa `validateMeasurement`.
Non legge il file, non rileva automaticamente formato/intestazione, non genera ID
e non assegna orari. Il suo output non è una prova di persistenza o quarantena.

Configurazione obbligatoria `CsvDialect`, senza default:

| Proprietà | Valori supportati e significato |
|---|---|
| `delimiter` | Virgola, punto e virgola, tabulazione o barra verticale; scegliere dopo il campione |
| `decimal_separator` | Punto o virgola, senza separatori delle migliaia |
| `empty_measurement` | `reject` oppure `null`; i vuoti delle tre misure diventano null soltanto nella seconda policy. Uptime sempre obbligatorio |

Ordine fisso dichiarato dall'utente: uptime, °C, %, hPa. Esattamente quattro campi.
Supporta quote doppie e raddoppio della quote interna; quote solo all'inizio del
campo e delimitatore subito dopo la chiusura. Decimali con virgola e delimitatore
virgola richiedono quote. Spazi esterni al numero vengono rimossi solo per la lettura,
senza modificare l'originale. Sintassi numerica decimale, segno ed esponente ammessi;
niente lettura parziale (`21°C`, `12abc`), esadecimali o conversioni di sentinelle.
Overflow/non finiti e underflow non nullo verso zero vengono segnalati. La
rappresentazione numerica è quella `number` JavaScript; nessun arrotondamento per la UI.
Testo non interpretabile resta un errore, numeri sospetti mantengono i flag qualità.

`context` fornisce sorgente, ID persistito, tipo di acquisizione, `captured_at` e
un eventuale `measured_at` attestato dal chiamante. La riga CSV non fornisce da sé
un orario fisico: in assenza di attestazione il valore resta nullo. Per il tipo
`synthetic` l'adattatore aggiunge la provenienza esplicita richiesta dal contratto;
restano valide le regole di validazione di tempi e provenienza.

Ogni esito restituisce `raw_row` identico alla stringa ricevuta, anche se invalida.
Su errore `stage: csv` distingue `invalid_dialect`, `invalid_csv`,
`invalid_column_count` e `invalid_number`; `stage: measurement` contiene gli errori
del validatore condiviso. Nessun valore ricevuto è inserito nei messaggi diagnostici.
L'originale è testo già decodificato, non una copia dei byte del file: conservare
anche il CSV originale nell'uploader. Non pubblicare o stampare righe nei log.

Il chiamante futuro dovrà decodificare l'encoding verificato, gestire eventuale BOM
solo all'inizio del file, riconoscere l'intestazione verificata e togliere LF/CRLF
dopo avere accertato la completezza. BOM e newline ricevuti dall'adattatore sono
rifiutati; righe vuote/intestazioni non vengono saltate in silenzio. Non supporta
campi multilinea: se comparissero nel campione, adeguare prima il contratto.
Una riga come `1;21;55;1013` può essere sintatticamente valida anche se il writer
sta ancora scrivendo decimali: il parser non prova la stabilità del file e non
autorizza l'avanzamento del cursore. EOF da solo non basta (UP-01).

Per chiudere la verifica reale di DATA-01–DATA-03, registrare queste evidenze:

| Evidenza ancora necessaria | Verifica operativa richiesta |
|---|---|
| CSV depurato, intestazione e righe esatte | Confermare encoding, dialetto, campi vuoti/sentinelle; aggiungere fixture di provenienza reale e relativo test |
| Writer e fine riga | Osservare append/riscrittura, flush, righe parziali, LF/CRLF e campi effettivi; fissare la configurazione senza autodetect silenzioso |
| Timestamp del PC | Verificare sincronizzazione, sospensione e buffering; confermare punto di cattura e separazione fra nuove righe e storico |
| Reset/rotazione e replay | Osservare reset Arduino, restart uploader e file sostituito; preservare generazione/posizione e ID persistiti, senza dedurre sessioni dall'uptime |

L'ultima riga sarà provata end-to-end nei task uploader/backend: qui sono specificati
i comportamenti e provate solo le trasformazioni pure. Le specifiche locali sono
pronte; la convalida contro la sorgente rimane aperta. Nessun dato sintetico dei test
è presentato come campione della stazione.

## Contratto JSON locale v1 — DATA-02/DATA-03/BE-01

Questo è il contratto implementato per i controlli locali; la convalida contro
writer e campione rimane aperta. Il JSON è un formato di scambio nuovo del progetto,
non una trascrizione certificata del CSV della stazione. Un evento per richiesta;
batch non ammessi nella v1. L'adattatore CSV provvisorio produce numeri JSON secondo
il dialetto esplicito; la configurazione operativa va confermata sul formato reale.

Esempio **interamente sintetico per test**, mai dato della stazione:

```json
{
  "schema_version": 1,
  "source_id": "stazione-test",
  "ingestion_id": "12345678-1234-4234-8234-123456789abc",
  "arduino_seconds": 3600,
  "temperature_c": 21.12345,
  "humidity_pct": 55,
  "pressure_hpa": 1013.25,
  "acquisition_kind": "live",
  "captured_at": "2026-10-22T08:00:00.000Z",
  "measured_at": null
}
```

Tutti i campi sono obbligatori; `null` esplicito è ammesso dove indicato.

| Campo | Regola locale v1 |
|---|---|
| `schema_version` | Numero intero esatto `1`; altre versioni rifiutate |
| `source_id` | Identificatore tecnico da 1 a 64 caratteri: minuscole ASCII, cifre, `_`, `-`; primo carattere alfanumerico. Nessun percorso PC; la sorgente effettiva sarà associata alla credenziale nell'handler |
| `ingestion_id` | UUID v4 persistito una volta per evento dall'uploader; lettere normalizzate in minuscolo. Nessun ID generato dal validatore |
| `arduino_seconds` | Numero finito non negativo, al massimo `Number.MAX_SAFE_INTEGER`; frazioni ammesse finché la risoluzione non è verificata. Zero valido; `null` e stringhe rifiutati |
| `temperature_c` | Numero finito in °C oppure `null` |
| `humidity_pct` | Numero finito in % oppure `null` |
| `pressure_hpa` | Numero finito in hPa oppure `null` |
| `acquisition_kind` | `live` per riga nuova osservata dal monitor; `historical` per import pregresso. È provenienza di acquisizione, non prova di freschezza del sensore |
| `captured_at` | UTC completo obbligatorio in `live`. Nullo in `historical` nella v1: l'ora dell'import non sostituisce un'acquisizione originale ignota |
| `measured_at` | UTC completo solo con fonte attendibile indipendente; altrimenti `null`. Per il formato CSV attualmente dichiarato resta `null` |

Istanti accettati: `YYYY-MM-DDTHH:mm:ss[.SSS]Z`, frazione da 1 a 3 cifre facoltativa;
normalizzazione esplicita a tre cifre, anni 0001–9999 (nessun anno zero nel DB). Date impossibili, rollover, secondi intercalari,
offset, date senza ora e ore locali senza fuso sono rifiutati. L'uploader deve
convertire in UTC con una provenienza attendibile, senza indovinare orari ambigui
Europe/Rome durante il cambio d'ora. Nessun confronto con l'ora corrente nel modulo
puro: verifica clock, buffering e freschezza restano attività d'integrazione.

`captured_at` viene fissato una volta all'osservazione della nuova riga completa e
salvato prima dell'invio. `measured_at` non viene ricavato dall'uptime né dal tempo PC.
Il backend assegnerà `received_at` solo alla prima accettazione persistita; non è
un campo accettato dal client. I retry non modificano nessuno di questi istanti.
Un batch rilasciato in ritardo non riceve date di misura ricostruite artificialmente.
Un calo dell'uptime non genera un `boot_id`: potrebbe essere reset, rollover o riordino.
Il solo restart dell'uploader non cambia la sessione Arduino o le identità persistite.

### Errori strutturali e qualità dei valori

`validateMeasurement(unknown, ranges?)` e `parseMeasurementJson(string, ranges?)`
restituiscono un'unione discriminata tramite `ok`:

- `ok: false`, con `issues` contenenti solo `field` e `code`; nessuna copia dei valori
  ricevuti. Codici stabili: `invalid_json`, `invalid_object`, `missing_field`,
  `unknown_field`, `unsupported_version`, `invalid_identifier`, `invalid_number`,
  `invalid_timestamp`, `invalid_acquisition_kind`, `inconsistent_time`.
- `ok: true`, con `measurement` normalizzata e `quality_flags` per campo. Il dato
  numerico originale rimane invariato e non arrotondato.

Campi extra, compresi `received_at` e flag qualità inviati dal client, sono rifiutati.
Stringhe numeriche, booleani, array, `NaN` e infiniti sono invalidi; `null` sulle
tre misure significa “dato assente”, mai zero. Un campo omesso è un errore strutturale.
Tutte e tre le misure possono essere esplicitamente assenti senza inventare valori.
Un errore non salva automaticamente in quarantena: sarà l'uploader a conservarvi
riga originale e motivo in modo durevole (UP-03).

Controlli minimi di coerenza delle grandezze dichiarate: umidità fuori da `[0, 100]`,
pressione `<= 0` e temperatura `< -273.15` producono `outside_physical_bounds`, con
etichetta esatta **“probabile errato”** e motivo per campo. Non sono una taratura dei
sensori. Non è imposto un intervallo meteorologico locale inventato: soglie specifiche
sono opzionali tramite `QualityRanges` con estremi inclusivi e finiti, verificati
prima dell'uso operativo. Configurazione incoerente produce un errore di programmazione.
Una sentinella numerica plausibile non è riconoscibile senza conoscere il sensore.
Assenza di flag non significa accuratezza certificata. I flag sono ricalcolati dal server;
non correggono né eliminano il valore. Dati assenti/sospetti restano distinguibili
per UI, statistiche e modello nei task successivi.

### Identità, conferme e risposte previste per il futuro handler

`canonicalMeasurementContent` serializza i soli campi v1 in ordine fisso **dopo la
validazione**, con UUID e UTC normalizzati. Confronta contenuti senza dipendere
dall'ordine delle proprietà JSON. Non include flag ricalcolabili, tentativi o tempi
server. Non è una funzione di deduplicazione per valori: due ID distinti restano
eventi distinti anche con misure e uptime uguali.

L'handler userà unicità atomica su `(source_id, ingestion_id)`: stesso contenuto
canonico → conferma precedente; contenuto diverso → conflitto senza sovrascrivere.
L'ID, la generazione del file, la posizione e il payload congelato saranno persistiti
insieme nell'outbox. Dopo perdita del registro identità fermare il reimport automatico
e riconciliare: un nuovo UUID per ogni replay non garantisce unicità.

Contratto BE-05 implementato e verificato tramite HTTPS/DB in BE-07, **sul payload v1 ancora da convalidare sul CSV reale**: POST HTTPS con token dedicato
alla sorgente, un evento e limite corpo di 16 KiB; controllare autenticazione,
sorgente e limite prima della scrittura. Nessuna chiave DB sul PC o nel browser.

| HTTP / codice | Significato e comportamento uploader previsto |
|---|---|
| 201 / `accepted` | Nuovo evento confermato solo dopo commit; risposta con `source_id`, `ingestion_id`, primo `received_at` e flag qualità |
| 200 / `duplicate` | Stesso ID e contenuto; stesso `received_at` della prima accettazione |
| 400 / `invalid_json` | JSON malformato; quarantena durevole, nessun retry automatico identico |
| 422 / `invalid_measurement` | `issues` del validatore; quarantena durevole, nessuno scarto silenzioso |
| 401 / `unauthorized` | Token assente/errato; sospendere e segnalare |
| 403 / `source_mismatch` | Sorgente non autorizzata dal token; sospendere e segnalare |
| 415 / `unsupported_media_type` | Content-Type diverso da application/json; correggere il client |
| 408 / `body_timeout` | Corpo non completato entro 5 s; retry dello stesso evento |
| 400 / `invalid_encoding` | UTF-8 invalido; quarantena e diagnosi |
| 405 / `method_not_allowed` | Metodo diverso da POST; correggere configurazione |
| 413 / `payload_too_large` | Superato limite; quarantena e diagnosi |
| 409 / `event_conflict` | Stesso ID, contenuto differente; conservare entrambi per diagnosi, nessuna sovrascrittura |
| 429 / `rate_limited` | Eventuale risposta della piattaforma: retry con `Retry-After` se presente; l’handler non implementa un rate limit distribuito e le soglie non sono misurate |
| 5xx / `temporarily_unavailable` o timeout | Retry con backoff/jitter e stesso evento; mancata risposta non prova mancato commit |

Le prove locali verificano trasformazioni, confronto e handler con store simulato,
autenticazione e conferme HTTP. Le prove BE-07 aggiungono privilegi/RLS,
unicità e invii HTTP concorrenti nel DB reale. La riconciliazione dell’outbox e
la catena fisica rimangono UP-02/UP-03; i dettagli sono nel verbale BE-07.

## Modello previsionale locale v2 — 24 ottobre 2026

Richiesta esplicita di implementazione del modello del progetto, senza provider esterno o LLM. Il motore puro è in `src/forecast.ts`, eseguito da `src/forecast.worker.ts`. In questa versione il calcolo avviene nel browser per rendere la funzione verificabile senza introdurre endpoint, credenziali o modifiche remote: non è un nuovo backend pubblicato. Cache per sessione/input, non cache condivisa fra visitatori; archivio dei run e valutazione continuativa sul server restano aperti in WX-02. Nessun risultato viene scritto nel database.

### Contratto e ammissione

- Versione `station-statistical-v4`, generazione con riferimento server, campioni considerati e risultati distinti per temperatura/umidità/pressione. Gli orizzonti correnti sono +1, +6 e +24 ore. Il motore puro può distinguere input sintetici per test, ma il feed e la UI finali li escludono.
- Ogni risultato disponibile contiene valore/unità (unità dal contratto della metrica), metodo, origine temporale dell’osservazione, UUID dell’ultima osservazione, istante previsto, scadenza, MAE del periodo di verifica, MAE della persistenza sugli stessi casi, numerosità di selezione/verifica. Un indisponibile contiene una ragione esplicita e nessun numero sostitutivo.
- Le stime pubbliche ammettono soltanto `live`/`historical` con `captured_at` finito, non futuro e non successivo a `received_at`; anche la ricezione deve essere già avvenuta. `captured_at` rappresenta l’osservazione sul PC, non certifica l’ora fisica del sensore né corregge buffering o ritardi del writer. `measured_at` resta disponibile per gli altri usi, ma non prevale sul tempo PC in questo modello. I campioni sintetici non alimentano il feed previsionale pubblico.
- Serie dedicata di 30 giorni in base `captured_at`, paginata sull’API pubblica esistente, massimo 50.000 eventi; superamento/errore non produce una serie parziale. Duplicati temporali con UUID diversi esclusi come ambigui. Un null/sospetto nell’ultima osservazione ammessa ritira la sola grandezza interessata; non si recupera un vecchio valore per farla sembrare attuale.
- “Giornata” è definita qui come **valore a +24 ore**, non media, massima/minima del giorno o calendario fino a mezzanotte. Durata fisica di 24 ore anche al cambio DST. Una traiettoria dell’intera giornata e gli estremi richiedono ulteriori verifiche; questa prima funzione non li produce.

### Metodi e valutazione senza anticipare i risultati

Confronto statistico, non regole arbitrarie pressione → pioggia. Metodi candidati:

1. Persistenza: ultimo valore valido.
2. Tendenza: regressione lineare sulle ultime tre ore contigue (almeno quattro campioni e un’ora coperta), incremento smorzato `pendenza × 3 × (1 − exp(−orizzonte/3))`. Nessuna retta prolungata per un giorno.
3. Ciclo di 24 ore: valore osservato al tempo previsto meno 24 ore, con metà della differenza fra livello attuale e livello di 24 ore prima. Nessun dato futuro o sintetico.

Backtest a origini mobili, dopo almeno 24 ore iniziali di training, con al massimo circa 96 origini distribuite e distanziate almeno quanto l’orizzonte. Ogni fit usa solo misure antecedenti all’origine e già ricevute a quell’istante; archivi caricati successivamente non consentono di inventare una disponibilità passata. Il target è un’osservazione reale vicina all’istante richiesto, senza interpolazione; tolleranza massima `min(cadenza passata/4, orizzonte/10, 5 minuti)`. La cadenza di ogni fit è stimata solo dai suoi dati passati, non dall’intero dataset; il calcolo finale applica lo stesso limite alla cadenza corrente. Una cadenza superiore all’orizzonte non lo supporta.

Lo storico viene diviso temporalmente a metà. I target usati per selezionare devono essere già ricevuti prima del confine; le origini del periodo di verifica iniziano dopo il confine. Servono almeno 12 casi per ciascuna parte nelle stime fisiche e almeno 4 nella sola simulazione sintetica: quest’ultima soglia serve a mantenere disponibile il test dimostrativo, **non certifica attendibilità meteorologica**. Un candidato deve essere calcolabile sugli stessi casi e migliorare il MAE di selezione di almeno il 5% per sostituire il riferimento. Il metodo scelto resta fisso nel periodo separato di verifica: se lì peggiora rispetto alla persistenza, viene ritirato, senza scegliere un altro metodo usando quegli esiti. Se vince la persistenza, il risultato ora è ritirato: l’ultimo valore è solo un riferimento ingenuo e ripeterlo come +3/+6/+24 ore non costituisce una previsione informativa.

Il MAE mostrato è un errore storico in unità fisiche, non una percentuale di affidabilità o intervallo probabilistico. Non si calcolano probabilità di pioggia, sole, vento, né massime/minime giornaliere da soli tre sensori. Parametri (3 ore, correzione 0,5, 12 casi, 5%) sono scelte tecniche v1 da rivalutare su dati reali, non parametri meteorologici già validati. Riferimento metodologico: [Hyndman e Athanasopoulos, metodi di base e validazione temporale](https://otexts.com/fpppy/05-toolbox.html); il riferimento non valida la stazione o questa configurazione.

### Scadenza e limiti operativi

Scadenza al primo fra istante previsto e `ultima misura + cadenza recente + 20 minuti`. La cadenza è una mediana recente, non una proprietà verificata del writer. La UI ricontrolla la scadenza ogni 15 secondi a pagina visibile e subito al ritorno; errore di rete/calcolo ritira i valori. Il worker ha un timeout di 10 secondi e viene terminato allo smontaggio. Nessuna dipendenza nuova.

Le letture dello storico avvengono al cambiamento di latest, dopo un errore e comunque ogni cinque minuti per recuperare aggiornamenti storici che non cambiano latest. Input uguali non riavviano il modello. Il riferimento è il tempo dell’API; l’orologio locale serve soltanto ad avanzarlo fra le letture. Cambiare il periodo dei grafici non cambia training o risultati. La lettura previsionale è separata e non può bloccare osservazioni/grafici.

**Stato aggiornato 26 ottobre:** una query aggregata in sola lettura sul progetto Supabase MeteOlivelli ha restituito 251 righe `synthetic`, nessuna con `measured_at`; non è quindi presente uno storico fisico per calibrare o verificare il modello. La Home tiene le simulazioni sintetiche separate e non mostra i loro valori come previsioni reali. La modalità fisica continua a richiedere `measured_at`; alla verifica precedente l’API fisica era vuota. La prova UI del commit `240e9e6` aveva rivelato che i sintetici importati insieme non superavano il backtest basato su `received_at`; la simulazione ora usa il tempo di scenario per ricostruire l’ordine temporale. Il 26 ottobre è stato corretto il caso osservato in cui la persistenza ripeteva l’ultima misura su tutti gli orizzonti: quando non è dimostrato un metodo migliore, il risultato ora è indisponibile; test mirati verificano anche che una serie variabile produca valori distinti agli orizzonti supportati. Le pagine della cronologia sono raggruppate per giorno Europe/Rome. Build/test verificano il comportamento software, non l’accuratezza meteorologica. WX-01/WX-02 restano parziali per misure/clock reali, calibrazione e valutazione prospettica.

## `measured_at`: effettivo vs stimato — AUD-03 (27 ottobre 2026)

Il contratto v1 distingue già `measured_at` (istante della misura), `captured_at`
(acquisizione sul PC) e `received_at` (ricezione server). Regola aggiornata:

- **Effettivo:** solo un'ora attestata dalla sorgente (writer o orologio della
  stazione) può diventare `measured_at`. L'uploader la acquisisce con la chiave
  opzionale `measured_timestamp_column`; l'adapter TS la riceve come
  `context.measured_at` e non la deduce mai dalla riga CSV.
- **Stimato:** la ricostruzione dall'uptime Arduino (ancoraggio uptime→orologio)
  **non è implementata**. Se mai introdotta richiederà metodo documentato,
  incertezza numerica e un campo di qualità esplicito; non deve falsare
  `measured_at` (plan.md §6 “Tempo, ordinamento e reset Arduino”).
- **Assente:** senza attestazione `measured_at` resta `null`; la UI mostra
  “Orario della misura non disponibile”, la freschezza resta “non determinabile”
  e le stime fisiche restano indisponibili. Nessuna data viene inventata.

Conseguenze attese: con il writer attuale (formato dichiarato senza ora assoluta)
la colonna resterà disattivata e `measured_at` nullo; quando DATA-01 fornirà il
campione reale si valuterà se il writer può produrre l'ora di misura. Il test di
regressione `CSV: measured_at solo se attestato dal chiamante, mai dedotto` copre
il passaggio; il caso live+measured è coperto dai test Python dell'uploader.

### Audit amministrazione — 27 ottobre 2026

`manage-measurements/handler.ts` è separato dall’entrypoint per consentire prove
senza avviare un server o leggere segreti. URL backend invalidi restituiscono
503 JSON con gli header CORS previsti. I test usano credenziali inventate e
trasporto in memoria per configurazione, autenticazione, validazione e CRUD.
Le correzioni locali della funzione richiedono un deployment Edge separato:
il push Git del frontend non lo esegue.

Nelle modifiche amministrative, i timestamp invariati conservano la precisione
PostgreSQL e, quando equivalente fino al microsecondo, la forma del payload
originale. Il confronto avviene dopo la validazione v1 e non estende i timestamp
accettati dall’ingestione pubblica. È coperto anche il passaggio helper frontend →
handler durante il ritorno all’ora solare. Correzione Edge locale da pubblicare.

### Osservazioni meteorologiche manuali in `/data`

Le osservazioni su cielo, pioggia e vento sono compilate manualmente, con data e ora scelte dall'operatore. La tabella `manual_weather_conditions` è distinta dalle misure dei sensori; RLS è attiva e soltanto il ruolo server può leggere e scrivere. L'endpoint amministrativo esistente espone `resource=conditions` per lettura, inserimento e modifica autenticati. Non sono previsioni né misure della stazione. La vista riporta fino alle 100 osservazioni più recenti.

I suggerimenti Open-Meteo si riferiscono all'orario indicato dal servizio, possono provenire dalla cache e richiedono sempre una scelta esplicita. Cielo: copertura sotto 20%, 50%, 85% o maggiore; pioggia liquida (pioggia più rovesci, mm/ora): zero, meno di 2,5, meno di 7,6 o superiore; vento a 10 m (km/h): sotto 1, 20, 40 o superiore. Sono soglie descrittive dell'interfaccia, non misurazioni locali o criteri meteorologici certificati. La neve non viene convertita in pioggia. Nessun suggerimento se il dato necessario manca; l'inserimento rimane manuale anche senza servizio.

La funzione locale `read-manual-conditions` espone in sola lettura le osservazioni non future, in pagine da 100, proiettando soltanto orario e categorie. Accede alla tabella con ruolo server: non aggiunge permessi pubblici alla tabella. La funzione è attiva v1 nel progetto MeteOlivelli: verifica pubblica GET 200, proiezione dei soli quattro campi, query arbitraria 400 e POST 405.

### Fenomeno osservato manualmente

La migrazione `20261125143913_manual_conditions_phenomenon` aggiunge alle osservazioni i campi facoltativi `phenomenon` e `phenomenon_detail`, lasciando null i record esistenti. L’endpoint amministrativo valida le categorie e la descrizione di “altro”; con “nessuna” l’intensità non viene mostrata e il campo di compatibilità `rain` conserva `assente`. La lettura pubblica espone i nuovi campi insieme all’orario dell’osservazione, senza concedere accesso diretto alla tabella. La migrazione è applicata al progetto MeteOlivelli; sono attive `manage-measurements` v8 e `read-manual-conditions` v2. Il frontend è pubblicato e verificato.


**Predisposizione locale — rimozione osservazioni:** `DELETE resource=conditions&id=<UUID>` valida password, origine e identificativo e rimuove soltanto la riga indicata; restituisce 404 se assente. Il ruolo server dispone già del privilegio DELETE, negato ai ruoli pubblici. La funzione `manage-measurements` v9 è attiva; DELETE senza password è stato rifiutato con HTTP 401.

### Ricostruzione Open-Meteo — 19–20 dicembre 2026

Su richiesta sono state aggiunte 11 stime allo storico della stazione, dal 19 dicembre alle 09:49 al 20 dicembre alle 15:49 Europe/Rome. Gli orari seguono la cadenza osservata di tre ore al minuto 49. Temperatura a 2 m, umidità relativa a 2 m e pressione al suolo di Pavia sono state interpolate linearmente dai campioni a 15 minuti della [Weather Forecast API di Open-Meteo](https://open-meteo.com/en/docs), senza correzione sui sensori. Il batch `open-meteo-pavia-20261219-20-3h` conserva la richiesta e gli orari dei campioni nel payload. Ogni stima ha tipo `synthetic`, orario modellistico in `captured_at` e `measured_at` nullo.

### Ricostruzione Open-Meteo — 24–26 dicembre 2026

Al nuovo controllo dal 19 dicembre, l’ultima lettura fisica risaliva al 24 dicembre alle 20:37. Sono state aggiunte 12 stime alle fasce scoperte, dal 24 dicembre alle 23:37 al 26 dicembre alle 08:37 Europe/Rome, seguendo la cadenza più recente di tre ore al minuto 37. Le variabili e il metodo di interpolazione dai campioni a 15 minuti restano quelli del recupero precedente. Il batch `open-meteo-pavia-20261224-26-3h` conserva la provenienza Open-Meteo con `acquisition_kind=synthetic` e `measured_at` nullo.
