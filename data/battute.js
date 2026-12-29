/* Le battute del peperoncino (volgari di proposito). Ogni elenco e' una situazione: aggiungi o togli frasi a piacere.
   Le frasi brevi stanno meglio nel fumetto: meglio restare sotto i 55 caratteri. */
window.PARLYTA_QUIPS = {
  // premi Invio con meno di 5 lettere
  corta: [
    "Che cazzo fai? Mancano delle lettere!",
    "Cinque lettere, genio. CINQUE.",
    "Sai contare fino a cinque, testa di cazzo?",
    "Parola incompleta, coglione. Finiscila!",
    "Invio prima di finire? Ma sei scemo?",
    "Non quattro, non tre. CINQUE, stronzo!",
    "Completa sta cazzo di parola!",
    "Hai fretta, cretino? Mancano lettere.",
    "Anche un pirla saprebbe contare. Cinque!"
  ],
  // la parola non e' nel dizionario
  inesistente: [
    "Ma che minchia scrivi? Non esiste!",
    "Questa parola non esiste, analfabeta!",
    "Ma che lingua parli? Non è italiano!",
    "Te la sei inventata, eh? Stronzo.",
    "Dizionario? Questo sconosciuto, cretino.",
    "Non la conosco. E io sono piccante, non stupido.",
    "Che cazzata hai scritto? Non esiste!",
    "Parola inventata. Torna a scuola, pirla!",
    "Ma ti sembra una parola, testa di cazzo?",
    "Non esiste, coglione. Rileggi prima di scrivere.",
    "Scrivi come cammini: a cazzo di cane.",
    "Figlio di puttana, che roba hai digitato?"
  ],
  // dopo il tentativo: nessuna o quasi nessuna lettera
  furioso: [
    "Ma che cazzo hai scritto?!",
    "Zero! Hai sbagliato tutto, complimenti, coglione.",
    "Porca troia, ma sei serio?",
    "Che schifo di tentativo, stronzo!",
    "Neanche a caso facevi peggio, testa di cazzo.",
    "Vaffanculo, mi stai spegnendo la fiamma!",
    "Così mi spegni, figlio di puttana!",
    "Ci stai prendendo per il culo?",
    "Sei lontano come la luna, cretino.",
    "Che minchia, ma le leggi le regole?",
    "Ma sei scemo o ti ci metti d'impegno?",
    "Quanto sei imbecille, mamma mia.",
    "Pezzo di merda, almeno una lettera!"
  ],
  // poche lettere giuste
  smorfia: [
    "Uffa, che freddo… cambia strada.",
    "Qualcosa c'è, ma è poca roba, cazzone.",
    "Non ci siamo proprio, eh, rincoglionito?",
    "Fa freddo, cazzo. Riprova!",
    "Qua si gela, porca miseria!",
    "Ancora lontani, deficiente.",
    "Che roba mediocre, dai, stronzo!",
    "Pensa un po' prima di scrivere, pirla.",
    "Brrr… sei una frana, lo sai?",
    "Ma vaffanculo, che freddo che fai."
  ],
  // tiepido
  neutro: [
    "Mmh, tiepidino. Non mi scaldo mica.",
    "Così così. Dai che puoi fare di meglio, cretino.",
    "Né carne né pesce, come la tua strategia.",
    "Mah. Di questo passo facciamo notte, coglione.",
    "Ci siamo un po'… ma anche no.",
    "Mediocre. Come sempre, testa di cazzo.",
    "Ti muovi, ma poco. Che palle.",
    "Un po' di fuoco, ma tu sei un lumino.",
    "Boh, sufficiente. Non un cazzo di più."
  ],
  // abbastanza caldo
  contento: [
    "Oh, cazzo, ci siamo quasi!",
    "Mi sto scaldando, bastardo!",
    "Bel tentativo, finalmente, eh!",
    "Porca troia, che fiuto!",
    "Sento odore di fuoco. Continua!",
    "Ma allora non sei così scemo!",
    "Così sì, stronzo. Spingi!",
    "Caldo, caldissimo… quasi.",
    "Minchia, stavolta ci hai preso gusto!"
  ],
  // 4 lettere giuste su 5
  quasi: [
    "Cazzo, c'eri quasi! Una lettera, UNA!",
    "Porca troia, ci sei quasi!!",
    "Una lettera sola, fai uno sforzo, imbecille!",
    "Quasi! Ma 'quasi' non vale un cazzo.",
    "Ti manca un niente, minchia!",
    "Brucia! Una e hai vinto, testa di cazzo!",
    "Che rabbia, era lì! Dai, cazzone!"
  ],
  // tutte le lettere ci sono ma nessuna al posto giusto
  anagramma: [
    "Lettere giuste, ordine di merda!",
    "Tutte le lettere, ma le hai mischiate, genio.",
    "Anagramma! Rimettile in fila, pirla.",
    "Le lettere ci sono, il cervello un po' meno.",
    "Hai tutti gli ingredienti, ma che casino, scemo."
  ],
  // vittoria al primo tentativo
  vittoria1: [
    "AL PRIMO COLPO?! Culo o hai barato, stronzo?",
    "Porca troia, al primo tentativo!",
    "Sei un mostro. O hai sbirciato, figlio di puttana.",
    "Prima botta! Incredibile, cazzo!"
  ],
  // vittoria al 2o o 3o tentativo
  vittoria3: [
    "Porca troia che culo!",
    "Bravo, ce l'hai fatta. Quasi non ci credo.",
    "Piccantissimo! Bella, stronzo!",
    "Che fenomeno… o che fortuna.",
    "Ottimo, cazzo!",
    "Hai fatto fuoco, bastardo!"
  ],
  // vittoria al 4o o 5o
  vittoria5: [
    "Ce l'hai fatta, bravo. Che fatica, però!",
    "Finalmente, cazzo!",
    "Ok, onesto. Non brillante, coglione.",
    "Giusta! Ci hai messo una vita.",
    "Vabbè, vittoria è vittoria. Pirla."
  ],
  // vittoria al 6o
  vittoria6: [
    "All'ultimo respiro, porca troia!",
    "Ti stavo già dando per perso, cazzo!",
    "Che culo galattico!",
    "Per un pelo, coglione fortunato.",
    "Mi hai fatto venire un infarto, stronzo!"
  ],
  // sconfitta
  sconfitta: [
    "Hai perso, che schifo di partita.",
    "Stecchito per colpa tua, stronzo!",
    "Sei un incapace. Ma domani riprovi.",
    "Vaffanculo, mi hai ucciso.",
    "Ma come cazzo hai fatto a perdere?",
    "Che merda di partita. Torna domani.",
    "Sono morto per la tua stupidità, testa di cazzo.",
    "Eh, ti è andata male. Anzi, peggio, cretino.",
    "Fai schifo, figlio di puttana. Ci vediamo domani."
  ],
  // lo tocchi per un aiuto (o per niente): rispondono i troll
  troll: [
    "Un suggerimento? Ficcatelo nel culo, incapace.",
    "Aiuto? Arrangiati, cervello d'acciuga.",
    "Vuoi aiuto? Prova a usare il cervello, coglione.",
    "Suggerimenti? Finiti. Vaffanculo.",
    "Toccami ancora e ti mollo una fiammata.",
    "Sono un peperoncino, non un aiutino. Stronzo.",
    "Ti serve un indizio? A me serve un altro giocatore.",
    "Indizio: usa le lettere giuste. Genio.",
    "Ti aiuto: scrivi la parola esatta. Facile, no?",
    "Smettila di toccarmi, pervertito!",
    "Ho di meglio da fare che aiutare un incapace.",
    "La risposta? Sul dizionario. Non qui, cazzone.",
    "Sono piccante, non Google, pirla.",
    "Mi tocchi per un indizio? Ma vai a cagare.",
    "Ancora tu? Non hai di meglio da fare, testa di cazzo?",
    "Un aiutino? Chiedilo a un altro, figlio di puttana."
  ],
  // lo tocchi prima di aver scritto qualcosa
  inizio: [
    "Che cazzo aspetti? Scrivi una parola!",
    "Muoviti, che il fuoco si spegne!",
    "Forza, spremi quel cervello, se ce l'hai.",
    "Prima parola… e sbagliala pure, stronzo.",
    "Dai, fai vedere cosa sai fare, coglione.",
    "Non stare lì a guardare. Scrivi, pirla!"
  ]
};
