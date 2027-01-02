# Parlyta

Sei tentativi, una parola, un po’ di peperoncino. Stessa parola per tutti, si cambia a mezzanotte.
Sito statico (HTML + JavaScript), nessun server: gira su GitHub Pages.

## Regole di Parlyta

- Parole di 5 lettere. Modalità principale: la parola del giorno. Dopo la partita si può continuare con la **modalità infinita** (vedi sotto).
- Le lettere accentate `à è ì ò ù` sono lettere a sé (*città* ≠ *citta*). Da tastiera fisica anche `é í á ó ú` valgono come `è ì à ò ù`. A fine partita la parola compare con l'accento corretto.
- Ogni soluzione ha una definizione, mostrata a fine partita. Per le forme (plurali, femminili, voci verbali) la definizione dice di quale parola sono e che cosa significa quella parola. Se una parola ha più significati compaiono tutti (fino a 12; il primo in evidenza, gli altri sotto «Altri significati»), anche i sensi di forme omografe (per es. *sfili*: voce di *sfilare* e di *sfilata*). Le parole il cui significato non era verificabile non sono tra le soluzioni (restano accettate come tentativi).
- Animazioni: nelle impostazioni si scelgono *Attive* (predefinito), *Sistema* (segue l'impostazione del dispositivo) o *Spente*.
- Aspetto: carattere, forma delle caselle, effetti e toni sono personalizzabili (vedi «Personalizza l'aspetto e Modalità Zen»).
- Tastiera classica: Invio a sinistra e Canc a destra della riga `z x c v b n m`, sotto la riga con le lettere accentate.
- La condivisione dei risultati usa lo stesso formato di Par🇮🇹le: `PARL🌶️TA nº N • X/6` + riga vuota + griglia di emoji (il peperoncino sostituisce la Y).

## Modalità infinita

Finita la parola del giorno compare «Continua a giocare» (con l'icona dell'infinito): parole a caso, una dopo l'altra, senza fine. **Senza aver finito la parola del giorno l'infinita non si apre.** Dalla barra in alto («← Parola del giorno») o dalle statistiche si torna sempre alla parola del giorno; la partita infinita resta salvata.
- Ordine diverso per ogni dispositivo (seme casuale), mai in sequenza con la parola del giorno e senza le parole dei prossimi 400 giorni (non si anticipa nulla).
- **Non gonfia i progressi della parola del giorno**: vittorie, serie, parole indovinate, ora del giorno ecc. per le medaglie si contano solo sulle partite della parola del giorno. Ha le sue medaglie (gruppo «Infinita», «Fuori programma», «Déjà vu»), che si ricavano solo dall'infinita. Dà XP, al massimo 12 al giorno, che contano per il livello e per le medaglie di rango.
- Statistiche e serie proprie («Statistiche ∞», «Serie infinita»), separate da quelle giornaliere. Non si condivide: nell'infinita i tasti «Condividi» e «Immagine» non ci sono.
- Si torna alla parola del giorno dalla schermata finale. Chiudendo e riaprendo la pagina si riprende da dove si era.

## Tensione di gioco
L'**alone ai bordi dello schermo** (impostazione «Alone ai bordi»: Auto, Leggero, Intenso, Spento) c'è in **tutte e 6 le fasi** della partita; la fase è il numero del tentativo in corso. Il colore cambia fase dopo fase e ogni alone è cangiante (due tinte che si alternano), mai statico: 1 bianco con grigio · 2 azzurro con ghiaccio · 3 giallo con oro · 4 rosso con arancio · 5 viola con rosa · 6 **opale**: bordi multicolore perlacei con tutti i colori (bianco, azzurro, blu, rosso, giallo, viola, verde) che scorrono lenti. Con ogni fase crescono, in modo graduale, intensità, profondità (variabile `--mk`, misurata: sul telefono circa 15 px alla fase 1 e 43 alla 6) e velocità del movimento: la fase 1 è appena accennata e la 6 resta com'era; il fascio rotante (solo schermi grandi) compare dalla fase 3; con 3 lettere giuste nell'ultimo tentativo l'alone si accende, con 4 accelera ancora; al cambio di fase c'è un breve lampo. A partita finita l'alone sparisce. Sul bordo c'è una riga sottile e più intensa (`#rim`: circa 1-1,5 mm su telefono = 7 px, 2-3 mm su PC = 10 px) indipendente dall'opacità dell'alone, che sfuma nell'alone leggero. Su telefono (Auto) è la versione leggera, senza fascio rotante. Le fasi sono in `style.css` (`html[data-phase="N"] #tension`) e si possono cambiare o scambiare.


- Accanto a ogni riga c'è un peperoncino-termometro che prende il colore del peperoncino della mascotte (blu = lontano, rosso = caldissimo).
- All'ultimo tentativo l'alone ai bordi batte come un cuore, la rivelazione delle lettere rallenta e l'ultima tessera trema prima di girarsi. Scintille dalle tessere giuste.
- **Profondità**: griglia e tastiera hanno luci e ombre morbide (luce da alto a sinistra, tessere vuote leggermente incavate, tessere colorate appena sollevate), uguali nel tema chiaro e in quello scuro. I colori di *giusta* e *presente* sono un po' più vividi (nel tema scuro leggermente più pastello); il colore delle lettere sulle tessere si adegua (ombra o rilievo a seconda che il testo sia chiaro o scuro).
- Vittoria: pioggia di tutti i peperoncini colorati.

## Peperoncino e grafica

- Il peperoncino sostituisce il vecchio termometro: cambia faccia in base a quanto ci si avvicina (`img/*.webp`, 6 stati) e commenta con un fumetto. Toccandolo si ottiene una battuta (a volte un suggerimento... a modo suo).
- Il fumetto resta il tempo di leggerlo: da 3,2 a 8,5 secondi, di più se la frase è lunga (funzione `say` in `game.js`). Dopo una sconfitta la parola non esce in una notifica: la mostra il pannello finale, in lettere grandi con la definizione.
- Il motto del sito è «Sei tentativi, una parola, un po’ di peperoncino.» (in `index.html`: description, Open Graph e schermata di attesa; in `manifest.webmanifest`; nell'immagine `img/anteprima.jpg`).
- Il logotipo è l'immagine `img/logo.webp` (1400×299, trasparente, circa 87 KB), inserita in `index.html`; nel tema chiaro ha un velo scuro sottile (`filter: drop-shadow` in `style.css`) perché le parti pallide si stacchino dallo sfondo. È usato anche nella carta immagine di fine partita. Icone e manifest sono in `img/` e `manifest.webmanifest`.
- 8 stili (Tramonto è quello iniziale), ciascuno chiaro e scuro, più alto contrasto. Font Fraunces in `fonts/`.
- Sfondo: pattern a macchie vettoriale (`bg/macchie.svg`, tracciato dal disegno originale, che è anche in `bg/macchie-originale.svg`). È usato come maschera CSS riempita col gradiente del tema, quindi i colori sono quelli di ogni stile e resta nitido a qualsiasi risoluzione. L'intensità è `--deco-op` nei blocchi dei temi in `style.css`.
- Tastiera: i quattro stati dei tasti (non usato, assente, giusto ma al posto sbagliato, corretto) hanno colori dedicati (`--k-*`, in fondo a `style.css`), calcolati per essere ben distinti in tutti i temi, chiaro/scuro e alto contrasto.
- Schermi ad alta risoluzione: il peperoncino è a 512 px; il layout si ingrandisce da solo su monitor QHD/4K (variabile `--s`) e ha misure dedicate per i tablet.

## Suoni
Sono **spenti di default**. Si attivano dall'interruttore "Suoni" nelle impostazioni. Sono sintetizzati nel browser (Web Audio): nessun file audio. Finché l'interruttore è spento non viene creato nemmeno il motore audio. Il file è `sound.js`.


## Vibrazioni
Sul telefono il gioco vibra brevemente quando una parola non è valida, quando sei vicinissimo (quattro lettere giuste) o a mani vuote, sui tasti dell'ultimo tentativo e quando si girano le tessere giuste. Hanno un **interruttore proprio** nelle Impostazioni (riga «Vibrazioni», visibile solo dove il dispositivo sa vibrare: non su iPhone né sui computer), **indipendente dalle animazioni**: si possono avere animazioni spente e vibrazioni accese, o il contrario. Predefinito: accese. Chi aveva le animazioni spente (o il movimento ridotto del sistema con animazioni «Sistema») le ritrova spente la prima volta, poi decide da solo. La Modalità Zen le spegne e «Originale» o «Personalizzato» le riportano com'erano. Impostazione `vibe` in `parlyta:settings`.
## Serie, fiamma e immagine da condividere
- La **fiamma della serie** ha 10 colori, dal giallo al viola (1, 3, 5, 7, 10, 14, 21, 30, 50 e 100 giorni di fila). Su PC larghi il numero sta dentro la fiamma, accanto al logo (invariato); su telefono il numero è dentro la fiamma, prima della coppa, nello stesso pulsante delle statistiche; nei layout compatti non mobili fiamma e numero restano affiancati. La testata del telefono ha due colonne laterali di uguale larghezza: il logo è sempre centrato sulla griglia, conserva la misura originale quando possibile e la mascotte è leggermente più grande in verticale. La larghezza riservata alla fiamma è fissa anche quando la serie non è attiva; il layout desktop/tablet resta invariato. Il conteggio è visibile per intero fino a 9999 giorni (oltre: 9999+, valore completo nell'etichetta accessibile). Durante il fumetto della mascotte la fiamma compatta si ritrae temporaneamente, senza spostare gli altri elementi. Se ieri hai vinto e oggi non hai ancora giocato, è attenuata. Se salti un giorno sparisce.
- Alle serie di 3, 7, 14, 30, 50 e 100 giorni compare un avviso.
- Durante la rivelazione la **mascotte reagisce a ogni tessera**: salta se è giusta, tentenna se è in un altro posto, fa una smorfia se è assente.
- **Spaziature su telefono in verticale** (rifinitura del 1/1/2027, solo CSS, blocco in fondo a `style.css`): margine laterale di testata e tastiera `--edge` da 6-8 a 9-12 px a seconda della larghezza (`clamp(6px, 3.2vw - 1px, 12px)`), 8 px in più sopra la testata (il peperoncino non tocca più il bordo), 20 px sotto le vocali accentate invece di 14. Le safe area (notch, barra gesti, bordi curvi) sono rispettate con `env(safe-area-inset-*)`. Con inset a zero altezza dei tasti e larghezza delle tessere restano quelle di prima; i tasti perdono solo circa 1 px di larghezza.
- **Griglia che si adatta da sola** (telefono in verticale): la zona della griglia (`#board`) è un *container* e le tessere si dimensionano sull'altezza che c'è davvero (`100cqh`, `--tile` sulla `.grid`), con almeno 11 px di aria sopra e sotto. Qualsiasi barra in più tra testata e griglia (modalità infinita, anteprima, e le future Inferno, Blitz, Sfida un amico, Recuperi) fa cedere altezza alla griglia senza sovrapporsi, qualunque sia la sua altezza o il suo testo; le barre si possono anche impilare. Dove le container query non esistono resta la misura fissa precedente (`@supports (height: 1cqh)`).
- **Barra di modalità** (`#proof`, e `#app > .modebar` per barre aggiuntive): è un componente unico. Su telefono è una pillola compatta con margini laterali (`--edge`) e angoli arrotondati. I colori vengono da tre variabili: `--bar-bg`, `--bar-fg`, `--bar-shadow`. Per aggiungere una modalità basta impostare `data-mode="nome"` sull'elemento `html` (lo fa `modeUI()` in `game.js`) e scrivere una riga come `html[data-mode="inf"] { --bar-bg: …; --bar-fg: #fff; }`; il layout (flex, a capo, pulsante a destra) vale per ogni modalità diversa da `daily`.
  Verifiche: `scripts/geo_mobile.py` (misure su 14 schermi), `scripts/test_safe.py` (inset simulati via CDP), `scripts/test_bar.py` (giornaliera, anteprima, infinita e fino a 3 barre extra su 21 schermi tra telefoni, tablet e PC). Limite noto: con 4 barre impilate sul telefono più piccolo (320×568) la griglia arriva al minimo di 24 px e non basta più.
- In fondo alla partita, il pulsante **Immagine** crea una carta 1080×1350 (logo, esito, pallini colorati, serie). Non contiene le lettere, quindi non svela la parola. Su telefono si apre il menu di condivisione, su PC il file viene scaricato.

## Progressi su più dispositivi
Il sito non ha server né account: i progressi stanno nel browser. Per portarli altrove: **Impostazioni → Esporta progressi** scarica un file `parlyta-progressi.json` (formato v2); sull'altro dispositivo **Importa progressi** lo carica. Si accettano anche i file v1 delle versioni precedenti.

**Modello dati.** Tutto (statistiche, XP, livello, medaglie) si ricalcola da uno storico canonico: un record per ogni giorno della parola del giorno (esito, tentativi, griglia, minuto di fine partita) e un record per ogni partita infinita (con ID), più la data di sblocco delle medaglie e i contatori degli easter egg. Al primo avvio con dati vecchi il sito li migrate da solo (`schema` = 2) e tiene due copie di sicurezza (`backup1`, `backup2`) nel browser.

**Unione.** Regola unica: **per ogni giorno vince il risultato migliore** (vittoria, poi meno tentativi; una sconfitta batte una partita non finita; a parità si sceglie in modo fisso), senza cancellare niente. Le partite infinite si uniscono per ID, senza doppioni. I vecchi contatori dell'infinita (senza storico individuale) non danno XP né medaglie e si tiene quello con più partite. Medaglie: si tiene la data più vecchia. Contatori degli easter egg: il più alto. Reimportare lo stesso file non cambia nulla e importare A in B o B in A dà lo stesso risultato.

**Sicurezza del file.** Il file viene validato per intero prima di toccare qualcosa: valori fuori scala, giorni futuri, chiavi sconosciute, medaglie inesistenti, file di un'altra versione del sito (prova/ufficiale) o troppo grandi (oltre 6000 giorni, 20000 partite infinite, 3 MB) vengono rifiutati o scartati e lo stato resta com'era. La partita infinita in corso non viene esportata. Controlli aggiunti dopo il collaudo del 30/12/2026: nel gioco ufficiale i giorni prima del n° 1 non esistono (la prova usa i negativi); date che non esistono nel calendario (2027-99-99, 30 febbraio) o nel futuro, parole inventate o righe fuori dizionario nell'infinita, un giorno con griglia incompatibile con l'esito (si scarta tutto il record, non si tiene solo l'esito), contatori vecchi impossibili (più vinte che giocate, distribuzione che non somma alle vittorie) vengono scartati; lo stesso ID più volte nello stesso file tiene il risultato migliore, in qualunque ordine.

**Esito deciso subito, più schede.** Quando si invia la riga che vince o chiude la partita, l'esito (storico, XP, medaglie) viene calcolato e salvato **subito**: la rivelazione delle tessere è solo grafica, quindi ricaricare o chiudere durante l'animazione non cambia niente e non si può inviare un'altra riga. Un salvataggio incoerente lasciato da versioni precedenti (parola giusta ma partita «in corso», sei righe sbagliate ma non persa) si ripara all'apertura, con copia di sicurezza (`backup3`) e senza premi doppi. Con due schede aperte nello stesso browser, prima di scrivere si rilegge il salvataggio e lo si unisce con le regole dell'unione (risultato migliore del giorno, infinita per ID, medaglia più antica, contatore più alto): una scheda rimasta indietro non cancella i progressi dell'altra. Se l'altra scheda ha già fatto avanzare o chiudere la partita, la riga non parte e compare «Partita aggiornata in un'altra scheda» (la parola già digitata resta). **Scheda rimasta aperta dal giorno prima** (ricollaudo del 31/12): la chiave della partita del giorno si scrive solo se la scheda è ancora nel giorno giusto (fuso Europe/Rome) e nessuna scheda più nuova l'ha già sostituita; una scheda vecchia che prova a inviare una riga si ricarica sul giorno nuovo, e l'esito legittimo che ha chiuso prima di mezzanotte resta nello storico. Se lo storico ha già il risultato di oggi, si confronta con la partita visibile e si ripristina il migliore, anche se la griglia visibile era già conclusa. Vale anche per l'import. Un esito storico senza griglia (backup v1/v2) chiude comunque la partita con il punteggio originale: non si ricostruiscono lettere inesistenti. Si mostra una nota, si condivide soltanto l'esito senza pallini inventati e si può accedere all'infinita. Una griglia autentica dello stesso risultato può essere recuperata con un import successivo. Lo storico e la griglia restano coerenti, senza XP o medaglie doppi. Prima di riparare un disallineamento locale viene conservata l'eventuale copia originale in `backup4`, una volta sola. Nei backup, anche la griglia della partita di oggi deve avere righe del dizionario. Resta un limite del browser: due scritture nello stesso millisecondo da schede diverse non si possono escludere del tutto.

**Test recupero progressi.** `node tests/progress-recovery.cjs` controlla unione degli esiti con/senza griglia in entrambi gli ordini, import/export, ricarica, sincronizzazione, XP, medaglie, schermata finale (DOM simulato), condivisione e ritorno dall'infinita.

**Scheda lasciata aperta più giorni (anche in modalità infinita).** Lo storico letto dalle altre schede arriva fino al giorno *reale* di adesso, non a quello di quando la scheda è stata aperta; l'esportazione raccoglie prima ciò che hanno salvato le altre schede, quindi il file è sempre completo; l'importazione da una scheda del giorno prima non tocca nulla: mostra «Giorno cambiato», ricarica la pagina e si importa di nuovo il file (test: `scripts/test_stale.py`).

## Livelli, XP e medaglie
Aprendo il trofeo ci sono tre schede: **Panoramica**, **Statistiche**, **Medaglie**.

**XP e livelli** (valori in `data/config.js`, sezione `xp` e `levels`). Parola del giorno: 20 XP per la vittoria + 4 per ogni tentativo risparmiato (max 40), 8 per una sconfitta. Infinita: 3 XP per vittoria + 1 per ogni tentativo risparmiato, al massimo 12 XP al giorno. Sette livelli di piccantezza: Peperone 0, Jalapeño 500, Cayenna 2000, Habanero 6000, Scorpion 15000, Carolina Reaper 32000, Inferno 60000 XP. Dopo Inferno si continua con una ★ ogni 10000 XP. La progressione è volutamente lenta: un giocatore perfetto arriva a Inferno in circa 3 anni, uno regolare in 4-5. `scripts/sim_xp.js` simula vari tipi di giocatore.

**Medaglie** (63, in `progress.js`; soglie sovrascrivibili da `config.medals`). **I progressi della parola del giorno si sbloccano solo con la parola del giorno**: le partite infinite non contano per vittorie e sconfitte, serie, tentativi, parole, calendario, ora del giorno e situazioni. L'infinita ha le sue medaglie (5 nel gruppo «Infinita»/«Inizi» più «Déjà vu», segreta), ricavate solo dalle sue partite. Le medaglie di rango seguono gli XP totali, come il livello (l'infinita ne dà al massimo 12 al giorno). Gruppi: inizi, tentativi, serie, traguardi, parole, situazioni, infinita, calendario, ora del giorno, rango (legate ai livelli) e segrete (8, si vedono solo quando si sbloccano). I contatori del peperoncino (medaglie segrete) contano in entrambe le modalità. Le medaglie non danno XP. Quelle dell'ora e quelle segrete legate agli easter egg contano solo dal lancio. Nessuna medaglia sblocca contenuti o temi, per scelta.

**Le medaglie già ottenute sono permanenti**: nessuna regola, migrazione o importazione ne toglie una (si tiene sempre la data più vecchia), anche se lo storico non le giustificherebbe più (per esempio una medaglia della parola del giorno sbloccata con l'infinita prima di questa regola, o Resuscitato dopo aver importato una vittoria migliore dello stesso giorno). La regola vale per i nuovi sblocchi. Una build del 1 gennaio (18:19) aveva una pulizia che le toglieva: chi l'ha aperta ritrova le medaglie tolte, una volta sola (`meta.v` da 3 a 4), dalla copia `parlyta-v2:backup_medaglie` (unione con la data più vecchia, solo ID e date valide, senza avvisi né XP; la copia non viene mai modificata né cancellata).

## Easter egg
Cinque, tutte attivabili/regolabili da `data/config.js` (`flags.eggs` e sezione `eggs`; frasi in `data/battute.js`):
1. **Troppi click** sul peperoncino (10 in 8 secondi): si arrabbia (poi pausa di 60 s).
2. **Inattività** (3 minuti fermi durante la partita): si addormenta, si sveglia al primo tocco.
3. **Notte** (00:00-05:00, ora di Roma): un commento per sessione.
4. **Parole particolari** tentate (cazzo, pizza, birra, amore…): una battuta dedicata, a volte rara.
5. **Quarta parete**: raramente (2%) il peperoncino bussa verso lo schermo.
Con le animazioni spente restano solo i fumetti.

## Scelte escluse
Per decisione: niente PWA/offline, niente durata media delle partite, niente storico/archivio delle parole passate né dizionario personale (permetterebbe di segnarsi le parole in anticipo), niente accessori per la mascotte, niente temi o contenuti da sbloccare.

## Fuso orario
Il cambio di parola avviene a mezzanotte di **Europe/Rome**, qualunque sia il fuso del dispositivo; il conto alla rovescia usa lo stesso fuso.

## Accenti: tessera «metà e metà»
Le lettere accentate (à è ì ò ù) sono lettere a sé. Per aiutare chi non lo sa, se provi una vocale **senza accento** dove la soluzione ha **la stessa vocale con l'accento**, la tessera (e il tasto) diventa metà colore «giusta» e metà colore «presente», in diagonale (la vocale accentata c'è nella parola ma non per forza in quel posto: lo dice anche la guida; suono e reazione della mascotte la trattano come assente), in tutte le palette, in chiaro e in scuro (la lettera prende l'inchiostro più leggibile su entrambe le metà). Vale con «Simboli sulle lettere» (puntino + anello) e con l'alto contrasto; nella condivisione è un 🟨 e nella carta immagine un pallino diviso a metà. La mezza tessera da sola non assegna punti: è solo un aiuto visivo, con suono e reazione per tessera da assente. Le eventuali presenze normali già riconosciute dalla valutazione effettiva restano valide per il punteggio e le reazioni complessive. Ogni vocale accentata non ancora trovata può illuminare al massimo una tessera: prima quella al posto giusto, anche se la vocale liscia era gialla per una seconda occorrenza altrove. Se possibile, il giallo normale passa a un'altra occorrenza libera della stessa lettera; fuori posizione si usano solo tessere assenti. La valutazione effettiva, gli esiti e le statistiche non cambiano. La tastiera mantiene le priorità già previste (giusta > presente > metà > assente). La prima volta compare un avviso che spiega il significato. Si spegne con `flags.accentHalf: false` in `data/config.js`. Test ripetibili: `node tests/input-accent.cjs` (incluse combinazioni e duplicati del dizionario).

## Digitazione rapida

Ogni pressione aggiorna soltanto la tessera interessata e il cursore; le animazioni di inserimento (110 ms, lettera sempre leggibile) sono indipendenti. Su touch i tasti mantengono l'area cliccabile stabile. La tastiera continua a essere bloccata esclusivamente nelle fasi in cui è necessario proteggere lo stato della partita, per esempio durante la rivelazione dopo Invio.

## Come funziona la parola del giorno

`data/answers.js` contiene le soluzioni in un ordine fisso (mescolato una volta per tutte con un seme).
Il giorno n° 1 è il 01/01/2027 (prima di quella data il gioco è chiuso; con `?anteprima` si può provare senza toccare le statistiche). Il numero del giorno si calcola con il calendario (non con le ore), quindi
**non ha il problema dell'ora legale** che salta o ripete una parola due volte l'anno nel vecchio sito.
Le parole speciali dei giorni di festa hanno la precedenza sulla parola ordinaria e non sono nella rotazione ordinaria.

## Dati

| File | Contenuto |
|---|---|
| `data/answers.js` | soluzioni in ordine (offuscate leggermente, non cifrate) |
| `data/valid.js` | parole accettate come tentativi |
| `data/defs.js` | definizioni delle soluzioni (caricate solo a fine partita) |
| `data/themes.js` | parole a tema e forme corrette con accento acuto |
| `data/battute.js` | le frasi del peperoncino (fumetto): errori, reazioni, vittoria, sconfitta, tocchi. Si modificano a mano: una frase per riga, tra virgolette. Ogni occasione: 80% frase ordinaria, 20% frase rara (blocco `rare`). Le frasi escono a turno, senza ripetizioni ravvicinate |

Parole: **6224 soluzioni** (tutte con definizione; i troncamenti come «divin», «esser», «alcun» o «venir» sono solo tentativi: 28 tolti dalle soluzioni il 31/12/2026, di cui 8 dopo il ricollaudo finale — nel 2027 cambiano solo 22 marzo, RENNA, 8 giugno, ETNEO, e 4 agosto, VOLPE), **8933 parole accettate** come tentativo. Tra le accettate ci sono 764 forme verbali rare o antiche che non escono mai come soluzione, e 11 forme sospese per ora (areai, immia, immio, immiò, inmia, inmio, inmiò, intua, intui, intuo, intuò: non si accettano né come tentativo né come soluzione). Le 123 forme verbali e nominali aggiunte alle soluzioni nella revisione del 30/12/2026 sono distribuite nel calendario (le prime 30 giornate non cambiano); le loro definizioni sono «con adattamenti redazionali». Per otto omografi (ritmi, gessi, tonfi, raspi, ninna, sbafo, pappo, pappi) la definizione del sostantivo è quella indicata dal curatore, messa per prima (etichetta «Definizione redazionale»), seguita dalla forma verbale. Pulizia meccanica delle definizioni (`scripts/fix_defs.py`): tolte 47 accezioni ripetute, completate le frasi troncate «Per esempio» delle forme di essere e corretto un refuso. gli script `apply_898.py` e `test_898.py` del progetto di lavoro documentano e verificano l'operazione. Revisione delle definizioni deboli (30/12/2026, `apply_review.py`): su 74 voci, 61 hanno una definizione nuova o riscritta dal curatore (etichetta «Definizione redazionale»: sinonimi secchi, rinvii, forme di essere/stare, targa, gabba ecc.) e 13 parole dubbie (atare, annea, svolo, alena, norte, abena, obito, aliso, ancoi, anare, bessi, besse, lepra) sono state tolte dalle soluzioni ma restano accettate come tentativo; il calendario delle soluzioni successive alle prime 30 giornate si è quindi spostato.

Le parole provengono da dizionari liberi: Wikizionario italiano e inglese (CC BY-SA 4.0), dizionario italiano di LibreOffice (GPL 3).
Le definizioni vengono dal Wikizionario, rielaborate in redazione; alcune sono scritte a mano (nel gioco compaiono come «redazionali» o «con adattamenti redazionali»).

## Anteprima dei link
Quando il link viene condiviso (WhatsApp, Telegram, ecc.) compare un'immagine di anteprima: i tag Open Graph sono in `index.html` e l'immagine è `img/anteprima.jpg` (1200×630, circa 68 KB, logo, motto, peperoncino e una riga di tessere di esempio). I tag devono restare scritti nell'HTML (le app non eseguono JavaScript) e l'indirizzo dell'immagine deve restare assoluto. WhatsApp tiene l'anteprima in cache: per vederla subito basta aggiungere al link un parametro qualsiasi (es. `https://parlyta.github.io/?v=2`).

## Licenza

Codice e dati sono distribuiti con licenza GPL 3 (file `LICENSE`).

**Identità del sito (non coperta dalla GPL).** © 2027 PARLYTA. Il nome PARLYTA, il logo (`img/logo.webp`), la mascotte e le illustrazioni (`img/`, `bg/`), i colori, le animazioni, i suoni e l'esperienza visiva e multimediale nel suo insieme, la voce della mascotte (`data/battute.js`) sono ideati e progettati da Alessio Militello, tutti i diritti riservati. La GPL 3 vale per il codice e per i dati derivati dai dizionari come indicato in `LICENSE`, ma non concede diritti sul nome, sul marchio e sull'identità visiva: chi riusa il codice non può presentare una copia come PARLYTA né riusare logo, mascotte e illustrazioni. Nel sito la nota sta in Impostazioni → Crediti e diritti.

I caratteri (Fraunces, Atkinson Hyperlegible, Source Serif 4, Space Grotesk, IBM Plex Mono) sono distribuiti con licenza SIL Open Font License 1.1; i testi sono in `fonts/OFL-*.txt`.

Le definizioni derivate dal Wikizionario restano sotto CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.it); fonte: https://it.wiktionary.org/.

## Personalizza l'aspetto e Modalità Zen

Impostazioni → «Personalizza l'aspetto» apre una schermata con anteprima viva e tre scelte indipendenti, più un interruttore:

1. **Carattere**: Originale (Fraunces), Elegante (Source Serif 4), Lineare (Atkinson Hyperlegible), Creativo (Space Grotesk), Mono (IBM Plex Mono).
2. **Forma delle caselle**: Ciottoli (originale), Cerchi, Morbido (quadrato arrotondato), Quadrato, Minerali (poligoni fissi, non casuali).
3. **Effetti grafici**: Originali, Ridotti (niente aloni, neanche ai bordi dello schermo, lucido né ombre sulle lettere) o Piatti (colori pieni, nessuna sfumatura, ombra o alone, neanche ai bordi). Con Ridotti e Piatti l'«Alone ai bordi» delle Impostazioni resta nascosto, qualunque sia la sua scelta.
4. **Toni attenuati**: stessa luminosità, colori di stato un po' meno accesi (il contrasto del testo resta quello degli stili normali). Usa i colori relativi OKLCH: sui browser che non li supportano l'interruttore è disattivato e lo dice.

I preset sono tre: *Originale* (il gioco com'è), *Modalità Zen* (Atkinson + Morbido + Piatti + Toni attenuati, e in più spegne animazioni, alone ai bordi, suoni e vibrazioni) e *Personalizzato* (l'ultima combinazione scelta a mano). Uscendo da Zen con *Originale* o *Personalizzato* si ritrovano animazioni, alone, suoni e vibrazioni com'erano prima, campo per campo: quelli cambiati a mano dopo aver attivato Zen restano come li hai scelti. Cambiare solo font, forma o effetti mentre Zen è attivo non li riaccende. Tema, stile (palette), alto contrasto e simboli restano indipendenti e si combinano con tutto.

Come funziona: quattro attributi sull'elemento `<html>` (`data-font`, `data-shape`, `data-effects`, `data-muted`), salvati in `parlyta:settings` (`font`, `shape`, `effects`, `muted`; valori sconosciuti tornano a quelli originali). Le regole stanno in `zen.css`, caricato dopo `style.css`: ai valori «Originale» non si applica nessuna regola. Le miniature della schermata hanno un proprio ambito (`.pv`), così mostrano sempre la propria forma qualunque sia quella scelta per il gioco. I caratteri sono file locali (`fonts/*.woff2`, sottoinsieme latino con à è é ì ò ù) e si scaricano solo se scelti; licenza SIL OFL 1.1 (`fonts/OFL-*.txt`), separata dalla GPL del codice.

## Accessibilità

- Le finestre bloccano il Tab (la pagina sotto è inerte), Esc le chiude e il focus torna al pulsante che le ha aperte.
- Tessere e tasti dichiarano lo stato agli screen reader (giusta, presente in un altro posto, assente) e ogni tentativo viene annunciato.
- Impostazioni → «Simboli sulle lettere»: puntino = giusta, anello = altro posto, trattino = assente, per non dipendere dai colori.
- Contrasto del testo su tessere e pulsanti ≥ 3:1 in tutti gli stili (chiaro, scuro, alto contrasto); script di verifica in `scripts/` del progetto di lavoro.

## Anteprima

`?anteprima` (solo prima del 1° gennaio 2027): statistiche di prova separate e marcate come tali, e pulsante «Nuova partita di prova» per cambiare parola senza aspettare mezzanotte. Nel gioco ufficiale il pulsante non esiste.

## Consolidamento 1.0 (2 gennaio 2027)

- Le lettere non ancora inviate vengono registrate immediatamente in un piccolo diario di sessione per scheda, anche se il browser non esegue gli eventi di uscita, e replicate in locale dopo 120 ms (o subito in uscita, cambio modalità e standby), separate dalla partita conclusa e dall'infinita. Identità e righe confermate impediscono il ripristino su una partita diversa. Non entrano nei backup JSON v2. Le due schede non sovrascrivono i progressi confermati; a parità di partita/righe la bozza più recente è quella ripristinata.
- In Europe/Rome la rivelazione in corso può concludersi prima del cambio pagina. L'infinita non viene interrotta. Verifica anche al ritorno dal background o dalla cache di navigazione.
- Prefetch delle definizioni solo se supportato, senza eseguirle durante la digitazione; caricamento reale al risultato. Callback tardive ignorate se cambia la partita.
- Backup con nome datato, anteprima dell'unione e conferma; annullare o scegliere un file non valido non modifica i progressi.
- Oltre 750 battute uniche, 20 argomenti e oltre 400 parole associate; le battute sulla parola giocata non svelano nulla sulla soluzione. Il peperoncino alterna reazioni contestuali e casuali; scelte rare 20% se presenti, sacchetti per gruppo e memoria locale delle ultime 40 battute. La battuta finale resta coerente col risultato.
- Test aggiuntivi: `node tests/consolidamento.cjs`.
