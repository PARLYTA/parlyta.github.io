# PARLYTA 2.0 · Modalità Proibita

**Allontanati dalla soluzione.**

Prima beta, isolata dal sito ufficiale: `modes.html` e `modes.html?anteprima`.
Inferno e Blitz sono stati sostituiti; le sfide fra amici restano una fase futura.
Non pubblicare o unire a main prima dei test nei browser e dell'integrazione dei recuperi e del salvataggio globale.

## Regole
- Sei tentativi, sei parole italiane di cinque lettere ammesse dal dizionario, tutte diverse.
- Le lettere esatte devono essere digitate nella stessa posizione in ogni tentativo successivo.
- Le lettere presenti altrove devono essere sempre riutilizzate, rispettando la quantità minima confermata. La metà accentata è un suggerimento: non impone un carattere. Non può coprire un vero giallo.
- La soluzione esatta comporta sconfitta immediata, indipendentemente dal numero di tentativi.
- Sei righe senza la soluzione e con esattamente quattro posizioni corrette nell'ultima riga: vittoria. Meno di quattro: sconfitta.
- Un tentativo non valido, un doppione o una violazione dei vincoli non consuma righe.
- Le parole segrete sono scelte esclusivamente da un sottoinsieme del calendario/dizionario di cui esiste almeno una sequenza legale di sei righe che vince. Non garantisce che una sequenza sbagliata non si incastri. Esclusione dei successivi 430 giorni ufficiali: 5390 candidate il 2 gennaio 2027, verificate tutte.
- La parola della singola partita è salvata nello snapshot. Nessun server.

## Sblocco
- Soglia **30**; vittoria della parola del giorno +1, vittoria del recupero +1, esito perso ma concluso neutro.
- Una parola non conclusa può essere recuperata per 24 ore effettive dalla mezzanotte italiana che chiude il giorno saltato. Se alla scadenza manca ancora un esito, −1 (minimo zero). Il cambio dell'ora legale non riduce né prolunga le 24 ore.
- Sblocco permanente, indipendentemente dalle assenze successive.
- Il calcolo ripercorre lo storico già esistente, non incrementa contatori duplicabili. Una vittoria normale e un recupero dello stesso giorno non si sommano.
- Il recupero ha un contratto dati predisposto: `parlyta-v2:recoveries`, mappa `{giornoSaltato: {k: 0..6, completedAt: timestamp UNIX in millisecondi}}`. La gestione effettiva della partita di recupero, il termine verificato e il backup unificato devono ancora essere implementati nella 2.0 prima della pubblicazione.
- L'anteprima consente il collaudo senza sbloccare la modalità ufficiale; chiavi di prova isolate.

## XP e dati
- Proposta per la beta: 8 XP a vittoria, massimo 16 per giorno di conclusione, zero sconfitta. Nessun XP ufficiale è modificato. La cumulazione nel livello globale e la relativa migrazione saranno integrate e testate a parte.
- Salvataggio separato, validazione per replay, merge idempotente per ID di partita; niente duplicati. Bozza di digitazione immediata in sessionStorage con copia locale differita; l'interfaccia aggiorna solo la riga corrente durante la digitazione.
- Tema, font, forma, effetti, simboli, contrasto e suoni esistenti riutilizzati. Definizioni caricate soltanto al risultato. Nuove battute della mascotte dedicate al paradosso della Proibita, con pesi 80/20 e memoria delle ultime uscite.
- Il beta backup è distinto da quello della 1.0; non modifica serie, medaglie, diario giornaliero.
- La modalità non è ancora raggiungibile dalla home ufficiale. Nessuna modifica al calendario o alle soluzioni quotidiane.

## Collaudo
`node tests/modes-core.cjs`: 19 gruppi di test, tutti 5390 percorsi verificati.
`node tests/proibita-browser.cjs chromium|firefox|webkit`: su CI, gate, recupero, input, reload, layout, esiti e isolamento su 7 viewport per motore.
