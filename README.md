# Parlyta

La parola italiana del giorno, in sei tentativi. Stessa parola per tutti, si cambia a mezzanotte.
Sito statico (HTML + JavaScript), nessun server: gira su GitHub Pages.

## Regole di Parlyta

- Parole di 5 lettere, una sola modalità: la parola del giorno.
- Le lettere accentate `à è ì ò ù` sono lettere a sé (*città* ≠ *citta*). Da tastiera fisica anche `é í á ó ú` valgono come `è ì à ò ù`. A fine partita la parola compare con l'accento corretto.
- Ogni soluzione ha una definizione, mostrata a fine partita. Per le forme (plurali, femminili, voci verbali) la definizione dice di quale parola sono e che cosa significa quella parola. Le parole il cui significato non era verificabile non sono tra le soluzioni (restano accettate come tentativi).
- Animazioni: nelle impostazioni si scelgono *Attive* (predefinito), *Sistema* (segue l'impostazione del dispositivo) o *Spente*.
- Tastiera classica: Invio a sinistra e Canc a destra della riga `z x c v b n m`, sotto la riga con le lettere accentate.
- La condivisione dei risultati usa lo stesso formato di Par🇮🇹le: `Parlyta n°N X/6` + griglia di emoji.

## Peperoncino e grafica

- Il peperoncino sostituisce il vecchio termometro: cambia faccia in base a quanto ci si avvicina (`img/*.webp`, 6 stati) e commenta con un fumetto. Toccandolo si ottiene una battuta (a volte un suggerimento... a modo suo).
- Il logotipo è un SVG inline in `index.html`; icone e manifest in `img/` e `manifest.webmanifest`.
- 8 stili (Tramonto è quello iniziale), ciascuno chiaro e scuro, più alto contrasto. Font Fraunces in `fonts/`.
- Sfondo: pattern a macchie vettoriale (`bg/macchie.svg`, tracciato dal disegno originale, che è anche in `bg/macchie-originale.svg`). È usato come maschera CSS riempita col gradiente del tema, quindi i colori sono quelli di ogni stile e resta nitido a qualsiasi risoluzione. L'intensità è `--deco-op` nei blocchi dei temi in `style.css`.
- Tastiera: i quattro stati dei tasti (non usato, assente, giusto ma al posto sbagliato, corretto) hanno colori dedicati (`--k-*`, in fondo a `style.css`), calcolati per essere ben distinti in tutti i temi, chiaro/scuro e alto contrasto.
- Schermi ad alta risoluzione: il peperoncino è a 512 px; il layout si ingrandisce da solo su monitor QHD/4K (variabile `--s`) e ha misure dedicate per i tablet.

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
| `data/battute.js` | le frasi del peperoncino (fumetto): errori, reazioni, vittoria, sconfitta, tocchi. Si modificano a mano: una frase per riga, tra virgolette |

Le parole provengono da dizionari liberi: Wikizionario italiano e inglese (CC BY-SA 4.0), dizionario italiano di LibreOffice (GPL 3).
Le definizioni vengono dal Wikizionario, rielaborate in redazione; alcune sono scritte a mano (nel gioco compaiono come «redazionali» o «con adattamenti redazionali»).

## Licenza

Codice e dati sono distribuiti con licenza GPL 3 (file `LICENSE`).
Le definizioni derivate dal Wikizionario restano sotto CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.it); fonte: https://it.wiktionary.org/.
