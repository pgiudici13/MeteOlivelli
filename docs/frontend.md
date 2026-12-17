# Frontend — stato e verifiche

> **Ripristino locale richiesto:** grafici e PDF tornano al comportamento del commit `66acf5e`. Le viste 7, 14 e 30 giorni mostrano le medie diurne, Auto usa le medie per fascia quando lo storico supera sette giorni e il filtro personalizzato mostra i campioni originali. Il ripristino include la correzione Windows 7 di `1e58475`. I resoconti sotto documentano le verifiche delle revisioni precedenti.

> **17 dicembre 2026, modifica locale — compatibilità e animazioni:** le misurazioni non dipendono più da `AbortSignal.any`/`AbortSignal.timeout`, assenti su Chrome/Edge 109 (ultimi per Windows 7). Un helper con `AbortController` e timer annulla la richiesta dopo 10 secondi o su richiesta della pagina. La build usa come base Chrome/Edge 109, Firefox 115 e Safari 15. Il rilevatore `src/capabilities.ts` controlla API reali, preferenza del sistema, risparmio dati, tipo di connessione, memoria e core disponibili: in automatico riduce le animazioni su browser senza animazioni, dispositivi deboli o reti lente. Nel footer condiviso, il selettore “Animazioni: auto / Riduci animazioni / Animazioni normali” salva la scelta e prevale sull’automatico; la modalità è impostata prima del disegno e aggiornata durante la visita. Speed Insights viene caricato solo se il browser dichiara i tipi di prestazione richiesti. Verifiche: build, lint, budget, 207 test frontend; anteprima locale con API reale, misura visibile e interruttore che porta transizioni e cielo a nessuna animazione. Non verificati: PC Windows 7 reale, messaggio Speed Insights in produzione e collaudo con API native rimosse in browser (coperto da test Node).

> **17 dicembre 2026, modifica locale:** tutti i grafici e i PDF tracciano i singoli campioni validi al loro orario. Le medie per fascia di Auto e le medie diurne dei periodi manuali appartengono alle versioni precedenti.

> **30 novembre 2026, modifica locale:** i grafici e i relativi PDF includono i campioni `synthetic` con segni distinti e legenda; per ogni fascia una media usa le misure fisiche se presenti, altrimenti quelle sintetiche. Cronologia, ultime misure, statistiche, record e previsioni continuano a escludere i sintetici. I 45 campioni Open-Meteo sono modellistici e non sono osservazioni. Browser locale con API reale: visualizzati cinque punti modellistici nella vista 14 giorni. Pubblicazione ancora da verificare.

> **17 novembre 2026:** i grafici uniscono le finestre per ora di acquisizione e di misura, deduplicando gli eventi; Auto include le misure storiche datate. La cronologia è aperta inizialmente. Su richiesta dell'utente 141 orari nel database sono approssimati e non etichettati automaticamente: 113 derivano dall'acquisizione PC, 27 dal contatore e uno dalla ricezione dopo reset. Build, lint, 193 test frontend e browser locale con API reale verificati prima della richiesta di non eseguire ulteriori verifiche; rilascio da completare.

## Bordi — 4 novembre 2026

Riflesso da 1 px sul bordo reale delle superfici, senza contorni sui pulsanti testuali; campi nativi con hover e focus ordinari, focus menta anche nella 404. La scena usa i colori condivisi senza ombra interna. Nel quiz il ripple resta ritagliato dopo la risposta e il riflesso è visibile prima della scelta. Specifiche in [design.md](../design.md), problema in [COR-059](../CORRECTIONS.md).

`npm run check` superato: 191 test frontend, 55 backend, 28 uploader, build, lint e budget. Chrome locale: sei route a 320/390/768/1280 px, in entrambi i temi, controlli hover e focus; confermato il riflesso sul pixel del bordo del quiz. Rete esterna intercettata; dispositivi fisici non verificati. La build mantiene l’avviso noto sui chunk PDF.

## Previsioni ibride — 30 ottobre 2026

La Home usa una previsione oraria gratuita per Pavia come base a +1, +6 e +24 ore. Il modello locale può applicare una correzione piccola e limitata quando esiste almeno un’osservazione `live`/`historical` recente, con `captured_at`, valida e non sospetta. Le misure sintetiche non partecipano. Il browser usa timestamp Unix per gestire correttamente `Europe/Rome` indipendentemente dal fuso del visitatore, interroga il servizio al massimo ogni 30 minuti e riutilizza una cache fino a 6 ore. In assenza di rete usa il modello locale già presente se la verifica temporale fornisce un risultato.

La fonte è accreditata discretamente nel footer. La pagina Privacy spiega che la richiesta esterna trasmette IP e coordinate fisse Pavia, ma non le letture della stazione. Nessun token, account o abbonamento è richiesto. I test non dimostrano precisione reale: occorre confrontare previsioni e campioni successivi prima di presentarle come validate.

La barra laterale mostra la posizione di scroll della pagina e si aggiorna anche quando cambiano le dimensioni del contenuto. Il collegamento «Torna su» nel footer porta all’inizio e trasferisce lì il focus; lo scroll manuale rimane nativo. Il cursore personalizzato è riservato a desktop con puntatore preciso; movimento ridotto disattiva le transizioni.

## Integrazione locale con main — 28 ottobre 2026

Integrati i cambiamenti fino a `79ea8e8`: grafici dopo le ultime misure e basati su `measured_at`, senza confronto combinato e glossario. Le descrizioni accessibili dell’asse e dell’esclusione delle misure senza orario fisico sono tradotte nelle quattro lingue aggiuntive. Build, lint, budget, 169 test frontend, 55 Deno e 28 Python superati. Nessuna prova browser nuova o pubblicazione.

## Sincronizzazione locale con `main` — 28 ottobre 2026

Il branch delle lingue è stato aggiornato linearmente al commit `81c2d0a` di `main`. Sono stati integrati il nuovo dialogo dei grafici, l’area amministrativa e l’inclusione delle misure reali inserite manualmente, mantenendo traduzioni, provenienza e scelta °C/°F. Il PDF non presenta `measured_at` come ora di acquisizione su PC (COR-057). Il controllo iniziale del dispositivo e la barra sotto il footer restano attivi; le diciture nuove sono disponibili nelle cinque lingue.

La suite `npm run check` è passata: build/lint, budget iniziale, 167 test frontend, 55 Deno e 28 Python. Il test browser `tests/main-sync-browser.mjs`, con API e misure di prova intercettate localmente, verifica insieme osservazione manuale, cronologia, grafico ingrandito, cambio di grandezza/periodo, inglese e Fahrenheit. Il runner delle preferenze ha superato 18 casi; tre scenari amministrativi hanno verificato modifica, recupero dopo errore e provenienza manuale in inglese. Nessuna prova di dispositivo fisico, deploy delle funzioni o applicazione di migrazioni eseguita.
## Revisione visuale 28 ottobre 2026

La sezione di confronto combinato è stata rimossa; i tre grafici singoli seguono subito “Le ultime misure”. Il riflesso al bordo segue il puntatore su pannelli, schede, collegamenti, pulsanti e controlli, un solo bersaglio alla volta; touch escluso.

I grafici e i relativi PDF preferiscono `measured_at`; quando manca usano `captured_at` (ora di acquisizione sul PC) così che le osservazioni registrate non spariscano dalla serie. L’asse e le etichette dichiarano questa distinzione; `received_at` non viene usato come orario della misura. Le righe prive di entrambi gli orari restano escluse. L’ancoraggio Auto usa l’orario attestato disponibile. I campioni aggregati mantengono la regola corrente delle medie e dichiarano che i punti sono collocati al centro della giornata/fascia.

## Vista ingrandita dei grafici — revisione locale 28 ottobre 2026

Il dialogo dei grafici ora occupa l’area della pagina, si apre con un ingresso breve e blocca lo scroll del contenuto sottostante. All’apertura seleziona Auto; nel dialogo si possono scegliere temperatura, umidità o pressione e i periodi Auto, 24 ore, 7, 14 o 30 giorni. La vista ampia aumenta l’altezza del grafico e mantiene l’asse verticale adattato ai soli valori validi. Chiusura con pulsante, Esc o click sul fondale; focus e scroll vengono ripristinati. Le animazioni rispettano `prefers-reduced-motion`. I periodi alternativi usano le righe già caricate, entro il limite del feed corrente.

Verifiche locali: `npm run lint` e `npm run build` superati; test mirati UI (`tests/data-experience.test.mjs`, `tests/final-ux.test.mjs`) 10/10. La suite completa frontend ha 148 test superati e 11 falliti su 159: casi preesistenti del feed/Auto, PDF e aspettative obsolete sull’inclusione manuale; i test del dialogo e dei controlli touch passano. `npm run check` si interrompe alla suite frontend e quindi non completa i controlli Deno/Python. Nessuna verifica visuale browser, modifica remota, commit, push o deploy effettuati.

## Cinque lingue e Fahrenheit — aggiornamento locale del 28 ottobre 2026

**Verifica della disposizione finale:** build, lint, budget iniziale e 164 test frontend superati. Il runner `tests/language-footer-browser.mjs` ha superato 18 casi: lingue regionali del dispositivo, ripiego italiano, priorità della scelta salvata, storage bloccato, ordine delle preferenze, persistenza e barra con bandiere e °C/°F sotto il footer nelle quattro pagine pubbliche a 320/1280 px, senza rimando in alto o overflow. Ripassati anche i 10 casi delle lettere A/B/C e i 3 scenari di recupero pagina. API intercettate solo in locale; nessuna pubblicazione o prova su dispositivi fisici. I runner con aspettative italiane usati qui impostano esplicitamente `locale: 'it-IT'`.

Nel branch `codex/multilingual-temperature`, la barra sotto il footer offre italiano, inglese britannico, spagnolo, francese e tedesco insieme al selettore °C/°F. La testata non contiene selettori né rimandi al cambio lingua. Celsius resta il default; la lingua iniziale segue il dispositivo fra quelle supportate, con italiano come ripiego. `src/locales/` contiene quattro cataloghi locali caricati su richiesta; non vengono trasmessi testi o misure a servizi di traduzione. `src/i18n.ts` traduce stringhe e messaggi con segnaposto, preservando numeri e componenti React; `use-preferences.ts` aggiorna i componenti senza rimontare la pagina. Quiz, curiosità, cronologia, stati vuoti/errori, navigazione, nomi accessibili, metadati e PDF seguono la selezione. Un errore nel download del catalogo conserva la lingua corrente e permette di riprovare.

I marcatori A/B/C delle opzioni del quiz restano identici in ogni lingua e sono esclusi dalla traduzione. COR-056 corregge la “A” interpretata come preposizione; il runner mirato `tests/quiz-labels-browser.mjs` verifica tutte le cinque lingue prima e dopo la scelta di una risposta (10 combinazioni). Build, lint e 162 test frontend superati dopo la correzione locale.

`navigator.languages`, seguito da `navigator.language`, determina la prima lingua supportata nell’ordine di preferenza del dispositivo, riconoscendo anche varianti regionali come `en-US`, `es-MX`, `fr-CA` e `de-AT`. Una lingua valida già salvata ha precedenza; in assenza di scelta, anche con storage bloccato, si usa il dispositivo. Senza corrispondenze si usa l’italiano. `meteolivelli-display` salva lingua e unità in `localStorage`. Il sito recupera preferenze malformate con valori predefiniti e sincronizza le scelte tra schede; se lo storage è bloccato, la scelta funziona nella pagina corrente. Il controllo °C/°F è indipendente dalla bandiera. L’informativa segnala queste preferenze locali; il fuso della stazione resta `Europe/Rome` anche quando cambia il formato della data.

`preferences.ts` applica °F = °C × 9/5 + 32 ai soli valori assoluti di temperatura, e × 9/5 a variazioni ed errori. Ultima lettura, cronologia, grafici/assi/tooltip, statistiche, confronti, record, sintesi e previsioni mostrano la stessa scala. Null, qualità, umidità e pressione non cambiano. La pagina usa copie delle misure fisiche con −3 °C prima della conversione e delle aggregazioni visualizzate, su richiesta dell'utente per possibile irraggiamento dell'edificio; la correzione non è una calibrazione verificata. Sintetici e previsioni non ricevono tale correzione. Gli oggetti ricevuti, le soglie, il modello, il CSV e il database restano invariati. I PDF utilizzano i valori originali e convertono una sola volta; la form amministrativa indica e accetta Celsius in modo esplicito.

**Verifiche della prima revisione, con controlli nella testata:** `npm run build`, `npm run lint`, `npm run perf:check` e 162 test frontend superati. I cinque test in `tests/localization.test.mjs` verificano punti noti Celsius/Fahrenheit, negativi/null, differenze senza offset, preferenze invalide, copertura di quiz/testi accessibili, segnaposto, durate, date e PDF senza alterare gli input. `tests/localization-browser.mjs` ha superato cinque scenari Chrome, incluse 80 combinazioni responsive (5 lingue × Home/Informazioni/Privacy/Gioca × 320/390/900/1280 px), persistenza, storage bloccato e conservazione della partita durante il cambio lingua. Dati inventati e intercettati solo in locale, senza scritture remote. Runner con Playwright esterno al progetto, stesso schema degli altri collaudi browser:

```sh
node tests/localization-browser.mjs /percorso/playwright/index.mjs /percorso/chrome http://127.0.0.1:5179
```


Verifiche browser aggiuntive superate: 3 scenari di recupero pagina e 7 sulle previsioni con worker reale; rifinitura finale a 320 px verificata in 10 combinazioni (5 lingue × tema chiaro/scuro), selettori e tema sulla stessa riga senza overflow. Schermate desktop/mobile ispezionate localmente; misure inventate soltanto nelle fixture, marcate nelle schermate.

**Limite della regressione storica (COR-055):** il runner opzionale `tests/frontend-browser.mjs` si arresta alla prima asserzione, che richiede le tre schede vuote della vecchia UI anziché l’attuale stato unico `.station-empty`, già presente prima di questo intervento. Non è incluso fra i collaudi superati e richiede riallineamento separato.

Queste prove non certificano traduzioni professionali, accessibilità completa, dispositivi fisici o dati della stazione. Nessuna pubblicazione inclusa. Restano gli avvisi Vite dei chunk PDF lazy oltre 500 kB; budget iniziale rispettato, cataloghi separati dal caricamento italiano.

## Aggiornamento locale — 27 ottobre 2026

Revisione successiva: la cronologia specifica che il giorno è quello di acquisizione oppure, se mancante, di ricezione. Le medie dei periodi manuali includono le misure ammesse sia live sia storiche; Auto mantiene la priorità live prevista. Nell'area amministrativa, se una scrittura riesce ma la successiva rilettura fallisce, nuove scritture e azioni sulle righe restano disabilitate fino al recupero dell'elenco. Le previsioni correnti usano gli orizzonti +1, +6 e +24 ore; il feed pubblico esclude i sintetici. Correzioni locali, non pubblicate in questa sessione.

La dashboard, le previsioni e i PDF mostrano solo campioni con provenienza esplicita `live` o `historical`: `synthetic` e provenienza non specificata sono esclusi, senza cancellare i dati dal backend. La simulazione pubblica e la postilla provvisoria sono rimosse localmente. L’API remota può ancora restituire i campioni di prova; finché sono gli unici presenti, la dashboard locale mostra gli stati vuoti. Una acquisizione futura rispetto al server non è mostrata, produce un avviso e non blocca i grafici; la cronologia conserva il giorno selezionato quando arrivano altri giorni.

Con storage indisponibile la revoca applica il flag di disabilitazione Google e filtra gli invii Vercel già caricati; la riattivazione ripristina i segnali nella pagina corrente. La preferenza non salvabile non persiste al caricamento successivo. I paragrafi successivi sono verbali storici se descrivono postilla, simulazione o funzionamento precedente. Nessun deploy eseguito.

Il 26 ottobre Tempo reale GA4 mostrava 2 utenti e 9 `page_view` negli ultimi 30 minuti; la richiesta di raccolta ha ricevuto HTTP 204. I report ordinari restavano a zero nel periodo precedente.

## Preferenze statistiche e privacy — comportamento locale aggiornato il 26 ottobre 2026

La proprietà Google usa l’ID `G-F2LRCD93NW`. Google Analytics, Vercel Analytics (`inject()`) e Speed Insights sono attivi per impostazione predefinita, secondo la verifica delle condizioni applicabili comunicata dall’utente; una scelta salvata `denied` li disattiva. “Preferenze statistiche” consente di disattivarli o riattivarli e la scelta resta in `localStorage` finché non viene cambiata o cancellata. La disattivazione aggiorna GA4, rimuove i cookie `_ga*` accessibili alla pagina e ricarica il sito. Segnali Google Ads e personalizzazione annunci sono disattivati. Vercel Analytics è senza cookie secondo la documentazione del fornitore.

GA4 riceve lo stato predefinito `analytics_storage=granted`; gli storage pubblicitari restano negati. Il tag GA4 si carica solo su `meteolivelli.vercel.app`: i sottodomini univoci dei deploy Vercel non sono domini pubblici/cross-domain e non devono inviare dati allo stream di produzione. La configurazione automatica di pagina è disattivata e viene inviato un solo `page_view` esplicito con titolo e URL correnti. I comandi gtag sono accodati nel formato `arguments` previsto da Google. La diagnostica che rileva `ad_user_data=denied` sempre è attesa quando non si usa la personalizzazione degli annunci; secondo Google, con Consent Mode già configurato e senza personalizzazione pubblicitaria non serve modificare questo segnale. Il report della proprietà non mostra ancora hit recenti: verificare `page_view` in Tag Assistant e Tempo reale da un browser/rete che non blocchi Google Tag. [Guida gtag.js](https://developers.google.com/tag-platform/gtagjs), [diagnostica Google Tag](https://support.google.com/tagmanager/answer/14681508?hl=it), [impostazioni consenso del Google Tag](https://support.google.com/tagmanager/answer/12131703?hl=it).

I PDF dei grafici dichiarano per ogni serie la provenienza dei campioni effettivamente tracciati: dati live, storico, sintetici, misti, origine non specificata o nessuna serie. Le medie contano i campioni per origine, così la dicitura segue i dati inclusi nel grafico.

La pagina `/privacy` descrive il comportamento del client, il titolare e il recapito forniti dall’utente, i periodi Analytics osservati e le finestre dei due strumenti Vercel per il piano Hobby verificato in dashboard. I log tecnici hosting/backend dipendono dalle impostazioni e dai termini dei fornitori, non sono configurati dal frontend. Il record Google Analytics mostrava conservazione eventi di 2 mesi, livello utente di 14 mesi e reset del periodo dopo nuova attività abilitato. La pagina resta da approvare dal titolare prima della pubblicazione e i contratti/configurazioni di fornitore vanno verificati per il trattamento effettivo.

Il quiz invia `quiz_start` e `quiz_complete` solo sul dominio pubblico e finché le statistiche non sono state disattivate. `quiz_complete` contiene `quiz_name=meteo_curiosita`, `score` (0–10), `score_max` e `score_percent`; non vengono trasmesse le risposte o dati identificativi inseriti dall’utente. In GA4 sono registrate la dimensione evento `Quiz` (`quiz_name`), le metriche evento `Punteggio quiz` (`score`) e `Punteggio percentuale quiz` (`score_percent`) e la metrica calcolata `Punteggio medio per tentativo` (`score / Conteggio eventi`). Per usare la media, filtra il report sull’evento `quiz_complete`; così il denominatore è il numero dei tentativi completati. La media è per tentativo, non un profilo o una media individuale nominativa. Gli utenti che hanno avviato/completato si contano con la metrica standard Utenti attivi. Il 27 ottobre 2026, dopo il deploy `51ba914` (Production `READY`), un test sul sito pubblico ha generato `quiz_complete` con punteggio 5/10; GA4 Tempo reale ha mostrato un evento e il parametro `score=5`. I report standard elaborano i nuovi parametri dopo l’elaborazione Google (di norma 24–48 ore).

Resta da verificare attivazione/disattivazione effettiva con Tag Assistant e in Tempo reale; verificare log hosting/backend, ruoli e trasferimenti rispetto agli accordi dei fornitori e far approvare l’informativa al titolare. Il 27 ottobre sono state aggiunte alla proprietà le definizioni personalizzate descritte sopra; nessuna impostazione dello stream o consenso è stata cambiata. Gli eventi sono ancora solo locali: dopo un rilascio autorizzato verificare ricezione in Tempo reale e disponibilità nei report.

## Versione pubblicata

[MeteOlivelli](https://meteolivelli.vercel.app/) è pubblicato da `main` attraverso l’integrazione GitHub → Vercel. Rilasci verificati: `fab71cb` (grafica, motion, hover e postilla) e `bce39e2` (contratto con provenienza sintetica distinta). Il secondo deploy è stato verificato READY sul dominio principale, con HTTP 200 e nessun errore JavaScript non gestito. Queste verifiche riguardano la versione applicativa, non il collaudo della stazione reale.

Aggiornamento del 26 ottobre: `775c248` porta i tracker Analytics attivi per default, il `page_view` esplicito singolo, l’opt-out e la provenienza nei PDF grafici; il deploy Production risulta `READY`. Ricezione GA4 e disattivazione live non sono state verificate.

Stack conservato: React, TypeScript, Vite, ESLint, npm. Nessuna dipendenza aggiunta per grafici, animazioni o riflessi. Il riferimento Figma Obsidian v5 documenta la fase precedente; il sito corrente segue la proposta Factory adattata ai commenti dell’utente, senza aggiornamento del file Figma. [Storia Figma](design-review/README.md), [specifiche grafiche correnti](../design.md).

## Struttura e contenuti

1. Intestazione con sole delineato e wordmark `MeteOlivelli`, più collegamenti alla stazione e all’archivio.
2. Postilla permanente, fuori dalle animazioni: **Work in progress · Possibili dati presenti fittizi**.
3. Titolo grande a sinistra e pannello scuro della temperatura con grafico a destra; su mobile il pannello segue il titolo. Il numero è l’ultima lettura disponibile, non una temperatura attuale garantita.
4. Tre schede per temperatura, umidità e pressione, sempre dallo stesso evento.
5. Archivio 24 ore / 7 giorni / 30 giorni con tre grafici SVG. Il grafico iniziale segue lo stesso periodo; “Cambia periodo” porta ai filtri.
6. Cronologia dal campione più recente, sei righe per pagina, dettagli temporali e qualità per campo.
7. Previsioni meteo +30 minuti / +1 ora / +24 ore, con verifica temporale per campo, metodo, errore storico e scadenza; non disponibili quando dati o verifica non bastano. Informazioni sul progetto e footer.

Caricamento, archivio vuoto, periodo vuoto, errore, campo nullo e valore sospetto rimangono stati distinti. Un campo nullo mostra “Dato assente”, mai uno zero inventato. I flag qualità restano consultabili; null e sospetti interrompono la curva del campo interessato. I grafici dichiarano unità, assi temporali, minimo/massimo e riepilogo accessibile; la tabella permette di consultare i valori senza il grafico.

## Origine dei dati e tempi

GET anonimo [read-measurements](https://pvtzncseisbxaaseqfvo.supabase.co/functions/v1/read-measurements?view=latest), senza SDK, credenziali, cookie o lettura di `.env`. Il browser non scrive tabelle e non chiama l’ingestione.

La migrazione `20261022194231_synthetic_measurement_kind` distingue `live`, `historical` e `synthetic`. La lettura pubblica espone `acquisition_kind`; l’adapter frontend lo valida e conserva, accettando anche il contratto precedente privo del campo durante il rilascio. Il backend non espone payload o credenziali. Un sintetico restituisce freschezza sconosciuta; l’ingestione sensori rifiuta quel tipo.

Il batch corrente contiene **241 campioni di prova** ogni tre ore, dal 24 settembre al 24 ottobre 2026 (aggiornamento autorizzato del 24 ottobre), con provenienza nei metadati e postilla pubblica concordata. Tutte le righe precedenti sono state sostituite. [Autorizzazione, intervalli, valori ed evidenze](data-preview.md). Le fixture del runner browser restano intercettazioni locali; il batch pubblico è un inserimento amministrativo separato e autorizzato. Non esiste un selettore DEMO né un database parallelo.

`measured_at` (misura fisica), `captured_at` (acquisizione PC o tempo di scenario per i sintetici) e `received_at` (prima ricezione server) rimangono separati. I 241 sintetici hanno `measured_at` NULL. Visualizzazione in `Europe/Rome`; uptime Arduino mai convertito in data. Per le misure reali, ora fisica e cadenza non sono ancora verificate: la UI dichiara “Freschezza non determinabile”.

## Letture e aggiornamenti

- `src/weather.ts`: verifica del contratto pubblico, formattazione, serie e freschezza.
- `src/weather-feed.ts`: letture, finestre, recupero e gestione stato.
- `src/use-weather.ts`: ciclo React, visibilità e ritorno online.

Polling latest ogni 15 secondi solo a pagina visibile, tentativo al ritorno in primo piano/online, timeout per richiesta di 10 secondi, annullamento allo smontaggio e nessun ciclo sovrapposto. Lo storico si aggiorna all’apertura, al cambio periodo, al nuovo ultimo evento e al recupero da errore. Cache pubblica server di 10 secondi. Risposte invalide/errori HTTP non diventano archivi vuoti; un errore mantiene gli ultimi dati riusciti con avviso.

Il feed dei grafici e delle previsioni usa paginazione API con cursore e finestra `until` coerenti, deduplica UUID e limite conservativo di 100 pagine/50.000 eventi; non presenta serie parziali come complete. La tabella Cronologia viene riletta quando cambia l’ultimo UUID e al ritorno visibile/online. Il comando “Aggiorna cronologia” permette di includere importazioni storiche che non cambiano latest. La UI dichiara l’istante dell’ultima rilettura; aggiornamenti ed errori mantengono i campioni e la pagina selezionata. Richieste superate annullate; nessuna rilettura integrale ogni 15 secondi se latest è invariato. Usa una lettura separata `period=all`, continua fino all’ultimo cursore senza limite temporale o numero massimo di pagine e include record senza `captured_at`; questi ultimi sono ordinati per `received_at`, mostrato separatamente e mai come ora di misura. Le finestre dei grafici scadute sono eliminate anche senza nuove misure usando l’ora server.

## Animazioni e interazioni

Le [specifiche correnti](../design.md) sostituiscono quelle storiche da 220 ms: ingressi individuali, grafici progressivi e riflesso locale sui bordi. `useLayoutEffect` prepara gli elementi nascosti prima del paint; `IntersectionObserver` li rivela all’ingresso in vista. Focus tastiera e movimento ridotto rendono il contenuto immediatamente visibile; nessun blocco dello scroll manuale. Il fallback `noscript` spiega che senza JavaScript non vengono mostrati dati live.

Nella cronologia, il cambio pagina anima le righe a cascata in uscita e poi in ingresso, con direzione legata a “Più recenti”/“Precedenti”; i pulsanti restano disabilitati durante l’animazione e lo stato dichiara intervallo e totale. Con movimento ridotto il cambio avviene subito. Sotto 760 px ogni riga è impaginata come scheda con etichette dei valori e dettagli separati.

## Verifiche e ripetibilità

Ultima verifica completa prima del rilascio `bce39e2`: `npm run check` superato — build/lint, **18 test Node, 41 Deno, 21 Python**. Nessun segreto necessario ai test automatici locali. Le prove SQL separate non fanno parte di questo comando.

Runner browser opzionale, Playwright esterno al progetto e server locale già avviato:

```sh
node tests/frontend-browser.mjs /percorso/playwright/index.mjs /percorso/chrome http://127.0.0.1:5179/
```

**13 scenari browser**: risposte vuote/positive intercettate, reflow 320/390/768/1280 px, tastiera e periodi, polling e due pagine, errori/recupero, null/sospetti, movimento ridotto, caricamento, noscript, motion e riflessi. [Risultati locali](factory-verification/results.json). Gli screenshot con fixture sono marcati come test e non sono osservazioni della stazione.

Collaudo pubblico senza mock: cinque righe di cronologia, quattro grafici, ultimo valore 17,3 °C, intervalli di 30 minuti, postilla visibile, reflow 390 px e nessun errore JavaScript. [Risultati pubblici](data-preview-verification/results.json), [desktop](data-preview-verification/desktop.png), [mobile](data-preview-verification/mobile.png).

Restano aperti: prova CSV/writer/Arduino/Windows, latenza reale DB → pagina aperta, clock e cadenza, revisione con il compagno e dispositivi fisici, lettore di schermo e zoom manuale, volume/quote, backup/restore e avvisi. Nessuna certificazione WCAG o attendibilità previsionale attestata. Checklist: [Fase 8](../tasks.md#8-fase-8--backup-gestione-e-rilascio), [QA](qa.md), [gestione operativa](operations.md).

## Revisione grafici successiva al rilascio bce39e2

Correzione locale del glitch al refresh segnalato dall’utente: rivelazione SVG unica con maschera e avanzamento lineare per curva/area/punti. Nessun tratteggio del tracciato e nessun replay al solo aggiornamento del limite temporale.

`src/chart.ts` definisce finestre complete e separatori ore/giorni/settimane in Europe/Rome. `windowUntil` nello stato del feed conserva il riferimento server delle letture; non si usa l’orologio del browser per inventare la finestra. Una serie breve occupa soltanto il tratto di periodo per cui esistono campioni. Test Node aggiunti per durate 24/168/720 ore e mezzanotti al cambio d’ora; test browser della maschera a metà corsa verifica avanzamento al 50%, easing lineare e assenza di dash. Nessuna modifica ai dati, al polling o al backend.

**Verifiche della revisione locale dei grafici:** `npm run check` superato (20 Node, 41 Deno, 21 Python) e 13 scenari browser, inclusa progressione lineare al 50% e separatori settimanali. Screenshot di collaudo aggiornati in `docs/factory-verification/`; nessun nuovo commit, push o deploy eseguito per questa revisione.

## Auto e aggregazione locale

La selezione iniziale è Auto. Il feed grafici usa la lettura 30g con `until` ancorato all’ultima acquisizione disponibile, per rendere consultabili anche i campioni di una stazione ferma da mesi senza dichiararne freschezza. La cronologia completa è caricata da `useCompleteHistory`, indipendente dai filtri e dal polling dei grafici. Il caricamento Auto legge prima latest e poi lo storico ancorato; il polling invariato non ricarica la serie. Le viste manuali mantengono la finestra server attuale e le richieste iniziali indipendenti.

In `src/chart.ts`, lo storico caricato di durata ≤7 giorni resta grezzo e l’asse ne segue l’estensione; oltre sette giorni viene derivata l’ultima settimana di calendario con tre medie aritmetiche per giorno: 00–12, 12–17, 17–24. Sono usati solo i valori validi per campo; nessuna fascia vuota viene interpolata o trasformata in zero. Campioni live e di prova non contribuiscono alla stessa media. Se sono disponibili live, Auto li privilegia. Il feed dei grafici conserva gli originali dei 30 giorni letti; la tabella Cronologia usa invece la lettura completa separata. Nessuna media diventa una misura o viene inviata al database. Tooltip con fascia e numero di contributi, titolo “Ultima media” e riepilogo accessibile dichiarano l’aggregazione.

Nelle viste manuali, 24 ore mantiene tutti i campioni originali. 7, 14 e 30 giorni mostrano una media giornaliera dei campioni validi acquisiti dalle 09:00 incluse alle 18:00 escluse in Europe/Rome. Una giornata senza valori validi interrompe la linea; la cronologia conserva sempre i campioni originali. L’API non espone una finestra 14g: la UI legge 30g e limita localmente la serie agli ultimi 14 giorni ancorati all’orario server.

Dati raw e medie hanno punti del grafico distinti dal tipo `Measurement`. I centri delle fasce servono al posizionamento sul grafico e non sono orari di misura. Le sette date e le fasce rispettano Europe/Rome e il cambio d’ora. Maschera lineare accelerata a 700 ms dopo 60 ms; ingressi generali a 420 ms.

**Verifica Auto locale:** `npm run check` superato (26 Node, 41 Deno, 21 Python), 14 scenari browser superati, inclusi Auto predefinito, 21 medie per fascia su serie lunga e cronologia originale. Resta una modifica locale non pubblicata.


### Verifiche delle revisioni successive

Nel rilascio `e52e5e9`, Chrome ha selezionato gli stessi otto campioni per il 16 dicembre 2026 con i fusi Europe/Rome e UTC. Medie dei grafici, statistiche dell’intervallo e osservazioni manuali coincidevano per tutte e tre le grandezze. Lo switch risultava spento all’apertura e dopo la scelta di un altro periodo. [Deploy Vercel](https://vercel.com/pedro13-projects/meteolivelli/8vrkXAw1JSo7XPfHZkRYXUYR1LJM).

Verifica locale del 17 dicembre 2026 con fixture sintetiche: 198 test frontend superati, inclusi confini delle finestre, cambio d’ora, provenienza e coerenza con il PDF. Chrome ha mostrato i punti distinti nei cinque periodi predefiniti e nella vista ingrandita. Verificati anche la pagina Informazioni e il download PDF.

## Correzione Auto e riepilogo hero — 23 ottobre 2026

Riprodotto HTTP 400 `invalid_query` usando in `until` il `captured_at` PostgreSQL `2026-10-22T19:43:00+00:00`. Il validatore richiede UTC canonico con millisecondi e Z. Il feed normalizza la richiesta, arrotonda verso l’alto eventuali microsecondi e mantiene il limite della lettura storica nei polling invariati. Nessun endpoint remoto modificato. Test Node per offset, microsecondi, paginazione e polling; test Deno del feed contro `parseReadQuery` reale.

La hero mostra umidità e pressione compatte accanto alla temperatura, dallo stesso campione, mantenendo null, unità e qualità. Layout con reflow; nessuna dipendenza aggiunta.

Verifiche: `npm run check` superato (27 Node, 42 Deno, 21 Python); 14 scenari browser sintetici di regressione superati. Prova frontend locale → API pubblica reale: quattro grafici, dieci campioni, richieste HTTP 200, polling invariato, nessun errore JavaScript o overflow a 1440/390/320 px. [Evidenze](auto-verification/results.json). I campioni del database sono sintetici, non una prova della stazione. Modifiche frontend locali, senza commit/push/deploy.


## Previsioni statistiche locali — 23 ottobre 2026

`ForecastSection` usa un feed indipendente (`forecast-feed.ts`, `use-forecast.ts`) e il worker `forecast.worker.ts`; il motore puro è `forecast.ts`. Il feed fisico 30g e la simulazione sintetica restano separati. Interfaccia italiana: tre orizzonti, tre grandezze, istante previsto e dettagli su metodo, MAE, riferimento, numero dei casi, origine e scadenza. La simulazione usa `captured_at`, presenta un avviso esplicito e orizzonti +3/+6/+24 ore, coerenti con la cadenza sintetica. Null/sospetti e campioni vecchi producono motivi specifici senza numeri sostitutivi. Errori di lettura/calcolo ritirano le stime; misure e grafici continuano a funzionare. La giornata indica +24 ore e non massime/minime; nessuna condizione sole/pioggia generata. [Specifica del modello e limiti](backend.md#modello-previsionale-locale-v2--24-ottobre-2026).

La cronologia completa raggruppa le righe per giorno civile `Europe/Rome`: una pagina per ciascuna data disponibile, con titolo del giorno e conteggio dei campioni. Un timestamp senza `captured_at` usa il giorno di `received_at`, mantenendo quest’ultimo esplicitamente indicato come ricezione.

`npm run check` include ora anche `tests/forecast.test.mjs`; verifica modelli, mancati confronti, selezione/verifica, ricezioni tardive, scadenza, cadenza, DST, cache, recupero e stop. `tests/forecast-browser.mjs` usa fixture locali simulate e il worker reale per valori/metodi, paginazione, reflow, filtri indipendenti, errore rete, null/sospetti, scadenza e sintetici esclusi. Prove in [forecast-verification/results.json](forecast-verification/results.json). Gli screenshot con stime numeriche sono marcati come simulazioni di collaudo.

Prova frontend locale → API pubblica reale (storica): lettura `measured_at` vuota, nove risultati indisponibili con ragione esplicita, quattro grafici delle osservazioni ancora presenti, nessun errore JavaScript. [Evidenza reale](forecast-verification/live-results.json). Dal 30 ottobre il feed locale usa `captured_at`; questa evidenza precede la modifica ed è una verifica dello stato indisponibile, non una previsione meteorologica riuscita.


**Esito finale del 23 ottobre:** `npm run check` superato: build, lint, 41 test Node (27 frontend + 14 modello/feed), 42 Deno e 21 Python. Sette scenari browser previsionali e 14 scenari di regressione frontend superati. API fisica reale vuota e nove stime indisponibili verificati separatamente. Nessuna validazione meteorologica o pubblicazione attestata.

**Revisione Cronologia del 23 ottobre:** `npm run build`, `npm run lint`, `npm run frontend:test` (41 test) e `git diff --check` superati. La preview browser locale non si è avviata: il sandbox ha negato il bind Vite su 127.0.0.1:4173 (`EPERM`); quindi questa revisione non ha verifica visiva interattiva. Nessuna pubblicazione.


## Pagine e indicizzazione — aggiornamento 26 ottobre 2026

La dashboard è disponibile alla radice e resta compatibile su `/home`; il router mostra la stessa home in entrambi i percorsi. `/info` contiene introduzione al progetto scolastico, descrizione documentata della stazione, semantica/provenienza dei dati e team. Il canonical della home indica la radice.

La build produce documenti statici per home, `/info`, `/privacy` e `/gioca` con title, description e canonical specifici. La homepage contiene `WebSite` JSON-LD con nome preferito `MeteOlivelli`, Open Graph e favicon PNG 96×96. Le varianti coordinate scura/chiara del sole seguono il tema iniziale e quello scelto manualmente; il segno nella testata usa un solo asset da 80 px per tema e angoli quadrati. Le favicon hanno tela quadrata senza arrotondamenti CSS e seguono il tema attivo; il parametro di versione evita di riusare l’URL memorizzato. `public/robots.txt` consente la scansione e indica `https://meteolivelli.vercel.app/sitemap.xml`; la sitemap elenca la radice e le tre pagine informative. I metadati SEO e il logo premium sono stati pubblicati nel checkpoint precedente; questa revisione ottimizza le risorse responsive. Verifica di Google Search Console e ricrawl restano da fare dopo il rilascio corrente. Google decide autonomamente nome, titolo, snippet e favicon mostrati.

La pagina Informazioni (`src/pages/InfoPage.tsx`) presenta progetto, stazione e percorso dei dati, guida alla lettura di periodi e medie, provenienza, previsioni e team. L’indice conduce alle cinque sezioni. Il polling a 15 secondi descrive la lettura del sito, non la cadenza della stazione; la pagina distingue i diversi orari e spiega quando la freschezza non è determinabile. Il diagramma diventa una griglia mobile 2×2. Il test frontend verifica che ogni ancora dell’indice abbia una destinazione reale.

La sezione sul progetto include un invito a consultare la presentazione su Google Slides, con collegamento diretto e testo disponibile nelle cinque lingue dell’interfaccia.

Nella sezione team il contatto meteolivelli@liceoolivelli.pv.it apre in una nuova scheda la composizione di Gmail con il destinatario già compilato; Gmail può richiedere l’accesso all’account.

**Revisione responsive, nomenclatura, provenienza e baseline — 26 ottobre 2026:** la sezione Previsioni meteo ha spazio interno e schede con bordi più leggibili su mobile. Tra 761 e 1000 px le griglie metriche, grafici e previsioni usano due colonne, con la terza scheda previsionale estesa sull’intera riga; la hero si impila. La nomenclatura pubblica ora usa “Previsioni meteo” e “Previsione non disponibile”. Una query aggregata in sola lettura ha trovato 251 righe `synthetic` e zero con `measured_at`; la Home dichiara indisponibili le previsioni reali e chiude per default la simulazione in un riquadro distinto. Nel modello v3 la persistenza è soltanto il riferimento: quando è il metodo selezionato, l’uscita viene ritirata invece di ripetere la misura a ogni orizzonte. Test locali coprono questo caso e orizzonti variabili; accuratezza meteorologica reale e QA su telefono/tablet restano da verificare.

Il logo del liceo nella testata di Home, Informazioni, Privacy e Gioca apre in una nuova scheda la homepage ufficiale `https://www.liceoolivelli.pv.it/`. Un componente condiviso centralizza URL, `noopener noreferrer` e l’annuncio accessibile della nuova scheda. Il footer condiviso raccoglie navigazione, autori, scuola, note sul polling e licenza; il testo MIT pubblicato in `/LICENSE` viene mantenuto uguale a `LICENSE` nella root del repository.

## Quiz “Gioca con il meteo”

La route `/gioca` contiene 20 curiosità fornite dall’utente e ne estrae 10 diverse a ogni partita con Fisher–Yates. Le tre risposte vengono mescolate per ciascuna domanda e la chiave corretta segue il testo della risposta. Quando si sceglie un’opzione, un ripple circolare scalato parte dal punto di contatto e colora soltanto il pulsante selezionato; la forma usa trasformazioni per mantenere compatibilità con i browser touch. Verde e rosso hanno contrasto rinforzato nei temi scuro e chiaro, con un segno ✓/× oltre al testo. Il feedback indica se la risposta è giusta e spiega il fatto meteorologico, includendo la risposta esatta se la scelta è errata. Con `prefers-reduced-motion` il ripple si ferma e resta il colore di esito ben visibile. L’ingresso è limitato a domanda, risposte e feedback; la barra di avanzamento usa una transizione lineare di 500 ms. Al termine il quiz mostra il punteggio corrette/10. È autonomo e non legge né modifica dati meteorologici. Navigazione, metadati statici e sitemap includono la route.

Verifiche locali: `npm run build`, `npm run lint`, 41 test frontend e `git diff --check` superati; controllati i due HTML compilati, i canonical/title/description, robots e sitemap. La preview browser non è stata possibile: il container ha negato l'apertura del server locale (`EPERM`). Nessuna pubblicazione o invio alla Search Console eseguiti.

## Esportazione PDF

La sezione Archivio offre “Scarica PDF dei grafici” per il periodo selezionato. Al clic il browser rilegge lo storico aggiornato; Auto legge prima l’ultimo campione e ancora i dati al suo `measured_at`. Il documento usa `prepareChart`, come la UI: tre grafici vettoriali con unità e finestre coerenti, medie 09:00–18:00 per 7/14/30 giorni e interruzioni sui dati null/sospetti. Per i grafici aggregati dichiara sia il numero delle medie disegnate sia i campioni validi da cui derivano. Il PDF annota istante di generazione, periodo e regole di lettura.

La sezione Cronologia offre “Scarica PDF della cronologia completa”. Al clic ripete `readAllHistory`, completa tutte le pagine `period=all` e rifiuta errori o cursori incoerenti prima di creare il file. La tabella A4 orizzontale contiene una riga per campione, intestazione ripetuta, acquisizione sul PC, misura fisica, ricezione server e temperatura/umidità/pressione. Null, probabili errori e campioni `SINTETICO` sono indicati; i campioni senza acquisizione usano la ricezione solo per l’ordinamento e non la presentano come ora di misura. La generazione avviene nel browser sul contenuto appena letto; nessun file è salvato sul server.

`pdfmake` e i font sono caricati dinamicamente solo all’avvio dell’esportazione. `src/pdf-download.ts` verifica il MIME PDF, nomina il file con la data locale Europe/Rome e revoca l’URL temporaneo. Un errore di lettura o generazione mostra lo stato e non avvia un download parziale.

Verifiche: `npm run check` superato con 72 test frontend, 44 Deno e 23 Python, oltre build/lint; generati e riaperti con PDFKit PDF effettivi per grafici e cronologia. Archivio vuoto e grafici senza valori validi producono file PDF validi senza righe o punti inventati. Il test errore pagina 2 verifica che non venga generato un PDF parziale; il test positivo compone soltanto dopo aver raccolto tutte le pagine. Prova multipagina con 300 righe sintetiche: 11 pagine, intestazione presente su tutte, ultima acquisizione e ultimo valore leggibili. Prova di carico in Node con 5.000 righe sintetiche: PDF da 1,6 MB in 1,7 secondi, 173 pagine, intestazioni ripetute e ultima riga completa secondo PDFKit; questi tempi non rappresentano una garanzia sui dispositivi browser. Test integrato del 23 ottobre: `readAllHistory` → PDF con il GET pubblico, 11 righe su una pagina, MIME `application/pdf`, PDFKit conferma intestazione e legenda temporale. Anche il percorso Auto è stato provato sul GET pubblico: 11 righe → PDF vettoriale di tre pagine, con titolo Auto, generazione e tutte le tre grandezze leggibili. GET pubblico `period=all`: base `captured_at`, nessun cursore successivo; i record sono sintetici e restano dichiarati tali. Le prove non costituiscono un collaudo della stazione.

Distribuzione: la route pubblica `/home` serve il bundle con entrambi i pulsanti PDF. Al checkpoint 20 il JavaScript scaricato da Vercel (`index-BbrWPwr6.js`, 316.446 byte) è identico byte per byte a `dist/assets/index-BbrWPwr6.js` prodotto dalla build finale. Non è disponibile un browser automatizzato in questo ambiente per provare il clic fisico sulla pagina pubblica; composizione, firma PDF, contenuti e download via link sono verificati con test e PDFKit.


## Audit locale del 23 ottobre — limiti verificati a `6e5f197`

[Verbale e prove riproducibili](project-review/README.md). `npm run check` passa (72 frontend, 44 Deno, 23 Python), ma non copre i difetti COR-009–COR-012: il cursore può troncare i microsecondi della ricezione dei record storici; i PDF dei grafici non etichettano i sintetici; la tabella Cronologia non segue i nuovi campioni; il bordo destro della tabella PDF eccede la pagina. I download sono stati esercitati anche tramite clic in Chrome locale con risposte sintetiche intercettate; nessun errore JavaScript, Home e quiz senza overflow a 320/390/1280 px. Queste nuove prove locali integrano i verbali precedenti senza attestare il click sul sito pubblico o la pipeline della stazione. Le prove di firma, testo e numero di pagine non garantiscono da sole correttezza del layout, provenienza o completezza dell’API.


## Correzioni successive all’audit — 23 ottobre 2026

COR-009, COR-011 e COR-012 sono stati corretti localmente il 23 ottobre. COR-010 è stato corretto nel commit `775c248` del 26 ottobre; GA4 ha un `page_view` esplicito e i tre tracker sono attivi per default. La precedente esclusione dei sintetici è superata dalla richiesta del 26 ottobre. Il deploy Production è `READY`; dati live non verificati e nessuna funzione Edge o schema backend modificati.


## Motion — verifica locale del 23 ottobre 2026

Integrata la dipendenza npm `motion`, usando l’importazione ridotta `motion/mini` secondo la [documentazione ufficiale](https://motion.dev/docs/quick-start). `src/motion.ts` conserva il coordinamento di observer, focus, preferenza ridotta e cleanup, delegando l’animazione a Motion. `AnimatedHeading` anima le parole dei titoli senza duplicare il testo accessibile; `usePageMotion` gestisce header, sezioni editoriali e riscontro dei controlli. `Reveal` evita animazioni concorrenti su contenitore e figli. La paginazione passa da keyframe CSS/timer al completamento delle animazioni Motion.

I grafici conservano le serie e le interruzioni originali. Selezione con puntatore/tocco, frecce, Home/End ed Escape; punto evidenziato e didascalia testuale con valore/etichetta esistenti. Nessun conteggio numerico da zero. Hover solo mouse, pressione sui controlli abilitati, movimento ridotto dinamico; le risposte quiz mantengono la propria animazione dedicata. Specifiche correnti in [design.md](../design.md#motion-e-interazioni--23-ottobre-2026).

Verifiche: build e lint superati, 74 test frontend superati; cinque scenari browser dedicati con Chrome headless e fixture esplicitamente sintetiche, senza accessi API remoti. Coperti ingressi e disegno, preferenza ridotta dinamica, esplorazione dei grafici, hover, completamento/inversione della paginazione e interruzione con movimento ridotto. Reflow verificato a 320/390/1280 px sulle route Home/Informazioni/Privacy/Gioca in tema chiaro e scuro; nessun errore JavaScript non gestito. Risultati e schermate in [motion-verification](motion-verification/results.json). Le prove non attestano misurazioni reali, telefono fisico o conformità WCAG complessiva. Build segnala ancora chunk PDF oltre 500 kB.

Ripetibilità, con Vite locale già avviato:

```sh
node tests/motion-browser.mjs /percorso/playwright/index.mjs /percorso/chrome http://127.0.0.1:5179
```

Nessun commit, push, deploy o modifica dei servizi remoti eseguiti per questa revisione.


## Performance mobile e stato Analytics — 26 ottobre 2026

PageSpeed Insights mobile (Lighthouse 13.5, report delle 12:00) mostra 86/100; FCP 1,4 s, LCP 4,1 s, TBT 0 ms, CLS 0. È un test di laboratorio, non dati di campo; Search Console riporta che il CrUX non ha campioni sufficienti negli ultimi 90 giorni. Il candidato LCP nel precedente dettaglio Lighthouse è il testo del banner consenso, renderizzato lato client; PSI stima circa 310 ms risparmiabili sul CSS render-blocking e 68,5 KiB sulle immagini.

Correzioni locali: introdotte versioni del logo scolastico a 220 e 420 px, scelte con `srcSet`/`sizes`, dimensioni intrinseche per evitare spazio non riservato e caricamento lazy del solo logo nel footer. Il logo in testata usa sorgenti responsive; le icone del marchio sono ridotte da 128 a 80 px e viene richiesto un solo asset per tema. Le pagine Info, Privacy e Quiz vengono caricate con chunk separati quando si visita la route; la home non importa più quei moduli inizialmente. La nuova analisi dopo il deploy `eeb677f` misura 85/100, LCP 4,1 s, FCP 1,4 s, TBT 40 ms e CLS 0. Il risparmio immagini stimato è sceso da 68,5 a 40 KiB, il CSS render-blocking da 310 a 150 ms e il JS inutilizzato da 52 a 44 KiB; LCP resta invariato. Il punteggio può variare tra esecuzioni; [report post-rilascio](https://pagespeed.web.dev/analysis/https-meteolivelli-vercel-app/n90zf19urh?form_factor=mobile).

Analytics: la schermata Admin GA4 indicava il corretto dominio e ID stream ma nessun dato ricevuto nelle ultime 48 ore. Tag Assistant, connesso alla Home pubblica in Chrome, ora legge `analytics_storage=Concesso` e gli stati pubblicitari negati; nella sessione non risultano hit `page_view`. Il formato dei comandi dataLayer è stato corretto e pubblicato in `6059b1d` (Production `READY`). La raccolta in Tempo reale non è ancora confermata; la diagnosi non ha cambiato impostazioni della proprietà o protezioni del browser.

## Remediation audit 27 ottobre 2026 — comportamento UI e qualità

- **Solo dati storici (AUD-12):** senza letture recenti della stazione ma con importazioni `historical` in cronologia, lo stato diventa “Solo dati storici disponibili” con nota dedicata nell'eroe e “Nessuna lettura recente” nelle schede, invece di un archivio apparentemente vuoto. Logica pura `stationStatusText` in `weather.ts`, testata.
- **Riletture della cronologia (AUD-04):** cambio dell'ultima lettura e “Aggiorna cronologia” rileggono sempre; i soli stimoli ritorno-pagina/rete sono limitati a una rilettura integrale al minuto (`shouldAutoRefreshHistory`, `HISTORY_AUTO_REFRESH_MIN_MS`). Test di regressione dedicati.
- **TypeScript strict (AUD-05):** attivo su `tsconfig.app.json` e `tsconfig.node.json`; il codice esistente era già compatibile, la build intercetta ora futuri errori di tipizzazione.
- **HistoryTable (AUD-13):** raggruppamento per giorno memoizzato con `useMemo`; nessun cambiamento visibile, meno ricalcoli durante le transizioni di paginazione.
- **Distribuzione (AUD-16):** `googlead8bb9c28d0d4e51.html` è ora servito da `public/` (prima non entrava in `dist/`); il build genera `dist/404.html` con `noindex` e titolo dedicato, e la SPA rende la pagina “Pagina non trovata” brandizzata. Route esistenti invariate; effetto sul dominio da verificare al prossimo deploy.
- **PDF (AUD-14):** valutati senza modifiche: pdfmake e font (~1,8 MB) sono caricati solo al primo export, fuori dal bundle iniziale; ridurli degraderebbe i documenti. Nota in `src/pdf-runtime.ts`.

## Audit del 27 ottobre 2026 — precisione delle serie

Le letture paginate dei grafici ordinano acquisizione e misura fisica mantenendo
le sei cifre frazionarie del server; gli UUID risolvono soltanto gli istanti uguali.
`tests/weather-order.test.mjs` riproduce l’inversione precedente e confronta anche
le forme UTC equivalenti. Il comando `npm run frontend:test` include tutti i file
`tests/*.test.mjs`; i runner `*-browser.mjs` restano separati e opzionali.

Le serie vengono inoltre riconciliate ogni cinque minuti mentre la pagina è
visibile, per recepire modifiche e cancellazioni precedenti all’ultima lettura.
Il polling di 15 secondi resta leggero prima della soglia. La cronologia completa
si aggiorna anche quando cambia il contenuto dell’ultimo UUID; per altre modifiche
retroattive rimane disponibile il comando “Aggiorna cronologia”.

L’area amministrativa mostra le date nel fuso del browser con secondi e
millisecondi. Cambiare un valore senza cambiare la data mantiene l’istante UTC
originale, anche nell’ora ripetuta in autunno. Ore locali inesistenti in primavera
vengono rifiutate. Il formato inviato resta quello UTC al millisecondo di v1.

Un salvataggio amministrativo confermato azzera il modulo anche se la successiva
lettura fallisce. Il messaggio distingue successo della scrittura ed elenco non
aggiornato; “Aggiorna elenco” permette di recuperare senza ripetere la scrittura.
Durante la richiesta campi, uscita e annullamento sono disabilitati. Il runner
`tests/admin-browser.mjs` esercita questi casi con API interamente intercettata.

Il quiz trasferisce il focus alla domanda dopo l’avvio e ogni avanzamento, alla
spiegazione dopo la risposta e al risultato finale. Il riepilogo comprende il
punteggio accessibile; il percorso di dieci domande e replay è collaudato da tastiera.

L’ispezione mouse/touch dei grafici usa la trasformazione SVG reale: anche quando
il rapporto del contenitore produce margini laterali, seleziona il campione
corrispondente al punto indicato. Restano disponibili frecce, Home, End ed Escape.

La preferenza statistica viene sincronizzata fra le schede già aperte con
l’evento storage: l’opt-out blocca subito i filtri degli script caricati e aggiorna
i controlli. La revoca elimina cookie Google sia dell’host sia con dominio
esplicito. Rimuovere la preferenza ripristina il default attivo deciso dall’utente.
I test `analytics-consent.test.mjs` e `analytics-browser.mjs` coprono sincronizzazione,
cleanup e cookie senza contattare Google o Vercel.

`PageErrorBoundary` intercetta gli errori della pagina, inclusi moduli lazy non
raggiungibili, e permette di ricaricare realmente il documento per recuperare
asset/rete. Evita lo schermo bianco e mantiene operative le preferenze statistiche.
Il runner `page-errors-browser.mjs` blocca Info e Quiz e verifica errore/recupero,
focus, temi e reflow senza richieste a servizi esterni.

### Prove finali dell’audit — 27 ottobre 2026

`npm run check`: 107 test frontend, 54 backend Deno e 28 uploader Python, build e
lint superati. I dieci runner browser coprono 57 scenari (inclusi 52 layout
responsive), con fixture locali e nessuna scrittura remota. I runner previsionali
e cronologia sono aggiornati alle decisioni attuali: non pretendono più la
persistenza come previsione, la simulazione rimossa o riletture senza throttle.
Directory delle evidenze opzionale al quinto argomento nei quattro runner che
scrivono screenshot/JSON. [Esiti, target e limiti](release-audit-20261027.md).

Il link scolastico del footer include il testo “Visita il sito ufficiale” nel nome
accessibile e annuncia la nuova scheda; la freccia è decorativa. Il runner
`school-link-browser.mjs` verifica quattro pagine e può eseguire la regola axe
`label-content-name-mismatch` con uno strumento esterno al progetto.

L’ottimizzazione dei font riduce il file inizialmente scaricato del 79,5%:
72.260 byte anziché 352.240. Il preload punta al subset della UI italiana, che
include anche simboli di temi e quiz; gli altri alfabeti usano l’originale con
`unicode-range` disgiunti. Il runner `font-browser.mjs` controlla richieste,
ingombri dei glifi identici all’originale e disponibilità degli alfabeti ulteriori.

Verifica pubblica sul commit `e625950`: Vercel success, bundle e font identici a
dist, pagine/404/noindex e reflow corretti, nessun errore JavaScript rilevato.
Lighthouse mobile post-font: 80 e 98/100, altre categorie 100, CLS 0; LCP simulato
variabile 5,19 e 2,03 s. I quattro report prima/dopo sono riassunti nel verbale:
COR-015 resta aperto, mentre il risparmio di 279.980 byte sul font è verificato.
# Aggiornamento grafici (27 ottobre 2026)

I grafici espongono statistiche e variazione dei punti disponibili, con media ponderata nel caso di aggregazioni. Il filtro personalizzato copre al massimo gli ultimi 30 giorni, usa gli orari locali immessi dall'utente e restituisce sempre campioni originali. L'esportazione del filtro selezionato resta esclusivamente PDF. La nuova logica è verificata con test unitari; la prova visuale su dispositivi reali resta separata.

# Sintesi delle osservazioni (27 ottobre 2026)

La dashboard descrive l'andamento delle tre grandezze esclusivamente confrontando campioni fisici validi con acquisizione datata. Non presenta dati sintetici come osservazioni né interpreta la descrizione come previsione; se i confronti non sono disponibili mostra uno stato esplicito. Il calcolo ha test per misure mancanti, sospette e provenienza non ammessa.

## Curiosità del giorno — 27 ottobre 2026

La pagina iniziale mostra una curiosità educativa tratta dalle domande già verificate del quiz. La selezione è deterministica per giorno civile `Europe/Rome`, uguale per i visitatori e aggiornata mentre la scheda rimane aperta; non dipende dalle misure della stazione. La risposta è spiegata e collegata alla pagina Gioca. Le prove coprono rotazione, stabilità e validità delle risposte.

## Età dell'ultima lettura — 27 ottobre 2026

La pagina mostra il tempo trascorso dall'orario della misura fisica attestata, oppure, quando assente, dall'acquisizione PC o dalla ricezione server con etichette distinte. Il calcolo usa l'ora restituita dal backend e non l'orologio del visitatore; date future/non coerenti non producono un'età fittizia. L'indicazione non equivale a certificare la freschezza della misura in assenza di una cadenza verificata.

## Spiegazioni delle grandezze — 27 ottobre 2026

Le tre schede principali espongono una spiegazione apribile da tastiera tramite `details/summary`, con definizione accessibile di temperatura dell'aria, umidità relativa e pressione atmosferica. Non inferiscono fenomeni meteo non misurati e non richiedono nuove API.

## Riepiloghi giornalieri e mensili — 27 ottobre 2026

La dashboard calcola minimo, massimo, media e numero dei campioni validi per la giornata più recente con misure; espone il primo e l'ultimo orario osservati senza promettere copertura continua. Nel mese corrente identifica le giornate mediamente più calda e più fredda fra quelle effettivamente disponibili. Il giorno civile è Europe/Rome; è usato `measured_at` quando attestato, altrimenti `captured_at`, e vengono esclusi dati sintetici, date future, null e valori sospetti. Lo storico completo resta la fonte, senza nuove scritture server.

## Area amministrativa e storico manuale — 28 ottobre 2026

La route `/data` mantiene l'autenticazione server-side e ora segue la gerarchia visuale MeteOlivelli: testata col marchio e tema, hero sobrio, schede piatte, form reflow e archivio con provenienza esplicita. Le righe inserite manualmente conservano `_entry_method: "manual"` nel payload della stessa misura; la lettura pubblica le include come misure reali, con etichetta di inserimento manuale. Dashboard, grafici, statistiche, record e previsioni le includono usando `measured_at`; `captured_at` resta nullo quando manca una reale acquisizione PC. I sintetici restano esclusi. La pagina aperta aggiorna la cronologia completa ogni cinque minuti mentre è visibile; il comando manuale resta disponibile.

La lista amministrativa identifica inoltre le righe come stazione, storico, inserimento manuale o sintetico. L'area resta non indicizzata e non compare nei menu. La risposta dell'RPC continua a esporre solo `entry_method`, senza il payload privato.


La sintesi delle ultime misure confronta valori fisici validi con quelli dello stesso minuto del giorno civile precedente in Europe/Rome, usando lo storico completo indipendentemente dal filtro dei grafici. Se il confronto non è disponibile, lo dichiara. Il footer attribuisce a Pietro Giudici e Nicholas Borin la realizzazione del sito.

## Caricamento delle pagine — 9 novembre 2026

Il router carica la Home su richiesta, come già avveniva per le altre pagine; gli stili comuni restano disponibili nell’ingresso condiviso. Le route informative non richiedono il modulo della dashboard. Il controllo budget misura gli asset referenziati direttamente nell’HTML: non include i moduli caricati in seguito, incluso quello necessario per visualizzare la Home. Le prestazioni effettive dipendono anche da rete, cache e dispositivo.

## Scena atmosferica della home — 2 novembre 2026

`src/sky/` separa posizione, calcoli SunCalc, lettura/caching e classificazione WMO dal rendering. La scena è caricata in un chunk separato e usa un ciclo al minuto mentre la pagina è visibile; al ritorno in primo piano riallinea subito l’ora. Il refresh delle condizioni è indipendente dai feed della stazione; una risposta arrivata a pagina nascosta viene recuperata dalla cache al ritorno. Un test controlla il timer, la ripresa e la pulizia degli eventi di visibilità. Sole e Luna si muovono tramite trasformazioni CSS; una prova browser delle anteprime alba, mezzogiorno, tramonto e notte ha confermato le coordinate dei centri. Sono proiettati su una scena stilizzata; la Luna è nascosta sotto l'orizzonte e le stelle sono attenuate dalle nubi. Il fallback non afferma che il cielo sia sereno. Una prova browser locale ha mostrato la home su viewport stretta e lo scenario simulato tramonto/pioggia, con misure della stazione disponibili; la risposta corrente Open-Meteo non era disponibile in quella prova. Non è un collaudo su dispositivo fisico né una verifica completa del contrasto o delle prestazioni.

Aggiornamento: alba e tramonto di oggi per Pavia sono mostrati nella sezione previsioni dalla stessa risposta Open-Meteo usata dalla scena. I due orari diventano anche gli estremi del percorso orizzontale del Sole; SunCalc continua a determinare altezza del Sole e posizione della Luna. In assenza degli eventi Open-Meteo, la scena mantiene il fallback SunCalc e la previsione non presenta orari inventati.

### Completamento dati orari della scena

La richiesta del cielo acquisisce anche codice WMO e probabilità di precipitazione orari, oltre ad alba/tramonto giornalieri per eventuale confronto diagnostico con SunCalc. L'indicatore usa soltanto la prima ora interamente futura disponibile entro due ore, specificandone l'ora finale e l'origine modellistica: la probabilità non modifica né sostituisce la condizione corrente. I dati orari non disponibili o non validi non producono una probabilità inventata. Il codice WMO 97 è classificato come temporale. In assenza della quantità di precipitazione un temporale non aggiunge pioggia solo per effetto dell'etichetta. I livelli pioggia/neve sono predisposti per entrare e uscire gradualmente: ciascuno mantiene fino a 28 particelle, con animazioni inattive in pausa. In anteprima sono stati verificati i passaggi pioggia → neve → sereno e il numero di particelle in esecuzione. In una copia locale con le transizioni temporaneamente abilitate per l’anteprima, al passaggio pioggia → sereno il browser ha mostrato opacità intermedia e poi zero, con le 28 particelle conservate e in pausa; la normale anteprima disattiva le transizioni.

La validazione della risposta corrente rifiuta un timestamp senza codice riconosciuto né nuvolosità e conserva, entro il limite previsto, l'ultimo stato valido. Il contrasto del testo secondario e degli avvisi di qualità sulla velatura del cielo è controllato con un calcolo WCAG sui casi limite bianco/nero, in entrambi i temi. I colori degli avvisi sono stati adeguati a quei casi; la prova riguarda tali colori e quella composizione, non certifica l'intero sito. Un test separato copre visibilità lunare sotto l'orizzonte e attenuazione con luce e nubi.

Verifica aggiuntiva locale: a 320, 390, 768, 1280 e 2560 px la larghezza del documento coincide con quella del viewport, senza overflow orizzontale; scena fissa presente anche durante lo scorrimento. Controllata visivamente la home al tramonto in tema scuro. `npm run check` supera build, lint, budget (107,6 KiB JS e 9,8 KiB CSS gzip), 181 test frontend, 55 Deno e 28 Python. Non sono misure di fluidità su dispositivi reali.

### Riscontro Open-Meteo e pannelli giorno/notte

Il 2 novembre 2026 alle 14:29 circa Europe/Rome la richiesta completa Open-Meteo ha restituito HTTP 200; il parser ha letto condizioni correnti e 27 punti orari utili. Nel browser la home mostrava l'indicatore modellistico «Sereno» con dato delle 14:15 e la probabilità per l'ora fino alle 16:00, separati dai dati della stazione. Per quel giorno il provider indicava alba 07:03:20 e tramonto 17:09:57; SunCalc calcolava rispettivamente 07:03:24 e 17:09:54 (Europe/Rome). Questo confronto riguarda un solo giorno e non certifica le previsioni o la precisione del modello.

I pannelli cambiano tonalità e opacità durante la notte astronomica rappresentata, senza modificare la scelta chiara/scura del visitatore. La variazione è graduale e viene disattivata con movimento ridotto. In browser sono state verificate entrambe le scelte del tema nell'anteprima notturna; il tema chiaro resta intenzionalmente chiaro per rispettare la preferenza esplicita.

La freschezza del cielo considera sia l'orario del dato modellistico sia il recupero nel browser: oltre 45 minuti di età del dato, o dopo 15 minuti dal recupero, viene mostrata la dicitura «ultimo dato disponibile». Il fallback scade al più tardi sei ore dopo l'orario del dato e sei ore dopo il recupero; una risposta con un orario precedente non sostituisce quella più recente. Un orario del provider oltre cinque minuti nel futuro viene rifiutato. Le soglie sono scelte del frontend, non indicazioni di accuratezza meteorologica.

La quantità e l'opacità delle gocce o dei fiocchi variano con la precipitazione disponibile, entro un massimo di 28 particelle per livello. Quando manca la quantità ma il codice WMO indica esplicitamente pioggia o neve, viene usata una rappresentazione qualitativa, senza esporre un'intensità numerica; un temporale con quantità assente non implica pioggia.

Quando manca `cloud_cover`, la scena ricava soltanto una densità grafica qualitativa dal codice WMO, ad esempio nuvole per «coperto» o «temporale»; la copertura resta assente nei dati e non viene esposta come percentuale. Se la copertura è disponibile, il renderer usa quel valore. L'anteprima `overcast-no-cloud` permette di provare il caso senza connessione ai dati reali.

La scena conserva separatamente `rain`, `showers` e `snowfall` dal modello. Quando disponibili, questi campi controllano i livelli di pioggia e neve anche contemporaneamente; la neve in centimetri è normalizzata graficamente con l'equivalenza approssimativa indicata dal provider (7 cm di neve ≈ 10 mm d'acqua). Se durante un temporale è noto soltanto il totale, non lo si attribuisce arbitrariamente a pioggia o neve. I vecchi dati in cache senza i nuovi campi restano utilizzabili con questo fallback prudente. L'anteprima `thunder-snow` simula un temporale con sola neve; in browser sono stati confrontati questo scenario e il temporale con pioggia.

Il disco solare usa una palette continua in `src/sky/palette.ts`: i toni del centro e del bordo diventano più caldi avvicinandosi all'orizzonte, in funzione dell'altezza calcolata, senza stimare grandezze meteorologiche. Le proprietà cromatiche sono interpolate in CSS e seguono la preferenza di movimento ridotto. Nell'anteprima browser locale sono stati confrontati mezzogiorno e tramonto; test unitari verificano estremi e valori intermedi.

La scena lazy è isolata da un error boundary dedicato: se il suo modulo o il rendering fallisce, la home conserva misure e grafici e mostra un messaggio sul solo cielo. In sviluppo `?sky-fail=1` simula il fallimento del caricamento; nel browser locale sono rimasti visibili le misure e il grafico ingrandito si è aperto. Il parametro di simulazione è escluso dalla build di produzione. Questo caso è distinto dal normale errore della rete meteo, gestito dal fallback astronomico.

Gli eventi solari vengono selezionati usando il giorno civile `Europe/Rome`: il calcolo ricava il giorno della stazione e usa un mezzogiorno UTC di quel giorno come ancoraggio al transito di Pavia. Le posizioni di Sole e Luna restano calcolate sull'istante reale. I test controllano mezzanotte locale, entrambi i cambi d'ora e 730 istanti serali del 2026; la prova non è una certificazione astronomica generale per altre località.

### Verifica della preferenza di movimento ridotto

Il 2 novembre 2026 nella copia di sviluppo è stato emulato `prefers-reduced-motion: reduce` tramite Chrome DevTools. Nello scenario di pioggia simulata il browser ha restituito `animation-name: none` per nuvole e gocce e durata della transizione del Sole pari a `0s`; i 22 elementi grafici della pioggia rimanevano presenti ma statici. L'indicatore testuale era disponibile e il livello decorativo manteneva `aria-hidden="true"`. La prova riguarda l'emulazione sul browser locale, non un collaudo su dispositivo fisico.

Prova locale indicativa: in browser integrato, con build di sviluppo e pioggia selezionata dopo il caricamento, un contatore temporaneo `requestAnimationFrame` ha registrato 717 intervalli in circa 12 secondi, uno oltre 34 ms (massimo 50 ms). Include il caricamento iniziale, non misura direttamente i fotogrammi effettivamente presentati e non sostituisce prove con interazioni o su dispositivi scolastici e smartphone. La strumentazione è stata rimossa.

Seconda prova locale indicativa, con pioggia simulata già selezionata e apertura del grafico di temperatura durante il campionamento: 684 intervalli `requestAnimationFrame` in circa 12,02 s, quattro superiori a 34 ms, massimo circa 467 ms. La prova include interazione e automazione, non distingue la causa della pausa e non misura i fotogrammi effettivamente presentati; richiede approfondimento e non sostituisce il collaudo su dispositivi meno potenti. La strumentazione temporanea è stata rimossa.

Diagnosi successiva locale: in una singola ripetizione con pioggia simulata e apertura del grafico, `PerformanceObserver` supportava `longtask` e non ha segnalato attività lunga nei 10 secondi di osservazione. Non spiega né esclude la pausa rilevata nella prova precedente; la strumentazione è stata rimossa.

Prova locale Chrome con CPU limitata 4×, pioggia simulata e apertura del grafico: 691 intervalli `requestAnimationFrame` in circa 12,02 s, tre superiori a 34 ms, massimo circa 283 ms. Sono callback, non fotogrammi presentati; l’automazione e il browser influenzano la prova, che non sostituisce un test su smartphone o PC scolastico. Il rallentamento è stato rimosso e la strumentazione temporanea eliminata.

Verifica della build locale di produzione: con `?sky-fail=1` la scena e l’indicatore si caricano, il pannello di anteprima non è presente e i pulsanti dei grafici restano disponibili. La prova non attesta un deployment pubblico.

Verifica locale da tastiera sulla build di produzione: il primo Tab porta al collegamento visibile «Vai al contenuto»; il pulsante di ingrandimento del grafico temperatura è raggiungibile con Tab, Invio apre il dialogo e sposta il focus su «Chiudi», Esc chiude e restituisce il focus al pulsante di apertura. Non è un audit completo di tastiera o screen reader.

Con scena attiva nella build locale, il grafico temperatura è stato raggiunto con Tab; la freccia sinistra ha cambiato il campione riportato nella descrizione associata, mantenendo il focus sul grafico. La prova verifica quel percorso e non sostituisce un test con screen reader.

Il controllo matematico del contrasto è stato esteso ai colori primari e secondari sulle superfici traslucide giorno/notte, nei temi chiaro e scuro, componendole sui casi limite della velatura. Tutte le coppie controllate superano 4,5:1; la verifica non copre ogni componente o stato del sito.

Riscontro della geometria lunare: nell’anteprima notturna del 2 novembre 2026, la frazione SunCalc era circa 0,398 e il raggio del terminatore generato era 4,079 su 20, coerente con la formula della fase calante. La Luna era sotto l’orizzonte e nascosta; la prova riguarda un solo istante e non verifica visivamente tutte le fasi.

Verifica lunare aggiuntiva in copia di sviluppo temporanea: quattro istanti notturni del 2026 con Luna sopra l’orizzonte e frazioni illuminate circa 0,136 e 0,865, crescenti e calanti, hanno generato percorsi SVG differenti con verso corrispondente alla fase. In alcune posizioni testo o card coprono il disco, quindi il controllo visivo non copre tutte le forme. La modifica temporanea all’anteprima è stata rimossa.

Verifica visiva aggiuntiva delle fasi: una copia temporanea ingrandita dello stesso percorso SVG ha mostrato una falce crescente, una gibbosa crescente, una gibbosa calante e una falce calante per quattro istanti scelti. La copia temporanea è stata rimossa; la prova copre quei quattro casi, non l’intero ciclo.

Negli scenari locali simulati pioggia e neve, l’albero di accessibilità del browser espone rispettivamente l’indicatore testuale «Pioggia» o «Neve» con la fonte; la scena decorativa è `aria-hidden` e non contiene elementi focalizzabili. Il controllo dell’albero non sostituisce una prova con screen reader.

Un test con timer controllato verifica l’interruzione della richiesta meteo a otto secondi e un successivo tentativo riuscito; simula un client che rispetta il segnale AbortController, senza richiedere la rete.

L’indicatore del cielo formatta date e orari secondo la lingua scelta, mantenendo `Europe/Rome`. Verificato in browser il passaggio italiano → tedesco: stessa data ISO, resa `02/11` → `02.11.`.

Verifica localizzazione nell’anteprima: le condizioni simulate pioggia e non disponibile e la fonte sono state controllate in italiano, inglese, spagnolo, francese e tedesco dopo il caricamento dei cataloghi. L’etichetta «Simulazione · sviluppo» rimane italiana ed è esclusiva dello sviluppo.

Nel tema chiaro la velatura del cielo e le superfici delle schede sono meno coprenti; il testo secondario è più scuro. Il controllo matematico del contrasto resta limitato ai casi e ai colori descritti sopra. Verificati localmente build, lint, 191 test frontend e anteprima desktop di mezzogiorno sereno; non è una verifica visiva completa di tutte le condizioni o dei dispositivi.

### Rifinitura visiva della Home — 4 novembre 2026

La velatura atmosferica copre l’intera finestra; superfici e bordi si adattano al tema e il grafico nel pannello iniziale rimane trasparente. Build, lint e 191 test frontend superati; anteprima locale osservata a larghezza ridotta. Il controllo visivo desktop completo e su dispositivi fisici resta aperto.

Il cambio tema aggiorna subito le superfici per evitare contrasto insufficiente durante la transizione. `npm run check` completo superato; dopo la correzione, build, lint e 191 test frontend ripetuti. Controllo visivo locale a 1440 e 390 px; dispositivi fisici non verificati.

### Palette condivisa — 4 novembre 2026

Fondi, superfici e bordi delle pagine condividono neutri freddi coordinati al cielo; gli effetti atmosferici restano limitati alla Home anche dopo navigazione interna. Le schede previsionali hanno una superficie dedicata. Build, lint e 191 test frontend superati; controllo locale Home e Informazioni, dispositivi fisici non verificati.

### Controlli dello storico — 4 novembre 2026

L’intervallo personalizzato è inizialmente chiuso e si apre tramite un controllo nativo; la chiusura non cancella la selezione. Periodi e azioni dei grafici sono stati riordinati visivamente.

### Lampeggio segnalato — 4 novembre 2026

Per ridurre le ricomposizioni grafiche è stata rimossa la sfocatura dietro le superfici della Home. Build, lint e 191 test frontend superati; l’utente riferisce che l’anteprima locale è stabile sul proprio Chrome. La causa tecnica non è dimostrata e la versione pubblica non è ancora verificata.

### Condizioni manuali riservate

In `/data` la sezione condizioni consente inserimento e modifica di osservazioni manuali, con storico delle 100 più recenti. I suggerimenti Open-Meteo riportano la data del dato esterno e sono applicati solo premendo il pulsante del singolo campo; restano facoltativi e non vengono salvati da soli. Le categorie e i limiti sono descritti in `docs/backend.md`. La nuova sezione pubblica mostra le osservazioni manuali separatamente dalle misure della stazione. La funzione di lettura dedicata è attiva e il frontend è pubblicato; la visualizzazione reale è stata verificata sulla home pubblica.

### Analisi pubblica delle condizioni manuali

La sezione mostra l’ultima osservazione e una cronologia espandibile con le medie giornaliere di temperatura, umidità e pressione della stessa data civile Europe/Rome. Usa le statistiche giornaliere dei campioni fisici validi, escludendo sintetici, inserimenti manuali e valori sospetti; usa measured_at oppure captured_at se measured_at manca, mai received_at. Le medie sono aritmetiche sui campioni disponibili e non stimano le ore mancanti. Il giorno corrente si aggiorna con la rilettura dello storico quando cambia l’ultima misura; importazioni storiche richiedono eventualmente l’aggiornamento dello storico. Il riepilogo per categoria media le medie giornaliere associate alle osservazioni e conta i contributi; una giornata può comparire più volte. Il trattino indica assenza di dati, non zero. Il confronto è descrittivo e non dimostra causalità. Le osservazioni future non sono pubblicate prima dell’istante dichiarato.

### Fenomeno osservato nella compilazione giornaliera

Nell'ultima osservazione il fenomeno usa la stessa presentazione dei valori di cielo, intensità e vento.

L’intervento aggiunge il fenomeno osservato all’orario inserito in `/data`: nessuna, pioviggine, pioggia, neve, grandine o altro con descrizione. Con “nessuna” l’intensità non compare; l’osservazione conserva l’orario scelto e rimane nello storico. La home mostra l’ultima registrazione e il fenomeno storico accanto alla misura fisica più vicina; non è una previsione. Le osservazioni precedenti restano “non indicato”. La migrazione e le funzioni sono attive; frontend pubblicato e verificato sulla home e su `/data`.


**Predisposizione locale:** lo storico amministrativo delle osservazioni manuali include un comando di rimozione per la singola riga, preceduto da conferma. Richiede backend e migrazione aggiornati; non è ancora pubblicato.

**Correzione locale:** dopo una rimozione amministrativa non riuscita viene riletto l'elenco delle osservazioni; se la riga non esiste più è mostrato un avviso, mentre se la rilettura fallisce l'elenco è nascosto. Non ancora pubblicata.
