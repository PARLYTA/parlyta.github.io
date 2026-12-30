/* Le battute del peperoncino (volgari di proposito). "Inferno completo": 217 ordinarie + 48 rare.
   Per ogni occasione: 80% una frase ordinaria, 20% una rara (se esiste). Le frasi brevi stanno meglio nel fumetto.
   Un elenco = una situazione; aggiungi o togli frasi a piacere. */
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
    "Anche un pirla saprebbe contare. Cinque!",
    "Cinque lettere, coglione. Non cinque lauree.",
    "Finisci 'sta cazzo di parola!",
    "Ti devo pure insegnare a contare?",
    "Hai già esaurito i neuroni?",
    "Porca puttana, ne mancano ancora!",
    "Cinque lettere. Persino un criceto ci arriverebbe.",
    "Ma che cazzo premi Invio a fare?",
    "Completa la parola, testa di cazzo."
  ],
  // la parola non è nel dizionario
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
    "Figlio di puttana, che roba hai digitato?",
    "Questa parola esiste solo nella tua testa di cazzo.",
    "Hai appena cagato sulla lingua italiana.",
    "Il dizionario ti denuncia.",
    "Dante si sta rivoltando nella tomba, coglione.",
    "Hai sbattuto la faccia sulla tastiera?",
    "Nemmeno ubriaco accetterei questa merda.",
    "L'hai inventata mentre cagavi?",
    "Non è italiano. È un ictus grammaticale.",
    "Ma che cazzo di lingua parli?",
    "Questo non è PARLYTA, è un'offesa all'alfabeto."
  ],
  // nessuna lettera presente nella soluzione
  zero: [
    "Zero! Hai sbagliato tutto, complimenti, coglione.",
    "Pezzo di merda, almeno una lettera!",
    "Cinque lettere, cinque cazzate.",
    "Hai la precisione di un ubriaco al cesso.",
    "Ma quanto cazzo fai schifo?",
    "Il tuo cervello è in manutenzione?",
    "Porca puttana, che disastro.",
    "Per essere così scarso ci vuole talento.",
    "Sei più inutile di un peperoncino dolce.",
    "Madonna che sega.",
    "Nemmeno una lettera. Stronzo, sei impressionante.",
    "Se questo era il tuo piano, siamo nella merda."
  ],
  // esattamente una lettera presente, al posto giusto oppure altrove
  una: [
    "Una lettera. Non ti montare il cazzo.",
    "Poco meglio di un tentativo di merda.",
    "Dai, cazzo, almeno ci stai provando.",
    "Un neurone si è svegliato. Miracolo.",
    "Hai acceso una candela in un mare di merda.",
    "Continua, coglione, forse ne usciamo.",
    "Non festeggiare, fai ancora abbastanza schifo."
  ],
  // reazione furiosa generica, compatibile anche con zero o una lettera
  furioso: [
    "Ma che cazzo hai scritto?!",
    "Porca troia, ma sei serio?",
    "Che schifo di tentativo, stronzo!",
    "Neanche a caso facevi peggio, testa di cazzo.",
    "Vaffanculo, mi stai spegnendo la fiamma!",
    "Così mi spegni, figlio di puttana!",
    "Ci stai prendendo per il culo?",
    "Sei lontano come la luna, cretino.",
    "Che minchia, ma le leggi le regole?",
    "Ma sei scemo o ti ci metti d'impegno?",
    "Quanto sei imbecille, mamma mia."
  ],
  // punteggio basso, S = 2*C + P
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
  // tiepido, punteggio intermedio
  neutro: [
    "Mmh, tiepidino. Non mi scaldo mica.",
    "Così così. Dai che puoi fare di meglio, cretino.",
    "Né carne né pesce, come la tua strategia.",
    "Mah. Di questo passo facciamo notte, coglione.",
    "Ci siamo un po'… ma anche no.",
    "Mediocre. Come sempre, testa di cazzo.",
    "Ti muovi, ma poco. Che palle.",
    "Un po' di fuoco, ma tu sei un lumino.",
    "Boh, sufficiente. Non un cazzo di più.",
    "Oh, finalmente una cosa sensata!",
    "Non male per una testa di cazzo.",
    "Comincio a pensare che tu non sia completamente rincoglionito.",
    "Finalmente il cervello ha smesso di scoreggiare.",
    "Dai, che forse non sei un caso umano.",
    "Porca troia, stiamo facendo progressi!"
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
  // 4 lettere al posto giusto
  quasi: [
    "Cazzo, c'eri quasi! Una lettera, UNA!",
    "Porca troia, ci sei quasi!!",
    "Una lettera sola, fai uno sforzo, imbecille!",
    "Quasi! Ma 'quasi' non vale un cazzo.",
    "Ti manca un niente, minchia!",
    "Brucia! Una e hai vinto, testa di cazzo!",
    "Che rabbia, era lì! Dai, cazzone!",
    "Dai, stronzo, ci sei quasi!",
    "Non mandare tutto a puttane proprio adesso.",
    "Mi stai facendo sudare, bastardo.",
    "Ora usa quel cazzo di cervello.",
    "Ci sei quasi. Non fare il coglione.",
    "Porca miseria, mi stai facendo sperare.",
    "Se sbagli adesso sei un fenomeno della coglionaggine."
  ],
  // tutte le lettere presenti, nessuna al posto giusto
  anagramma: [
    "Lettere giuste, ordine di merda!",
    "Tutte le lettere, ma le hai mischiate, genio.",
    "Anagramma! Rimettile in fila, pirla.",
    "Le lettere ci sono, il cervello un po' meno.",
    "Hai tutti gli ingredienti, ma che casino, scemo."
  ],
  // dopo il quinto tentativo valido non risolto, in alternativa alla reazione
  ultima: [
    "Ultima possibilità, testa di cazzo.",
    "O la va o te ne vai affanculo.",
    "Non fare altre cazzate.",
    "Hai un ultimo tentativo per salvare la tua dignità.",
    "Concentrati, coglione. È il momento della verità.",
    "È tutto nelle tue mani. E questo mi preoccupa parecchio."
  ],
  // vittoria generica, in aggiunta alle frasi specifiche del numero di tentativi
  vittoria: [
    "Porca puttana, ce l'hai fatta!",
    "Bravo, bastardo. Mi hai fregato.",
    "Vaffanculo. Hai vinto.",
    "Ma guarda 'sto stronzo quanto è bravo!",
    "Complimenti, pezzo di merda!",
    "Oggi i coglioni del mondo hanno un nuovo campione.",
    "Ti odio. Ma tanto di cappello.",
    "Non pensavo fossi capace. Giuro.",
    "Hai vinto. Adesso levati dal cazzo.",
    "Cristo, oggi sei insopportabilmente bravo."
  ],
  // vittoria al primo tentativo
  vittoria1: [
    "AL PRIMO COLPO?! Culo o hai barato, stronzo?",
    "Porca troia, al primo tentativo!",
    "Sei un mostro. O hai sbirciato, figlio di puttana.",
    "Prima botta! Incredibile, cazzo!",
    "Che culo della madonna!",
    "Al primo?! Ma vaffanculo!",
    "Sei un genio o hai un culo spropositato?",
    "Brutto bastardo, non mi hai nemmeno fatto giocare!",
    "Porca troia, mi hai spento subito."
  ],
  // vittoria al secondo o terzo tentativo
  vittoria3: [
    "Porca troia che culo!",
    "Bravo, ce l'hai fatta. Quasi non ci credo.",
    "Piccantissimo! Bella, stronzo!",
    "Che fenomeno… o che fortuna.",
    "Ottimo, cazzo!",
    "Hai fatto fuoco, bastardo!"
  ],
  // vittoria al quarto o quinto tentativo
  vittoria5: [
    "Ce l'hai fatta, bravo. Che fatica, però!",
    "Finalmente, cazzo!",
    "Ok, onesto. Non brillante, coglione.",
    "Giusta! Ci hai messo una vita.",
    "Vabbè, vittoria è vittoria. Pirla."
  ],
  // vittoria al sesto tentativo
  vittoria6: [
    "All'ultimo respiro, porca troia!",
    "Ti stavo già dando per perso, cazzo!",
    "Che culo galattico!",
    "Per un pelo, coglione fortunato.",
    "Mi hai fatto venire un infarto, stronzo!",
    "Hai salvato il culo per un pelo.",
    "Stavi per fare una figura di merda colossale.",
    "Che cazzo di sofferenza. Però hai vinto.",
    "Non so se farti i complimenti o mandarti affanculo.",
    "Mi hai fatto sudare anche le palle."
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
    "Fai schifo, figlio di puttana. Ci vediamo domani.",
    "Sei riuscito a far morire un peperoncino. Coglione.",
    "Sei tentativi buttati nel cesso.",
    "Oggi hai fatto ufficialmente cagare.",
    "Chiudi tutto. È meglio per entrambi.",
    "Una prestazione di merda. Ma proprio di merda.",
    "Mi hai rotto il cazzo e pure il cuore.",
    "Mi vergogno di averti conosciuto.",
    "Torna domani, disastro ambulante.",
    "La parola del giorno era più intelligente di te.",
    "Vaffanculo. Ci vediamo domani."
  ],
  // tocchi la mascotte e risponde con una battuta troll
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
    "Un aiutino? Chiedilo a un altro, figlio di puttana.",
    "Che cazzo vuoi?",
    "Non mi toccare.",
    "Gioca, coglione.",
    "Non sono un Tamagotchi, stronzo.",
    "Hai finito di rompermi il cazzo?",
    "Non ti do suggerimenti. Attaccati.",
    "Togli quelle cazzo di dita.",
    "Sono un peperoncino, mica il tuo psicologo."
  ],
  // tocchi la mascotte prima del primo tentativo
  inizio: [
    "Che cazzo aspetti? Scrivi una parola!",
    "Muoviti, che il fuoco si spegne!",
    "Forza, spremi quel cervello, se ce l'hai.",
    "Prima parola… e sbagliala pure, stronzo.",
    "Dai, fai vedere cosa sai fare, coglione.",
    "Non stare lì a guardare. Scrivi, pirla!"
  ],
  // modalita' infinita: nuova parola (non nel file delle battute, aggiunte per questa modalita')
  infinita: [
    "Ancora? Sei matto. Ma si va!",
    "Qui non si finisce mai, pirla. Scrivi!",
    "Nuova parola, nuovo fuoco. Muoviti!",
    "Infinito, baby. Accendiamo la miccia!",
    "Non ti basta mai, eh? Mi piaci. Dai!",
    "Un'altra? Va bene, ma poi non lamentarti."
  ],
  // easter egg: troppi clic sul peperoncino (10 in pochi secondi)
  eggClick: [
    "Basta! Mi stai consumando la buccia, cazzo!",
    "Dieci clic? Ma che cazzo ti ho fatto?",
    "Smettila o ti mollo una fiammata in faccia!",
    "Sono un peperoncino, non un bottone, coglione!",
    "Ancora? Ho la nausea, stronzo!",
    "Ti sembro un giocattolo? Vaffanculo!",
    "Vuoi una scottatura? Continua pure, pirla.",
    "Che palle! Giocati la parola, invece di rompermi!"
  ],
  // easter egg: nessuno tocca niente per tre minuti, il peperoncino si addormenta
  eggIdle: [
    "Zzz… sveglia me quando ti decidi… Zzz…",
    "Zzz… cinque lettere… Zzz… che noia…",
    "Zzz… ronf… Zzz…",
    "Mi addormento qui. Svegliami se ti viene un'idea.",
    "Zzz… sto sognando una parola migliore della tua… Zzz…"
  ],
  // easter egg: il peperoncino si sveglia al primo tocco o tasto
  eggWake: [
    "Eh? Ero sveglio! Ero… concentrato!",
    "Finalmente! Mi era venuto il muschio sul culo.",
    "Oh, sei vivo. Pensavo fossi morto.",
    "Che botta di sonno. Dai, scrivi!",
    "Mmh? Non stavo dormendo. Stavo riposando i peperoncini."
  ],
  // easter egg: di notte (mezzanotte-cinque), una volta a sessione
  eggNight: [
    "Ma non dormi, cazzo? È notte fonda!",
    "A quest'ora i peperoncini decenti dormono. Tu no.",
    "Insonne anche tu? Allora giochiamo, dai.",
    "Notte fonda e tu qui a cercare parole. Che vita di merda.",
    "Domani avrai due occhiaie così. Ma almeno hai la parola.",
    "Io sono un peperoncino, non ho sonno. E tu?"
  ],
  // easter egg: quarta parete (rarissima, solo come animazione speciale)
  eggWall: [
    "Sì, dico a te che mi guardi. Ti vedo, sai?",
    "Ehi tu, oltre lo schermo! Ti ho beccato!",
    "Bussare al vetro serve a poco, ma ci provo.",
    "Non fare finta di niente: ti sto guardando."
  ],
  // battute rare (20%% delle volte, per ciascuna occasione)
  rare: {
    corta: [
      "Hai premuto Invio col buco del culo?",
      "Il quinto carattere è rimasto nelle tue mutande.",
      "Nemmeno una scoreggia lasci a metà, coglione.",
      "Porca puttana, anche un culo ha due chiappe intere."
    ],
    inesistente: [
      "Ti sei pulito il culo con l'alfabeto?",
      "La Crusca ha appena cagato un mattone.",
      "Hai fatto un clistere all'italiano. Complimenti.",
      "Questa parola è un merdone di cinque lettere."
    ],
    zero: [
      "Che raffica di merda. Non ne hai presa una.",
      "Il buco del culo ha più intuito di te.",
      "Cinque lettere nel cesso. E tu pure, stronzo.",
      "Hai appena inventato il fallimento in cinque atti."
    ],
    una: [
      "Una lettera. Il resto l'hai cagato a spruzzo?",
      "Un miracolo di merda: almeno una l'hai presa.",
      "Il tuo neurone superstite si merita la pensione.",
      "Hai pescato una lettera dal culo. Che spettacolo."
    ],
    reazione: [
      "Stai cucinando una frittata di cazzate.",
      "Il fuoco c'è. La materia grigia scarseggia.",
      "Ho visto scoregge con un piano più intelligente.",
      "Siamo a metà strada tra un genio e una latrina."
    ],
    quasi: [
      "Una lettera, o ti fotte la legge di Murphy.",
      "Un centimetro dalla gloria, un pelo dalla merda.",
      "La vittoria ti sta fissando il culo. Muoviti!",
      "Se la mandi in vacca ora, sei arte contemporanea."
    ],
    anagramma: [
      "Cinque lettere esatte, una stronzata in fila.",
      "Hai messo il dizionario in una centrifuga.",
      "Tutte presenti. Ordine da esplosione di diarrea.",
      "Un cazzo di puzzle montato con le chiappe."
    ],
    ultima: [
      "Ultima cartuccia, coglione. Non spararla a caso.",
      "Non firmare la tua condanna alla figura di merda.",
      "Un solo colpo. O trionfi o diventi concime.",
      "È l'ultimo giro prima del funerale dei neuroni."
    ],
    vittoria: [
      "Vaffanculo, capolavoro di stronzo!",
      "Hai vinto. Adesso incornicia quel culo.",
      "Oggi perfino il tuo culo ha un dottorato.",
      "Il demonio stesso si inchina a 'sto cazzo di genio."
    ],
    sconfitta: [
      "Mi hai trasformato in cenere e bestemmie.",
      "Congratulazioni: sei il re delle figure di merda.",
      "Qui giace un peperoncino ucciso dalle cazzate.",
      "La tua strategia è un buco nero di stronzate."
    ],
    troll: [
      "Non sono il pulsante per accendere il tuo cervello.",
      "Mi tocchi più di quanto tocchi il dizionario.",
      "Mi stai rompendo il cazzo a livello professionale.",
      "Ti regalo un indizio: smettila di grattarmi il culo."
    ],
    inizio: [
      "Se non scrivi, mi cresce la muffa sul culo.",
      "Muovi quelle dita del cazzo, stiamo invecchiando.",
      "Apri le danze, campione di cazzate.",
      "Spero che almeno il primo tentativo non sia una merda."
    ],
    eggClick: [
      "Ancora un clic e ti infilo il gambo dove non batte il sole!",
      "Dieci dita, zero cervello: ti stai grattando i coglioni sul mio petto."
    ],
    eggIdle: [
      "Zzz… ho appena sognato che indovinavi al primo colpo… Zzz… che incubo…"
    ],
    eggWake: [
      "Mi hai svegliato con la grazia di una scoreggia in chiesa."
    ],
    eggNight: [
      "Alle tre di notte anche le parole fanno schifo. Vai a letto, cazzone."
    ],
    eggWall: [
      "Ho appena rotto la quarta parete. Il regista mi deve un aumento."
    ]
  },
  // easter egg: battute sulle parole giocate (solo parole valide e MAI la soluzione, valutate dopo il tentativo; non anticipano indizi).
  // [ ordinarie (80%), rare (20%) ]
  parole: {
    cazzo: [["Hai scritto CAZZO. Il tuo vocabolario è commovente.", "Sì, anche io lo dico spesso. Ma non è la parola del giorno."], ["Cazzo, eh? Almeno sei sincero."]],
    merda: [["MERDA. Hai riassunto la partita meglio di me.", "Autocritica, finalmente."], ["Merda di tentativo o tentativo di merda?"]],
    palle: [["Mi stai rompendo le palle, e le palle non ce l'ho nemmeno.", "Palle? Che c'entrano le palle col fuoco?"], ["Hai le palle, ma il cervello dov'è?"]],
    cacca: [["CACCA. Hai cinque anni o cosa?", "Che maturità. Applausi."], ["Cacca! Il tuo contributo alla lingua italiana."]],
    pippa: [["PIPPA? Giochi a Parlyta o a cosa?", "Bel tentativo da pippa."], ["Pippa: il tuo unico hobby, a quanto pare."]],
    rutto: [["RUTTO. Educazione zero, mi piaci.", "Scusati col dizionario, maleducato."], ["Un rutto di parola, e io ci sto."]],
    puzza: [["PUZZA. Hai aperto una finestra mentale?", "Qui puzza di tentativo disperato."], ["Puzza di fallimento, ma almeno è onesto."]],
    tette: [["TETTE. Concentrati sul gioco, pervertito.", "Occhi sullo schermo, porcellone."], ["Tette? Il pensiero fisso non aiuta."]],
    sesso: [["SESSO. Sempre lì col cervello, eh?", "Almeno la parola è nel dizionario. Complimenti."], ["Sesso? Chiedilo a qualcun altro, io sono un peperoncino."]],
    pirla: [["PIRLA. Ti stai descrivendo da solo?", "Un autoritratto in cinque lettere."], ["Pirla sarai tu. Ah no, l'hai scritto tu."]],
    pizza: [["PIZZA! Ora ho fame, cazzo.", "Con l'ananas? Ti denuncio."], ["Pizza e peperoncino: il matrimonio perfetto."]],
    birra: [["BIRRA. Gioco a sorsi? Ti capisco.", "Brindo con te. Ma la parola è un'altra."], ["Birra a quest'ora? Mi piaci."]],
    amore: [["AMORE. Mi stai dichiarando qualcosa?", "Amore, sì, ma il fuoco viene prima."], ["Che romantico. Ma la parola è un'altra, cuore."]],
    fuoco: [["FUOCO! Sei sulla mia lunghezza d'onda, ma non è lei.", "Fuoco, sì. Ma non quello giusto."], ["Fuoco! Mi hai fatto venire la pelle d'oca. Di peperoncino."]],
    chili: [["CHILI. Parli del mio cugino americano?", "Chili: ottimo, ma non basta."], ["Chili? Siamo parenti lontani."]],
    aglio: [["AGLIO. Olio e peperoncino ti servono, non l'aglio.", "Aglio? Mi stai preparando una pasta?"], ["Aglio, olio e… cervello, che manca."]]
  }
};
