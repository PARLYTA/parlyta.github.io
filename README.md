# Parlyta

La parola italiana del giorno, in sei tentativi. Stessa parola per tutti, si cambia a mezzanotte.
Sito statico (HTML + JavaScript), nessun server: gira su GitHub Pages.

## Regole di Parlyta

- Parole di 5 lettere, una sola modalità: la parola del giorno.
- Le lettere accentate `à è ì ò ù` sono lettere a sé (*città* ≠ *citta*). Da tastiera fisica anche `é í á ó ú` valgono come `è ì à ò ù`. A fine partita la parola compare con l'accento corretto.
- Ogni soluzione ha una definizione, mostrata a fine partita.
- Nei giorni di festa la parola è a tema (`data/themes.js`; Pasqua e feste mobili sono calcolate).
- La condivisione dei risultati usa lo stesso formato di Par🇮🇹le: `Parlyta n°N X/6` + griglia di emoji.

## Come funziona la parola del giorno

`data/answers.js` contiene le soluzioni in un ordine fisso (mescolato una volta per tutte con un seme).
Il giorno n° 1 è il 28/12/2026. Il numero del giorno si calcola con il calendario (non con le ore), quindi
**non ha il problema dell'ora legale** che salta o ripete una parola due volte l'anno nel vecchio sito.
Le parole a tema hanno la precedenza sulla parola ordinaria e non sono nella rotazione ordinaria.

## Dati

| File | Contenuto |
|---|---|
| `data/answers.js` | soluzioni in ordine (offuscate leggermente, non cifrate) |
| `data/valid.js` | parole accettate come tentativi |
| `data/defs.js` | definizioni delle soluzioni (caricate solo a fine partita) |
| `data/themes.js` | parole a tema e forme corrette con accento acuto |

Le parole provengono da dizionari liberi: Wikizionario italiano e inglese (CC BY-SA 4.0), dizionario italiano di LibreOffice (GPL 3).
Le definizioni sono quelle del Wikizionario, tranne alcune scritte a mano (segnalate come «redazionali» nel gioco).

## Licenza

Codice e dati sono distribuiti con licenza GPL 3 (file `LICENSE`).
Le definizioni derivate dal Wikizionario restano sotto CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.it); fonte: https://it.wiktionary.org/.
