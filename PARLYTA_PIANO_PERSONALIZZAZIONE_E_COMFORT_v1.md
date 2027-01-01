# PARLYTA — Piano di personalizzazione, leggibilità e comfort visivo
**Versione 1.0 · 1 gennaio 2027 · Addendum al Piano di consolidamento pre-2.0**

## 0. Obiettivo e perimetro

Dai primi feedback degli utenti è emersa la necessità di adattare il gioco a preferenze visive e sensoriali differenti. Alcune persone trovano faticosi il font originale, le forme irregolari, i gradienti e i colori intensi. La soluzione è offrire controlli indipendenti, senza obbligare nessuno ad abbandonare il proprio stile preferito o a cambiare le regole del gioco.

Questo intervento ha priorità **fondamentale** nella fase di consolidamento, dopo aver stabilizzato il layout responsivo comune a tutte le modalità e coordinandosi con accessibilità, impostazioni e prestazioni.

- L'esperienza attuale rimane il default: Fraunces, ciottoli, tema selezionato, effetti originali.
- Non è un restyling generale. Non ridisegnare logo, mascotte o asset. Non introdurre nuovi temi sbloccabili, server, account o modalità di gioco in questo intervento.
- Tutte le impostazioni sono gratuite, disponibili dal primo avvio, senza vincoli di XP o registrazione. Il default del tema e le preferenze esistenti non vengono cambiati per chi non interviene.
- I controlli font, forma, effetti, palette/tema e animazioni devono poter essere scelti indipendentemente.
- Il preset Comfort è un'opzione di comodità, non una terapia né una configurazione universalmente adatta a tutte le persone autistiche. La scelta del nome pubblico resta al fondatore: suggeriamo **Modalità Comfort**; alternativa PARLYTA Zen. Testare con giocatori che desiderano un'esperienza visivamente più tranquilla.

## 1. Cinque famiglie tipografiche

Proposta da approvare dopo un confronto grafico reale. Nomi interni stabili (non dipendenti dalle traduzioni).

| ID | Etichetta nell'interfaccia | Font | Pesi indicativi | Carattere |
|---|---|---|---|---|
| fraunces | Originale | Fraunces | 700/900 (attuali) | Serif espressivo, identità 1.0 |
| atkinson | Lineare | Atkinson Hyperlegible | 400/700 | Sans-serif leggibile, forme distinguibili |
| plex-mono | Monospaziato | IBM Plex Mono | 500/600 | Classico tecnico, larghezza uniforme |
| source-serif | Elegante | Source Serif 4 | 500/600 | Serif meno massiccio, forme editoriali |
| space-grotesk | Contemporaneo | Space Grotesk | 500/600 | Geometrico, creativo ma sobrio |

Sono proposte, non selezione definitiva di spessori e metriche. Per ogni famiglia verificare campioni in maiuscolo/minuscolo a dimensione reale e approvare i pesi che risultano più equilibrati, senza ricorrere al falso grassetto del browser. Conservare integralmente le caratteristiche del font originale quando è selezionato.

### Ambito
- Font della griglia, della tastiera (incluse lettere straniere e vocali accentate), risultato/soluzione e principali titoli tipografici. Valutare l'applicazione alle battute della mascotte e ai titoli delle finestre dove già si usa Fraunces.
- Non sostituire il logotipo WebP: è il marchio, non testo live.
- I testi molto piccoli, le istruzioni lunghe e i controlli mantengono un corpo di lettura semplice e leggibile se non necessario cambiarli. Se si decide di estendere il font a tutta la UI, verificare attentamente gli ingombri.
- Adattare dimensione ottica, peso, line-height e centratura per famiglia; non cambiare dimensioni della tessera o del tasto in base al font. Le glyph devono essere centrate senza tagli verticali. Verificare anche la posizione ottica degli accenti.
- Campione obbligatorio: ABCDEFGHIJKLMNOPQRSTUVWXYZ; À È Ì Ò Ù e vocali acute ammesse/normalizzate dalla logica attuale; parole reali come CAFFÈ, PIANO, OZONO; I/L, O/Q, B/R, S/Z; numeri 0–9 e comandi INVIO/Cancella. Non usare la vera soluzione del giorno nelle preview.
- Non modificare la logica di accenti, il dizionario, l'algoritmo di valutazione o l'input.

### Caricamento e distribuzione
- Self-host dei file webfont, preferibilmente WOFF2, con sorgente e file di licenza appropriati; includere soltanto pesi/caratteri necessari, senza perdere glifi italiani. Verificare licenza delle versioni effettivamente scaricate prima di distribuirle.
- Fonte delle famiglie candidate:
  - Atkinson Hyperlegible: https://www.brailleinstitute.org/freefont/
  - IBM Plex: https://www.ibm.com/design/impact/plex/
  - Source Serif 4: https://adobe-fonts.github.io/source-serif/
  - Space Grotesk: https://fonts.floriankarsten.com/space-grotesk
- Non precaricare tutte e cinque le famiglie al primo avvio. Caricare il font selezionato; usare fallback compatibile fino al caricamento. Caricare i campioni alternativi solo quando servono nelle impostazioni. Evitare salti di layout e testo invisibile se la rete fallisce.
- Non aggiungere dipendenza da CDN esterne se il font può essere servito con il gioco. Misurare il peso effettivo e tempo di caricamento prima/dopo.

## 2. Cinque forme delle tessere

| ID | Nome | Geometria |
|---|---|---|
| pebble | Ciottoli | Attuale: morbidi, irregolari, differenziati tra le posizioni |
| circle | Cerchi | Cerchio regolare, identico per ogni posizione |
| square | Quadrati | Angoli retti, rigorosi, senza effetti di deformazione della forma |
| squircle | Squircle | Quadrato arrotondato, simmetrico e regolare |
| mineral | Minerali | Sagoma poligonale irregolare e sfaccettata, più dura dei ciottoli ma non aggressiva |

- Tutte le tessere usano il medesimo ingombro quadrato, gap e layout 5 × 6. La forma cambia dentro il bounding box, non la dimensione della griglia.
- Per Minerali usare varianti deterministiche, non casualizzate a ogni ricarica. Se si usa un clip-path, verificare bordi, ombre, riflessi, stati di focus e simboli: un bordo CSS normale potrebbe non seguire la forma; adottare un'implementazione compatibile e testata.
- Preservare informazioni e comportamento di tutte le tessere (vuota, attiva, digitata, assente, presente, corretta, metà/metà, focus, reveal). L'eventuale simbolo deve essere leggibile e non finire fuori dalla sagoma. Mantenere la stessa area interattiva.
- Non deformare caratteri, non ridurre la tastiera quando si cambia forma, non toccare la sua geometria di default. La forma è riferita alle **tessere della griglia**; eventuale estensione a tastiera, medaglie o carte è da approvare separatamente. La carta risultato può mantenere i pallini attuali per coerenza e privacy.
- Non cambiare anima/posizione in modo incontrollato durante la transizione fra le forme; con animazioni ridotte/off non usare effetti superflui.

## 3. Intensità degli effetti e colore

Prevedere tre livelli, compatibili con ciascuno degli otto temi e con chiaro/scuro.

| Proprietà | Originale | Ridotto | Flat |
|---|---|---|---|
| Gradienti sfondo/tessere/tasti | Attuali | Attenuati | Campiture uniformi |
| Riflessi e gloss | Attuali | Leggeri | Assenti |
| Ombre e rilievi | Attuali | Minimi | Assenti salvo eventuali bordi funzionali |
| Aloni luminosi | Attuali | Ridotti, nel rispetto dell'interruttore esistente | Assenti |
| Pattern decorativo | Attuale | Poco visibile | Assente |
| Contorni / stati / simboli | Presenti | Presenti | Presenti |
| Logotipo e mascotte | Asset attuali | Asset attuali | Asset attuali, senza effetti aggiunti |

### Flat e accessibilità
Flat deve risultare curato, non trasformare tutte le tessere in grigi indistinguibili. Usare colori uniformi, bordi funzionali chiari e gerarchia di contrasto tra tessere inattive, attive, corrette, presenti e assenti.
- L'aiuto accenti metà/metà conserva due campiture nette, senza sfumature intermedie. Non rimuovere questa informazione perché lo stile è Flat.
- L'alto contrasto e i simboli hanno precedenza sulla riduzione puramente decorativa. Evitare testo poco leggibile su colori attenuati; mantenere i colori di stato distinguibili anche senza interpretare il gradiente.
- Non modificare automaticamente il tema cromatico quando si seleziona Flat. Proposta: controllo separato «Toni attenuati», oppure palette Comfort dedicata da approvare con campioni. Ridurre saturazione senza appiattire il contrasto fra stati. In questa fase non ridisegnare gli otto temi e non creare temi premium.
- Fondo uniforme in Flat, adattato al tema chiaro/scuro scelto. Niente texture, sfumature continue, ombre 3D superflue o aloni perimetrali. Le informazioni della barra di modalità, dei pulsanti e delle finestre devono rimanere ben visibili.
- Sound, animazioni, alone, simboli, alto contrasto e vibrazioni rimangono controlli distinti. Se Flat sopprime l'alone, conservare la preferenza preesistente per quando si torna a Originale; non creare valori contraddittori o pulsanti che promettono un effetto impossibile. Spiegare lo stato effettivo nella UI.
- Il preset può disattivare animazioni/suoni/vibrazioni, ma selezionare semplicemente Flat non deve cambiare silenziosamente le altre preferenze.

## 4. Configurazione Comfort (nome proposto)

Preset accessibile dalle impostazioni. L'applicazione imposta contemporaneamente:
- font Atkinson Hyperlegible;
- tessere Squircle;
- effetti Flat e sfondo uniforme;
- toni attenuati, se approvati e con contrasto verificato;
- animazioni, suoni, vibrazioni e alone disattivati.

La mascotte conserva l'asset e il carattere attuali: sarà statica se le animazioni sono spente, senza introdurre nuove reazioni o modificare le battute. Il giocatore può riattivare qualsiasi singola funzione.

Non imporre scelta chiaro/scuro (conservarla). Offrire simboli e alto contrasto come opzioni indipendenti, senza presumere che tutti li desiderino. Prima di scegliere i colori definitivi, far provare più alternative a utenti con esigenze diverse, in particolare alla persona che ha fornito il feedback.

Il preset non è un vincolo, non richiede account, non assegna XP e non identifica il giocatore come appartenente a una categoria. Non raccogliere informazioni sulla salute o neurodivergenza. Nome pubblico da approvare: «Modalità Comfort» o «PARLYTA Zen»; evitare per default un'etichetta che attribuisca lo stesso bisogno sensoriale a tutte le persone autistiche.

## 5. Organizzazione delle impostazioni

Proposta da integrare nell'attuale finestra impostazioni, senza cambiare l'identità grafica:
1. Tema (8 temi, automatico/chiaro/scuro)
2. Aspetto della griglia: font e forma
3. Intensità grafica: Originale / Ridotto / Flat; toni attenuati se approvati
4. Comfort e accessibilità: preset, contrasto, simboli, animazioni, alone
5. Feedback: suoni e vibrazioni (vibrazioni dipendono dal consolidamento)
6. Backup dei progressi (come nel piano precedente)

- Le cinque alternative per font e forma sono visibili in card o piccoli campioni, con testo e stato selezionato accessibili. Mostrare una mini-griglia fittizia con lettere e stati (no spoiler), aggiornabile al cambio delle opzioni.
- Se si applica al volo, presentare un'azione per annullare/ripristinare. «Ripristina aspetto originale» ripristina i campi estetici interessati e non resetta dati, statistiche o ogni altra impostazione. Per un eventuale «Ripristina tutto il comfort» mostrare chiaramente quali preferenze cambiano. Preservare il look precedente prima dell'applicazione del preset, per poter ripristinarlo senza perdere altre scelte.
- Applicazione durante partita in corso senza refresh obbligatorio, alterazione di righe, timer, progressi o contenuto digitato. Non far partire suoni o eccitazione grafica nel solo aprire la finestra.
- Testare scorrimento interno, focus, navigazione con tastiera, chiusura X/Escape, lettori schermo, dimensioni ridotte e safe area. Una finestra con molte opzioni non deve diventare scomoda su mobile.

## 6. Implementazione tecnica proposta

Basarsi sul build effettivamente pubblicato al momento dell'intervento. Nel riferimento esaminato la configurazione visiva usa localStorage `parlyta:settings`, `applySettings()` e `setSetting()` in game.js, attributi data-* su html e variabili CSS per font e forme. Adeguare il progetto se nel frattempo è cambiato. Non modificare il formato dei progressi per una preferenza estetica.

- Estendere settings con valori enumerati, ad esempio `font`, `tileShape`, `effects`, eventuale `mutedColors`; usare ID validati, fallback su valori ignoti o mancanti. Default: fraunces, pebble, original, toni standard. Migrazione non distruttiva dei vecchi settings.
- Attributi di rendering proposti `data-font`, `data-shape`, `data-effects`. Font/forme/effetti devono essere componibili, non decine di temi duplicati; usare token separati per famiglia, peso, dimensione ottica, geometria e decorazioni.
- Applicare preferenze memorizzate già durante l'avvio, prima della visualizzazione quando possibile. Ai guasti del font applicare un fallback valido. Salvataggi esistenti rimangono leggibili.
- CSS: ridurre/rimuovere a livello di token gloss, rilievi, pattern, gradienti, aloni, senza eliminare colori semantici, bordi di focus o marcatori. Verificare priorità dei selettori attuali (forme per nth-child, tema, alto contrasto, stato tessera, animazioni).
- Nessun codice personalizzato derivato da valori arbitrari in localStorage. Non alterare export/import progressi: se si decide di includere preferenze anche nel backup, farlo come sezione opzionale, versionata e validata, con compatibilità v2 e previa approvazione.
- Aggiungere feature flag per disattivare solo il nuovo pannello/personalizzazioni in caso di regressione; rollback non deve cancellare i progressi.
- Nessun server necessario: tutte le opzioni possono essere implementate staticamente e persistite sul dispositivo. Quando arriveranno gli account, si potrà aggiungere la sincronizzazione delle preferenze con scelta esplicita.

## 7. Collaudo e criteri di accettazione

### Matrice combinazioni
8 palette × 2 modalità di luminosità × 5 font × 5 forme × 3 effetti = **1.200 combinazioni base**. Non includono il preset, auto, alto contrasto, simboli, alone, toni attenuati, animazioni o diverse dimensioni. Automatizzare verifica delle proprietà CSS, glifi e ingombri su tutte le combinazioni base dove fattibile; fare test visivi mirati sulle combinazioni più critiche, non pretendere 1.200 verifiche manuali identiche.

- Font: campioni reali, nessuna lettera/ accentata tagliata; centratura delle lettere; leggibilità su tastiera, griglia, esito e schermate modali.
- Forme: 30 tessere sempre contenute, bordi e aree interattive coerenti; simboli di stato, mezza tessera e animazioni; passaggio fra forme senza cambiare righe o misure del layout.
- Effetti: Originale visivamente uguale al build approvato; Flat senza sfumature continue, texture, glows o rilievi decorativi, ma con contrasto e colori semantici; Ridotto effettivamente più sobrio. Verificare tema chiaro/scuro, palette, contrasto, simboli e stato alone.
- Responsività: giornaliera, infinita, barra futura simulata; viewport 320, 360, 390, 430 px CSS, altezze corte, landscape, tablet e desktop; Android e iPhone reali quando disponibili. Nessuna sovrapposizione o perdita di pulsanti.
- Progressi: iniziare partita, digitare alcune lettere, cambiare font/forma/effetti/preset, chiudere impostazioni, completare e ricaricare. Nessuna perdita di righe, XP, medaglie, serie o impostazioni esistenti. Test anche su partita infinita conclusa e import/export.
- Stato iniziale e ripristino: utente nuovo, vecchio utente con settings v1, valori corrotti, reload, preset annullato, Originale ripristinato. Il pulsante di reset grafico non tocca i progressi.
- Prestazioni: rete lenta/cache fredda e calda; fallback se un font manca, nessun preload in blocco di tutti i nuovi font al primo avvio; niente regressione rilevante rispetto al build base.
- Accessibilità: controlli selezionabili senza affidarsi al solo colore, tastiera e lettori schermo, zoom, focus, testo e simboli leggibili. Verificare che animazioni/suoni/vibrazioni off funzionino effettivamente. Non dichiarare test fisici o risultati mai eseguiti.

Criterio di uscita: tutte le alternative funzionano, il default 1.0 non cambia, le impostazioni persistono e non alterano lo stato di gioco. Le combinazioni critiche sono collaudate. Far valutare i campioni da Akoo e dai giocatori, dare GO indipendente prima del rilascio.

## 8. Ordine operativo e consegne

1. Stabilizzare layout responsive comune (piano consolidamento, blocco 1) prima di variare forme e caratteri.
2. Preparare una **tavola comparativa/prototipo**: cinque font con pesi reali, cinque forme, Originale/Ridotto/Flat, preset Comfort e grafica su tema chiaro/scuro. Nessun deployment della proposta.
3. Akoo approva campioni, nome del preset, pesi/font definitivi, forma Minerali e regola toni attenuati.
4. Implementare font, forme, effetti e preset in blocchi separati; poi integrazione UI e persistenza.
5. Collaudare tutto, raccogliere feedback della persona che ha segnalato la difficoltà visiva e correggere senza modificare il gioco base.
6. Inviare ZIP/branch di staging, changelog, elenco font e licenze, screenshot prima/dopo, matrice test con risultati effettivi e limiti. Rilasciare solo dopo approvazione.

**Conclusione:** questo addendum fa parte del consolidamento pre-2.0 e non sostituisce le altre attività. Il restyling della mascotte, del logo e dei materiali grafici resta rinviato. Server, account, CLUB e nuove modalità seguiranno il Documento Master.
