# Parlyta

La parola italiana del giorno, in sei tentativi. Stessa parola per tutti, si cambia a mezzanotte.
Sito statico (HTML + JavaScript), nessun server: gira su GitHub Pages.

## Regole di Parlyta

- Parole di 5 lettere. Modalità principale: la parola del giorno. Dopo la partita si può continuare con la **modalità infinita** (vedi sotto).
- Le lettere accentate `à è ì ò ù` sono lettere a sé (*città* ≠ *citta*). Da tastiera fisica anche `é í á ó ú` valgono come `è ì à ò ù`. A fine partita la parola compare con l'accento corretto.
- Ogni soluzione ha una definizione, mostrata a fine partita. Per le forme (plurali, femminili, voci verbali) la definizione dice di quale parola sono e che cosa significa quella parola. Le parole il cui significato non era verificabile non sono tra le soluzioni (restano accettate come tentativi).
- Animazioni: nelle impostazioni si scelgono *Attive* (predefinito), *Sistema* (segue l'impostazione del dispositivo) o *Spente*.
- Tastiera classica: Invio a sinistra e Canc a destra della riga `z x c v b n m`, sotto la riga con le lettere accentate.
- La condivisione dei risultati usa lo stesso formato di Par🇮🇹le: `PARL🌶️TA nº N • X/6` + riga vuota + griglia di emoji (il peperoncino sostituisce la Y).

## Modalità infinita

Finita la parola del giorno compare «Continua a giocare» (con l'icona dell'infinito): parole a caso, una dopo l'altra, senza fine. **Senza aver finito la parola del giorno l'infinita non si apre.** Dalla barra in alto («← Parola del giorno») o dalle statistiche si torna sempre alla parola del giorno; la partita infinita resta salvata.
- Ordine diverso per ogni dispositivo (seme casuale), mai in sequenza con la parola del giorno e senza le parole dei prossimi 400 giorni (non si anticipa nulla).
- Statistiche e serie proprie («Statistiche ∞», «Serie infinita»), separate da quelle giornaliere. Non si condivide: nell'infinita i tasti «Condividi» e «Immagine» non ci sono.
- Si torna alla parola del giorno dalla schermata finale. Chiudendo e riaprendo la pagina si riprende da dove si era.

## Tensione di gioco
L'**alone ai bordi dello schermo** (impostazione «Alone ai bordi»: Auto, Leggero, Intenso, Spento) cambia con la partita: caldo con 2 tentativi rimasti, più acceso con 3 lettere giuste, dorato e a colori del tema quando manca una sola lettera, rosso al panico dell'ultimo tentativo, rosso e oro all'ultima chance. Su telefono (Auto) è leggero e senza fascio rotante.


- Accanto a ogni riga c'è un peperoncino-termometro che prende il colore del peperoncino della mascotte (blu = lontano, rosso = caldissimo).
- All'ultimo tentativo l'alone ai bordi batte come un cuore, la rivelazione delle lettere rallenta e l'ultima tessera trema prima di girarsi. Scintille dalle tessere giuste.
- Vittoria: pioggia di tutti i peperoncini colorati.

## Peperoncino e grafica

- Il peperoncino sostituisce il vecchio termometro: cambia faccia in base a quanto ci si avvicina (`img/*.webp`, 6 stati) e commenta con un fumetto. Toccandolo si ottiene una battuta (a volte un suggerimento... a modo suo).
- Il logotipo è un SVG inline in `index.html`; icone e manifest in `img/` e `manifest.webmanifest`.
- 8 stili (Tramonto è quello iniziale), ciascuno chiaro e scuro, più alto contrasto. Font Fraunces in `fonts/`.
- Sfondo: pattern a macchie vettoriale (`bg/macchie.svg`, tracciato dal disegno originale, che è anche in `bg/macchie-originale.svg`). È usato come maschera CSS riempita col gradiente del tema, quindi i colori sono quelli di ogni stile e resta nitido a qualsiasi risoluzione. L'intensità è `--deco-op` nei blocchi dei temi in `style.css`.
- Tastiera: i quattro stati dei tasti (non usato, assente, giusto ma al posto sbagliato, corretto) hanno colori dedicati (`--k-*`, in fondo a `style.css`), calcolati per essere ben distinti in tutti i temi, chiaro/scuro e alto contrasto.
- Schermi ad alta risoluzione: il peperoncino è a 512 px; il layout si ingrandisce da solo su monitor QHD/4K (variabile `--s`) e ha misure dedicate per i tablet.

## Suoni
Sono **spenti di default**. Si attivano dall'interruttore "Suoni" nelle impostazioni. Sono sintetizzati nel browser (Web Audio): nessun file audio. Finché l'interruttore è spento non viene creato nemmeno il motore audio. Il file è `sound.js`.

## Serie, fiamma e immagine da condividere
- La **fiamma della serie** ha 10 colori, dal giallo al viola (1, 3, 5, 7, 10, 14, 21, 30, 50 e 100 giorni di fila). Il numero sta dentro la fiamma; su PC larghi è accanto al logo, su telefono e tablet è un piccolo badge sul trofeo. Se ieri hai vinto e oggi non hai ancora giocato, è attenuata. Se salti un giorno sparisce.
- Alle serie di 3, 7, 14, 30, 50 e 100 giorni compare un avviso.
- Durante la rivelazione la **mascotte reagisce a ogni tessera**: salta se è giusta, tentenna se è in un altro posto, fa una smorfia se è assente.
- In fondo alla partita, il pulsante **Immagine** crea una carta 1080×1350 (logo, esito, pallini colorati, serie). Non contiene le lettere, quindi non svela la parola. Su telefono si apre il menu di condivisione, su PC il file viene scaricato.

## Progressi su più dispositivi
Il sito non ha server né account: i progressi stanno nel browser. Per portarli altrove: **Impostazioni → Esporta progressi** scarica un file `parlyta-progressi.json`; sull'altro dispositivo **Importa progressi** lo carica. I progressi si **uniscono**: per ogni giorno vince il risultato migliore, la serie si ricalcola dallo storico e la partita di oggi viene presa solo se è la stessa parola ed è più avanti. Il file della prova e quello ufficiale non si mescolano.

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

Le parole provengono da dizionari liberi: Wikizionario italiano e inglese (CC BY-SA 4.0), dizionario italiano di LibreOffice (GPL 3).
Le definizioni vengono dal Wikizionario, rielaborate in redazione; alcune sono scritte a mano (nel gioco compaiono come «redazionali» o «con adattamenti redazionali»).

## Licenza

Codice e dati sono distribuiti con licenza GPL 3 (file `LICENSE`).
Le definizioni derivate dal Wikizionario restano sotto CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.it); fonte: https://it.wiktionary.org/.

## Accessibilità

- Le finestre bloccano il Tab (la pagina sotto è inerte), Esc le chiude e il focus torna al pulsante che le ha aperte.
- Tessere e tasti dichiarano lo stato agli screen reader (giusta, presente in un altro posto, assente) e ogni tentativo viene annunciato.
- Impostazioni → «Simboli sulle lettere»: puntino = giusta, anello = altro posto, trattino = assente, per non dipendere dai colori.
- Contrasto del testo su tessere e pulsanti ≥ 3:1 in tutti gli stili (chiaro, scuro, alto contrasto); script di verifica in `scripts/` del progetto di lavoro.

## Anteprima

`?anteprima` (solo prima del 1° gennaio 2027): statistiche di prova separate e marcate come tali, e pulsante «Nuova partita di prova» per cambiare parola senza aspettare mezzanotte. Nel gioco ufficiale il pulsante non esiste.
