/* Le battute del peperoncino (volgari di proposito). "Inferno completo": pool originali + espansione contestuale 1.0.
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

/* Espansione 1.0: dialoghi locali, situazioni e argomenti. Nessuna risposta usa una soluzione non rivelata. */
(function(q){
  var extra = {
  "corta": [
    "Il conto alla rovescia è partito da cinque. E ti sei fermato prima.",
    "Una parola a metà non è una strategia, è una bozza.",
    "Invio non fa miracoli, finisci di scrivere!",
    "Manca il resto. Lo devo ordinare su internet?",
    "Cinque caratteri, non un assaggio.",
    "Il dizionario non accetta trailer.",
    "Aggiungi le lettere mancanti, porca miseria.",
    "Mi hai servito una pizza senza metà impasto."
  ],
  "inesistente": [
    "Questa parola l'hai trovata in un sogno febbrile?",
    "Bella invenzione, peccato che non sia italiano.",
    "Non siamo a un concorso di neologismi.",
    "Il dizionario ha appena sbattuto la porta.",
    "Quello era un tentativo o il nome di un alieno?",
    "La fantasia c'è. La parola no.",
    "Ottima password. Pessima parola.",
    "Nemmeno il mio vocabolario infernale riconosce sta roba.",
    "Prova a consultare l'italiano, non la cabala.",
    "Il correttore automatico si è dimesso.",
    "Non hai perso un tentativo, solo un briciolo di dignità.",
    "Parola respinta. Vatti a fare un caffè."
  ],
  "zero": [
    "Cinque lettere, zero contatti. Che prestazione.",
    "Sei riuscito a evitare ogni singola lettera. Talento oscuro.",
    "Un deserto di cerchi tristi.",
    "Cazzo, hai trovato il nulla cosmico.",
    "Almeno abbiamo eliminato qualcosa, eh.",
    "La griglia è più fredda delle mie mani.",
    "Colpo a vuoto, ma almeno hai sparato.",
    "Cinque missili e tutti nel mare."
  ],
  "una": [
    "Una! Facciamole una festa di compleanno.",
    "Un piccolo germoglio nel deserto.",
    "Una lettera superstite. Proteggila.",
    "Hai acceso un fiammifero, non un incendio.",
    "Poca roba, però è un inizio.",
    "Una lettera sola e già mi sento ottimista. Che strazio."
  ],
  "furioso": [
    "Il mio gambo sta prendendo fuoco dalla rabbia.",
    "Questa griglia mi sta facendo venire l'acidità.",
    "Non so se ridere o lanciare il telefono.",
    "Ma come cazzo ci sei arrivato?",
    "Mi hai fatto bruciare pure il cervello.",
    "Se mi vedi fumare non è un effetto grafico."
  ],
  "smorfia": [
    "Ehhh. Non è il tuo capolavoro.",
    "La faccia parla da sola.",
    "Qualcosa si muove, forse il pavimento.",
    "Siamo nel limbo delle parole.",
    "La mia espressione? Meritatissima.",
    "Non è una tragedia, ma il teatro ce l'abbiamo."
  ],
  "neutro": [
    "La pentola è sul fuoco, vediamo che esce.",
    "Stiamo raccogliendo pezzi.",
    "Non male. Neanche bene. Avanti.",
    "Un passo alla volta, mica una maratona al contrario.",
    "C'è del materiale su cui lavorare.",
    "Ho visto di peggio. E di meglio, cazzo.",
    "La griglia comincia ad avere una forma.",
    "È il momento di usare quello che hai scoperto."
  ],
  "contento": [
    "Finalmente sento odore di vittoria.",
    "Oh! Il cervello ha acceso la luce.",
    "Ora sì che scaldiamo la stanza.",
    "Mi stai quasi rendendo orgoglioso.",
    "Questa è una mossa con un po' di sale.",
    "Il fuoco prende bene, continua così.",
    "Ecco, adesso ragioniamo.",
    "Non montarti la testa, ma bel colpo."
  ],
  "quasi": [
    "Una lettera fa tutta questa differenza. Che bastarda.",
    "Ci siamo. Non inciampare sulla soglia.",
    "Manca un tassello, non demolire il puzzle.",
    "L'ultima lettera è una zanzara nell'orecchio.",
    "Non farmi morire a un passo dalla gloria.",
    "La vittoria è dietro l'angolo, non andare in senso opposto.",
    "Ancora una piccola fiammata!",
    "Quattro al loro posto. Fai respirare il cervello."
  ],
  "anagramma": [
    "Tutti gli ingredienti giusti, ricetta sbagliata.",
    "Hai fatto il puzzle, poi l'hai rovesciato.",
    "Le lettere ci sono tutte: ordina quella cazzo di stanza.",
    "Cinque ospiti seduti ai posti sbagliati.",
    "Il dizionario ti chiede solo di cambiare disposizione.",
    "La soluzione non vuole una lavatrice, vuole ordine."
  ],
  "ultima": [
    "Un ultimo colpo. Fai che conti.",
    "Niente fretta: hai una sola cartuccia.",
    "Ora o mai più, e io ho il fiatone.",
    "Prima di premere Invio, rileggi.",
    "Ultimo giro, cervello al volante.",
    "Il sipario si chiude dopo questa.",
    "Non buttare l'ultima fiche a caso.",
    "Cazzo, che tensione!"
  ],
  "vittoria": [
    "La griglia brucia e stavolta è una buona notizia.",
    "Hai messo in riga pure il diavolo.",
    "Applausi dal girone dei peperoncini.",
    "È ufficiale: oggi mi hai stupito.",
    "Il dizionario alza bandiera bianca.",
    "Questo telefono merita una standing ovation.",
    "Bella, cazzo! Salva il momento.",
    "Un brindisi alla materia grigia."
  ],
  "vittoria1": [
    "Ma che diavolo, la matematica protesta.",
    "Una parola, un colpo, sipario.",
    "Hai appena saltato tutto lo spettacolo.",
    "Non ho neanche fatto in tempo ad arrabbiarmi.",
    "Cazzo, che entrata in scena.",
    "Hai sparato e hai centrato il bersaglio al primo giro."
  ],
  "vittoria3": [
    "Pulito, rapido e senza troppi danni.",
    "Un piccolo capolavoro di efficienza.",
    "Hai tenuto a bada il caos.",
    "Eh, qui c'è metodo, non soltanto culo.",
    "Me la sono goduta. Complimenti."
  ],
  "vittoria5": [
    "Una bella sudata e finalmente la pace.",
    "Hai arrancato, ma sei arrivato intero.",
    "Il lieto fine dopo tutti quei colpi di scena.",
    "Sono ancora vivo, grazie al cazzo.",
    "Niente male dopo tutta questa fatica."
  ],
  "vittoria6": [
    "L'ultimo secondo del film e spari il colpo giusto.",
    "Mi hai tolto dieci anni di vita, ma hai vinto.",
    "Salvato dal gong, bastardello.",
    "Avevo già preparato il necrologio.",
    "Sei entrato dalla finestra e hai vinto comunque."
  ],
  "sconfitta": [
    "La griglia ha vinto questa battaglia, non la guerra.",
    "Oggi mi hai arrostito dalla parte sbagliata.",
    "Sei giri di giostra e torni a casa senza premio.",
    "Il dizionario si prende il punto. Domani rivincita.",
    "La soluzione era lì, a guardare questo disastro.",
    "Mi sento un peperoncino sott'olio da quarant'anni.",
    "Che figura di merda. Ma il mondo non finisce qui.",
    "La prossima volta rimettiamo tutto a fuoco.",
    "Raccogliamo i cocci, o almeno le lettere.",
    "Vado a piangere in una padella."
  ],
  "troll": [
    "Ho un gambo, non una laurea in pazienza.",
    "Il mio hobby? Giudicare le tue cinque lettere.",
    "Sei venuto a chiedere aiuto a un ortaggio?",
    "Se mi tocchi ancora ti mando il conto.",
    "La mia consulenza costa una pizza.",
    "Io brucio, tu scrivi. Ognuno il suo lavoro.",
    "Non sono un biscotto della fortuna, cazzo.",
    "Mi sto facendo un curriculum da critico letterario.",
    "La fotosintesi non mi ha preparato a questo.",
    "Ho studiato il dizionario per poterti insultare con precisione.",
    "Se ti serve un suggerimento: pensa. Gratis.",
    "Non ti darò la soluzione neanche in cambio di una birra.",
    "Il sarcasmo è il mio fertilizzante.",
    "Ho delle opinioni su quella strategia. Troppe.",
    "Non ho mani eppure vorrei applaudirti. A volte.",
    "Ti guardo attraverso lo schermo. Male, di solito.",
    "La tastiera non morde. Io forse.",
    "Non sono ChatGPT, sono un peperoncino con problemi d'umore.",
    "Chi mi ha programmato mi ha dato il fuoco, non la diplomazia.",
    "Sto rivalutando le mie scelte di vita."
  ],
  "inizio": [
    "Una griglia fresca, nessuna tragedia ancora.",
    "Apri le danze con cinque lettere.",
    "La prima mossa è tutta tua, capo.",
    "Vediamo cosa hai in testa oggi.",
    "Il silenzio prima della tempesta.",
    "La tastiera è pronta. Io pure."
  ],
  "infinita": [
    "Un'altra parola, un'altra possibilità di stupirmi.",
    "Questo inferno non ha un orario di chiusura.",
    "Il nastro delle parole non si ferma.",
    "Torna in cucina, si ricomincia.",
    "Le fiamme sono ancora accese.",
    "Vai, fammi rimangiare quello che ho detto prima."
  ],
  "eggClick": [
    "Ehi! Sono un peperoncino, mica un antistress.",
    "Non mi stai facendo il solletico, mi stai rompendo il cazzo.",
    "Mi hai schiacciato più di un pulsante dell'ascensore.",
    "Fammi respirare, disgraziato."
  ],
  "eggIdle": [
    "Ho messo il cervello in modalità risparmio energetico.",
    "Zzz… le lettere sono andate a dormire.",
    "Sveglia… no, anzi, altri cinque minuti.",
    "Mi sono addormentato aspettando l'illuminazione."
  ],
  "eggWake": [
    "Oh! Credevo fossimo in pensione.",
    "Tornato? Riaccendi sta dannata griglia.",
    "Ehi, finalmente si muove qualcosa.",
    "Mi hai interrotto un sogno bellissimo."
  ],
  "eggNight": [
    "A quest'ora perfino il dizionario sbadiglia.",
    "Siamo solo noi due e il buio. Magnifico.",
    "La notte è lunga, ma la parola è sempre di cinque lettere.",
    "Buonanotte al sonno, a quanto pare."
  ],
  "eggWall": [
    "Mi sentite lì fuori? Ho una lamentela.",
    "Ho bussato allo schermo, non al tuo cervello.",
    "Piccola pausa pubblicitaria: no, non vendo niente.",
    "Il quarto muro è fatto di peperoncino fresco."
  ]
};
  Object.keys(extra).forEach(function(k){q[k]=(q[k]||[]).concat(extra[k]);});
  q.situazioni = {
  "ripetuta": [
    "Questa l'avevi già giocata. Il tempo non cambia i colori.",
    "Sei affezionato a quella parola, eh?",
    "La seconda identica non è una seconda opinione.",
    "Déjà-vu. E non è magia.",
    "Hai premuto replay sul tentativo, non sulla soluzione.",
    "Lo stesso piatto, la stessa cottura."
  ],
  "accento": [
    "Ah, quella mezza tessera! Guarda bene l'accento.",
    "L'accento è quel piccolo bastardo che fa la differenza.",
    "Una vocale col cappellino: la griglia te lo sta dicendo.",
    "La punteggiatura della vita. Stavolta è proprio una lettera.",
    "Occhio alla vocale bicolore, non è un errore grafico.",
    "Non snobbare quel mezzo colore."
  ],
  "rimonta": [
    "Aspetta, aspetta! Che salto in avanti!",
    "Dalle ceneri al fuoco in un tentativo.",
    "È questa la rimonta che volevo vedere.",
    "Il cervello ha finalmente cambiato marcia.",
    "Porca miseria, ora sì!",
    "Ecco il colpo di scena della partita."
  ],
  "passoIndietro": [
    "E quelle lettere al posto giusto della riga precedente?",
    "Se passi dal caldo al freddo mi viene il raffreddore.",
    "Un passo indietro. Può essere strategia, spero.",
    "Hai cambiato strada. Vediamo se ne valeva la pena.",
    "La griglia si è raffreddata un po'.",
    "Non buttare via tutto quello che avevi scoperto."
  ],
  "stallo": [
    "Stessi colori in quantità, altro tentativo. Siamo in un loop?",
    "La temperatura non si muove.",
    "Serve un cambio di strategia, amico mio.",
    "Non hai peggiorato, ma neanche risolto.",
    "La pentola bolle sempre allo stesso modo.",
    "Smettiamo di girare in tondo?"
  ],
  "apertura": [
    "Primo giro fatto, ora abbiamo qualche informazione.",
    "Dalla griglia vuota alla prima pista.",
    "Ecco la prima carta sul tavolo.",
    "Il primo colpo è sempre un esperimento.",
    "Abbiamo rotto il ghiaccio.",
    "L'avventura è ufficialmente cominciata."
  ],
  "doppie": [
    "Una lettera ripetuta. Il dizionario ama i gemelli.",
    "Con le doppie, ogni posizione conta.",
    "Hai portato i rinforzi alla stessa lettera.",
    "Due copie dello stesso carattere: una scelta strategica.",
    "Le lettere in coppia non sempre fanno squadra.",
    "Occhio alle ripetizioni: i colori fanno i conti."
  ]
};
  q.argomenti = [
  {
    "words": [
      "pizza",
      "pasta",
      "penne",
      "sughi",
      "salsa",
      "aglio",
      "olive",
      "oliva",
      "pesto",
      "forno",
      "torte",
      "torta",
      "ramen",
      "sushi",
      "kebab",
      "fetta",
      "fette",
      "carne",
      "carni",
      "sarde",
      "fresa",
      "cacio",
      "latte",
      "menta",
      "cacao",
      "crema",
      "dolci",
      "miele",
      "speck",
      "bacon",
      "burro",
      "toast",
      "cocco",
      "zuppa",
      "creme"
    ],
    "lines": [
      "Adesso mi hai fatto venire fame. Con un po' di peperoncino, ovviamente.",
      "Il menù è ottimo. Ma siamo qui per le parole.",
      "In cucina ti seguirei. Nel dizionario, vediamo.",
      "Mi stai cucinando una partita o una cena?",
      "Il mio sogno è finire sulla pizza, non su questa griglia."
    ]
  },
  {
    "words": [
      "birra",
      "drink",
      "caffè",
      "caffe",
      "acqua",
      "succo",
      "vodka",
      "amaro",
      "sidro",
      "tazze",
      "tazza",
      "sorso",
      "sorsi",
      "birre"
    ],
    "lines": [
      "Da bere? Finalmente un argomento interessante.",
      "Una pausa al bar ci starebbe, ma prima la parola.",
      "Brindiamo quando vinci. Non prima.",
      "Mi immergo solo nell'olio, grazie.",
      "Non versarmi da bere sulla tastiera, cazzo."
    ]
  },
  {
    "words": [
      "gatto",
      "gatta",
      "tigre",
      "leone",
      "lince",
      "zebra",
      "cervo",
      "renna",
      "capra",
      "asino",
      "volpe",
      "gazza",
      "talpa",
      "trota",
      "pesce",
      "mosca",
      "vespa",
      "ragno",
      "verme",
      "serpe",
      "cagna",
      "cagne",
      "daini",
      "daino",
      "cervi",
      "capre",
      "asini",
      "ratti",
      "ratto",
      "rospi",
      "rospo",
      "orche",
      "ghiro",
      "ghiri",
      "lucci",
      "corvi",
      "corvo",
      "falco",
      "merlo",
      "merli",
      "polpo",
      "polpi",
      "tonno",
      "tonni"
    ],
    "lines": [
      "Un animale! Il mio habitat è il girone infernale.",
      "La tua griglia sembra uno zoo linguistico.",
      "Quella bestia ha cinque lettere? Bene, continuiamo.",
      "Io sono un peperoncino, non un veterinario.",
      "Non tirarmi fuori un bestiario quando ti serve una parola."
    ]
  },
  {
    "words": [
      "cuore",
      "amore",
      "bacio",
      "bacia",
      "sposa",
      "sposo",
      "nozze",
      "dolce",
      "amica",
      "amico",
      "amici",
      "mamme",
      "mamma",
      "padre",
      "madre",
      "figli",
      "baciò",
      "amate",
      "amato",
      "amati",
      "amori",
      "sposi",
      "spose"
    ],
    "lines": [
      "Che tenero. Io sono comunque corrosivo.",
      "Un momento romantico interrotto da cinque lettere.",
      "Cuoricini? Il mio è fatto di capsaicina.",
      "Mi commuovo, poi torno subito a insultare la griglia.",
      "Non confondere il gioco con una dichiarazione d'amore."
    ]
  },
  {
    "words": [
      "fuoco",
      "caldo",
      "calda",
      "brace",
      "caldi",
      "calde",
      "ardea",
      "fumai",
      "braci",
      "torce"
    ],
    "lines": [
      "Finalmente una cosa che conosco: il caldo.",
      "Il fuoco è casa mia, il dizionario è il mio incubo.",
      "Questa parola mi scalda il gambo.",
      "Brucia, baby. Ma non bruciarti i tentativi.",
      "Fiamme e peperoncino: ottimo abbinamento."
    ]
  },
  {
    "words": [
      "brina",
      "piove",
      "tuono",
      "vento",
      "ombre",
      "ombra",
      "raggi",
      "notte",
      "cielo",
      "gelai",
      "nuvol",
      "venti"
    ],
    "lines": [
      "Che tempo fa nel tuo cervello?",
      "Io preferisco caldo tropicale, grazie.",
      "Il bollettino meteo della griglia è imprevedibile.",
      "Non ho bisogno di un ombrello: ho il gambo.",
      "La temperatura qui cambia a ogni tentativo."
    ]
  },
  {
    "words": [
      "treno",
      "aereo",
      "mezzi",
      "ruote",
      "ruota",
      "carro",
      "sosta",
      "porto",
      "barca",
      "guida",
      "treni",
      "carri",
      "tappa",
      "tappe",
      "soste",
      "rotte",
      "rotta",
      "ponte",
      "ponti",
      "freni",
      "freno",
      "aerei",
      "guido",
      "guidò"
    ],
    "lines": [
      "Dove stai andando con quella parola?",
      "Non prendere la tangenziale della lingua italiana.",
      "Allaccia le cinture, si continua.",
      "Il navigatore ha ricalcolato il percorso.",
      "Niente traffico: solo cinque caratteri."
    ]
  },
  {
    "words": [
      "maree",
      "monte",
      "monti",
      "costa",
      "isola",
      "fiume",
      "laghi",
      "bosco",
      "prato",
      "verde",
      "sassi",
      "sasso",
      "valle",
      "valli",
      "isole",
      "coste",
      "prati",
      "campi",
      "campo",
      "fiori",
      "fiore",
      "abete",
      "abeti",
      "selva",
      "selve",
      "zolle",
      "zolla"
    ],
    "lines": [
      "Che panorama! Peccato che io viva in un cerchio.",
      "Stai facendo un'escursione nel vocabolario.",
      "Un po' di natura mi fa bene al gambo.",
      "Mi porti a fare una gita o giochiamo?",
      "La griglia è la nostra cartina."
    ]
  },
  {
    "words": [
      "soldi",
      "borsa",
      "banca",
      "conto",
      "conti",
      "paghe",
      "ricco",
      "ricca",
      "lusso",
      "gemma",
      "borse",
      "pagai",
      "paghi",
      "costo",
      "costi",
      "spese",
      "tassa",
      "tasse",
      "mutuo",
      "mutui",
      "saldi",
      "saldo"
    ],
    "lines": [
      "Non accetto tangenti per la soluzione.",
      "Il budget di questa partita è sei tentativi.",
      "Mi pagano in battute, che destino.",
      "Neanche con una valigia di soldi ti dico la parola.",
      "Investi i prossimi tentativi con giudizio."
    ]
  },
  {
    "words": [
      "libro",
      "testi",
      "testo",
      "carta",
      "penna",
      "firma",
      "segno",
      "frase",
      "verbo",
      "copie",
      "prosa",
      "libri",
      "carte",
      "frasi",
      "verbi",
      "trama",
      "trame",
      "versi",
      "verso",
      "opere",
      "opera",
      "righi",
      "righe",
      "firme",
      "segni",
      "lessi",
      "legge",
      "leggi",
      "letta",
      "letti"
    ],
    "lines": [
      "Oh, cultura! Il dizionario si sente osservato.",
      "Un critico letterario a forma di peperoncino.",
      "Niente romanzi, oggi bastano cinque lettere.",
      "Questa è letteratura concentrata.",
      "La punteggiatura la lasciamo fuori."
    ]
  },
  {
    "words": [
      "calci",
      "sport",
      "rugby",
      "derby",
      "palla",
      "palle",
      "salto",
      "salta",
      "salti",
      "corse",
      "pugni",
      "pugno",
      "sfida",
      "sfide",
      "lotta",
      "lotte",
      "piste",
      "corre"
    ],
    "lines": [
      "Cronometro mentale alla mano, campione!",
      "Il campionato delle parole è ancora aperto.",
      "Non fischio il fallo, ma registro il tentativo.",
      "La griglia non è un campo da calcio.",
      "Tifosi infernali sugli spalti."
    ]
  },
  {
    "words": [
      "sogno",
      "sogni",
      "sogna",
      "sonno",
      "dormi",
      "ninna",
      "relax",
      "calma",
      "calmo",
      "calmi",
      "calme",
      "pausa",
      "pause",
      "oziai",
      "dormo",
      "dormì",
      "dorme"
    ],
    "lines": [
      "Il relax è per quelli che hanno già vinto.",
      "Un pisolino? Dopo, se mi sopravvivi.",
      "Io dormo soltanto quando sparisci.",
      "Rilassa il cervello, ma non spegnerlo.",
      "Modalità riposo non è modalità soluzione."
    ]
  },
  {
    "words": [
      "morte",
      "morto",
      "morta",
      "morti",
      "paura",
      "ansia",
      "folle",
      "tomba",
      "tombe",
      "paure",
      "ansie",
      "urlai",
      "fobia",
      "fobie",
      "tetro",
      "tetra",
      "tetri",
      "tetre"
    ],
    "lines": [
      "L'inferno è il mio quartiere, non mi spaventi.",
      "Che atmosfera cupa. Mi piace il dramma.",
      "Halloween si è presentato in anticipo.",
      "Niente paura, è solo un gioco.",
      "La suspense è servita."
    ]
  },
  {
    "words": [
      "canto",
      "canti",
      "canta",
      "suona",
      "suoni",
      "suono",
      "piano",
      "viola",
      "ritmo",
      "ritmi",
      "ballo",
      "balli",
      "balla",
      "danze",
      "danza",
      "danzi",
      "brano",
      "brani",
      "banda",
      "bande",
      "acuto",
      "acuti",
      "acute"
    ],
    "lines": [
      "Mi stai dedicando una canzone?",
      "Il ritmo è cinque lettere per volta.",
      "Niente assolo di peperoncino, grazie.",
      "La griglia non è un pianoforte.",
      "Un po' di musica e un po' di logica."
    ]
  },
  {
    "words": [
      "rosso",
      "rossa",
      "grigi",
      "rossi",
      "rosse",
      "verdi",
      "grige",
      "viole",
      "bruni",
      "bruno",
      "bruna",
      "brune",
      "beige",
      "color",
      "tinta",
      "tinte",
      "tinto",
      "tinti"
    ],
    "lines": [
      "Colori! Almeno su questo schermo ce ne intendiamo.",
      "Il colore giusto è quello della griglia, non quello che scrivi.",
      "Mi vuoi dipingere? Ti avverto, sono piccante.",
      "Una tavolozza di cinque lettere.",
      "Il designer sarebbe fiero, forse."
    ]
  },
  {
    "words": [
      "ferro",
      "legno",
      "marmo",
      "vetro",
      "ferri",
      "legni",
      "marmi",
      "vetri",
      "gessi",
      "gesso",
      "cuoio",
      "pelle",
      "pelli"
    ],
    "lines": [
      "Materiali da costruzione? Non demolire la griglia.",
      "Stiamo facendo bricolage linguistico.",
      "Mi servirebbe un martello per certe strategie.",
      "Costruisci la parola un pezzo alla volta.",
      "Non lanciare sassi allo schermo."
    ]
  },
  {
    "words": [
      "sedia",
      "sedie",
      "porte",
      "porta",
      "bagno",
      "bagni",
      "scala",
      "scale",
      "tende",
      "tenda",
      "tetto",
      "tetti",
      "atrio",
      "atrii"
    ],
    "lines": [
      "Nella casa del peperoncino c'è sempre una cucina.",
      "Mi stai arredando un appartamento?",
      "Controlla tutte le stanze del dizionario.",
      "Questa griglia non ha bisogno di mobili.",
      "Cinque lettere e una casa tutta tua."
    ]
  },
  {
    "words": [
      "testa",
      "dente",
      "denti",
      "occhi",
      "bocca",
      "bocce",
      "piedi",
      "piede",
      "fiato",
      "teste",
      "volto",
      "volti",
      "mento",
      "menti",
      "polso",
      "polsi",
      "petto",
      "petti",
      "dorsi",
      "dorso",
      "cosce",
      "ossei",
      "ossea"
    ],
    "lines": [
      "Anatomia del giocatore disperato.",
      "Mi chiedi una mano? Non ne ho.",
      "Io ho soltanto il gambo, fai tu.",
      "Non sforzarti troppo: respira e ragiona.",
      "Il cervello è l'organo che ci serve."
    ]
  },
  {
    "words": [
      "furbo",
      "furba",
      "genio",
      "scemo",
      "scema",
      "matta",
      "pazzo",
      "pazza",
      "pirla",
      "bravo",
      "brava",
      "furbi",
      "furbe",
      "scemi",
      "sceme",
      "matti",
      "matte",
      "pazzi",
      "pazze",
      "bravi",
      "brave",
      "genia",
      "tonto",
      "tonta",
      "tonti",
      "buffo",
      "buffa",
      "buffi",
      "buffe"
    ],
    "lines": [
      "Hai dato un giudizio sul giocatore o sulla mascotte?",
      "Non mi provocare, cinque lettere bastano.",
      "Non farti troppo gli complimenti.",
      "Questa parola ha un tono molto personale.",
      "Sei tu il protagonista di questa commedia."
    ]
  },
  {
    "words": [
      "robot",
      "pixel",
      "modem",
      "mouse",
      "touch",
      "video",
      "emoji",
      "gioco",
      "gioca",
      "gioia",
      "giocò",
      "audio",
      "linka",
      "linki",
      "linko",
      "linkò",
      "click",
      "laser",
      "radio",
      "disco"
    ],
    "lines": [
      "Oh, tecnologia! Io sono un ortaggio digitale.",
      "Nessun algoritmo ti salva dalla prossima mossa.",
      "Zero server, molto peperoncino.",
      "Mi hanno programmato per avere pazienza. Non ci sono riusciti.",
      "Quanto è strano vivere dentro uno schermo."
    ]
  }
];
  var specific = {
  "caffè": [
    "Caffè? Triplo, se devi concentrarti.",
    "Sì, un espresso ci vuole. Per entrambi."
  ],
  "acqua": [
    "Acqua? Non serve a spegnere un peperoncino.",
    "Portami del latte, altro che acqua."
  ],
  "pasta": [
    "Aglio, olio e il sottoscritto. Ora sì.",
    "La pasta si gira, le parole si ragionano."
  ],
  "gatto": [
    "Miao. Non sono un gatto, smetti di accarezzarmi.",
    "Il gatto ha nove vite, tu sei tentativi."
  ],
  "leone": [
    "Ruggisci quanto vuoi, qui comando io.",
    "Il re della savana ha cinque lettere, perfetto."
  ],
  "treno": [
    "Attenzione al binario cinque: parte la prossima parola.",
    "Biglietto acquistato. Destinazione: dizionario."
  ],
  "cuore": [
    "Mi hai spezzato il cuore: sono solo un peperoncino.",
    "Il cuore batte, la griglia aspetta."
  ],
  "sogno": [
    "Un sogno in cinque lettere. Torna tra noi.",
    "Speriamo non diventi un incubo."
  ],
  "sasso": [
    "Un sasso nella griglia. Non lanciarlo a me.",
    "Sei duro come un sasso, eh."
  ],
  "fuoco": [
    "Mi hai evocato? Sono qui.",
    "Finalmente parli la mia lingua: brucia!"
  ],
  "puzza": [
    "Non sono io, giuro.",
    "Apri una finestra. Anzi, non quella del browser."
  ],
  "palle": [
    "Le mie sono virtuali, le tue non so.",
    "Ma proprio quelle dovevi scrivere?"
  ],
  "cacca": [
    "Scatologia livello asilo. Meraviglioso.",
    "Momento infantile approvato."
  ],
  "piano": [
    "Piano piano, una lettera dopo l'altra.",
    "Non ho detto di andare lentamente, ho detto di pensare."
  ],
  "libro": [
    "Cinque lettere e mille pagine, ottimo.",
    "Consiglio il capitolo: come giocare senza farmi incazzare."
  ],
  "robot": [
    "Beep boop. Io per fortuna ho più personalità.",
    "Non sono un robot educato, questo è evidente."
  ],
  "bacio": [
    "Un bacio? Almeno un po' di rispetto per la capsaicina.",
    "Occhio: baciando un peperoncino poi brucia."
  ],
  "notte": [
    "I peperoncini non dormono mai. Quasi.",
    "Che atmosfera da film infernale."
  ],
  "torta": [
    "Una fetta anche a me, grazie.",
    "Torta piccante, idea orribile o geniale?"
  ],
  "tigre": [
    "Ruggito o miagolio? Vediamo il prossimo tentativo.",
    "La griglia non è una giungla, per ora."
  ],
  "pesce": [
    "Un pesce fuor d'acqua o una parola fuori posto?",
    "Io non nuoto, galleggio nell'olio."
  ],
  "amico": [
    "Amici sì, complici no. Non ti passo la soluzione.",
    "Un amico vero ti dice quando stai facendo una cazzata."
  ],
  "banca": [
    "Il credito massimo è di sei tentativi.",
    "Non concedo mutui sulle lettere."
  ],
  "caldo": [
    "La mia temperatura preferita.",
    "Scotta, eh? E non ho ancora iniziato."
  ],
  "corsa": [
    "Non stiamo facendo i cento metri.",
    "Corri pure, ma leggi la griglia."
  ],
  "pizza": [
    "Prosciutto, funghi e me. Grazie.",
    "Se ordini pizza senza peperoncino, chiudiamo qua."
  ],
  "merda": [
    "Una recensione sintetica. Cinque stelle?",
    "Perché stai descrivendo proprio la situazione?"
  ],
  "cazzo": [
    "Il mio intercalare ufficiale. Hai gusto.",
    "Un classico della lingua italiana, a modo suo."
  ],
  "troll": [
    "Senti chi parla. Io ho un diploma in materia.",
    "Il troll ufficiale del sito sono io."
  ],
  "relax": [
    "Sì, respira. Io faccio il casino.",
    "Rilassamento per te, lavoro per me."
  ],
  "paura": [
    "Non temere la griglia, temi il mio sarcasmo.",
    "Il coraggio è premere Invio dopo aver ragionato."
  ],
  "verde": [
    "Il verde mi ricorda il gambo.",
    "Il colore della speranza. O del pesto."
  ],
  "rosso": [
    "Il mio colore, ovviamente.",
    "Rosso come la rabbia, come il peperoncino."
  ],
  "latte": [
    "Ottimo contro il piccante. Pessimo come combustibile.",
    "Una bevanda di sicurezza in questo inferno."
  ],
  "vento": [
    "Se tira vento, tieni fermo il dizionario.",
    "Non so da dove venga quel soffio, ma mi spettina il gambo."
  ],
  "tuono": [
    "Il cielo ha commentato il tentativo.",
    "Che rumore, cazzo. Mi hai fatto saltare."
  ],
  "tazza": [
    "Appoggia la tazza e pensa.",
    "Una tazza di caffè, grazie."
  ],
  "occhi": [
    "Occhi sulla griglia!",
    "Ne ho due e li uso per giudicarti."
  ]
};
  Object.keys(specific).forEach(function(k){var a=q.parole[k]||(q.parole[k]=[[],[]]);a[0]=a[0].concat(specific[k]);});
  var rare = {
  "reazione": [
    "Il mio analista mi ha consigliato di smettere con i giochi di parole.",
    "Se questa strategia fosse una salsa, la butterei nel lavandino.",
    "La tua griglia sembra una riunione di condominio all'inferno."
  ],
  "troll": [
    "Ho fatto un patto col diavolo per avere pazienza. Mi ha chiesto il reso.",
    "Il mio contratto non prevedeva tutta questa ginnastica mentale.",
    "Sono un ortaggio con una crisi esistenziale e un vocabolario indecente."
  ],
  "tema": [
    "La tua associazione di idee ha appena fatto saltare il mio termostato.",
    "Il dizionario è diventato un episodio di una serie stranissima.",
    "Quest'argomento meriterebbe un film. Noi abbiamo soltanto sei tentativi."
  ],
  "situazione": [
    "Le mie antenne infernali hanno registrato un cambiamento di strategia.",
    "Ho appena aggiornato il dossier mentale su questa partita.",
    "La griglia ha una trama più complicata di quanto mi aspettassi."
  ]
};
  Object.keys(rare).forEach(function(k){q.rare[k]=(q.rare[k]||[]).concat(rare[k]);});
})(window.PARLYTA_QUIPS);
