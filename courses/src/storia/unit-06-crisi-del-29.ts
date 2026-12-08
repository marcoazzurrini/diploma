import { explain, recall, topic } from "./build.ts";

const unit = "La crisi del ’29";

/**
 * Unit 6 of the programme: the United States in the Roaring Twenties, the
 * Wall Street crash of 1929, the Great Depression, and Roosevelt's New Deal.
 */
export const crisiDel29 = [
  topic({
    id: "s06.ruggenti",
    items: [
      recall(
        "s06.ruggenti.partito",
        "A quale partito appartengono Harding, Coolidge e Hoover, i presidenti che guidano gli Stati Uniti negli anni Venti?",
        "Partito repubblicano",
        [
          "il Partito repubblicano",
          "repubblicano",
          "repubblicani",
          "i repubblicani",
          "al Partito repubblicano",
        ]
      ),
      recall(
        "s06.ruggenti.isolazionismo",
        "Come si chiama la scelta degli Stati Uniti di tenersi fuori dai problemi politici dell’Europa?",
        "Isolazionismo",
        [
          "l’isolazionismo",
          "politica isolazionista",
          "la politica isolazionista",
          "isolazionista",
        ]
      ),
      recall(
        "s06.ruggenti.way",
        "Con quale espressione inglese si indica lo stile di vita americano fondato sul benessere e sui consumi?",
        "American way of life",
        ["l’American way of life", "the American way of life", "American way"]
      ),
      recall(
        "s06.ruggenti.lindbergh",
        "Chi compie nel 1927 il primo volo in solitaria senza scalo attraverso l’Atlantico?",
        "Charles Lindbergh",
        ["Lindbergh", "Charles A. Lindbergh", "Charles Augustus Lindbergh"]
      ),
      recall(
        "s06.ruggenti.jazz",
        "Quale genere musicale, nato dalla cultura afroamericana, dà il nome agli anni Venti americani?",
        "Jazz",
        ["il jazz", "musica jazz", "la musica jazz"]
      ),
      recall(
        "s06.ruggenti.hollywood",
        "Quale località degli Stati Uniti diventa negli anni Venti la capitale mondiale del cinema?",
        "Hollywood",
        ["a Hollywood"]
      ),
      explain(
        "s06.ruggenti.cosa",
        "Che cosa sono gli «anni ruggenti»?",
        "Sono gli anni Venti negli Stati Uniti, un decennio di forte crescita economica e di ottimismo. Dopo la Prima guerra mondiale gli Stati Uniti sono la prima potenza economica del mondo. La produzione in serie abbassa i prezzi: automobili, radio ed elettrodomestici entrano nelle case della classe media, spesso comprati a rate. Nasce l’American way of life, con il cinema di Hollywood, il jazz e i grattacieli. I governi repubblicani lasciano libere le imprese e scelgono l’isolazionismo. Ma il benessere non raggiunge tutti.",
        [
          [
            "periodo",
            "Dice che sono gli anni Venti negli Stati Uniti, un periodo di crescita economica e ottimismo",
          ],
          [
            "consumi",
            "Parla dei consumi di massa: automobili, radio o elettrodomestici per la classe media",
          ],
        ],
        [
          [
            "potenza",
            "Ricorda che gli Stati Uniti sono la prima potenza economica dopo la guerra",
          ],
          [
            "politica",
            "Nomina i governi repubblicani, il liberismo o l’isolazionismo",
          ],
          ["cultura", "Nomina il cinema, il jazz o i grattacieli"],
          ["limiti", "Dice che il benessere non riguarda tutti"],
        ]
      ),
    ],
    lesson: [
      "Dalla Prima guerra mondiale gli Stati Uniti escono come la prima potenza economica del mondo. Hanno prestato molto denaro ai paesi europei e vendono in Europa le loro merci. Gli anni Venti sono per loro un decennio di crescita e di ottimismo: gli «anni ruggenti».",
      "In politica estera prevale l’isolazionismo: gli Stati Uniti non vogliono occuparsi dei problemi politici dell’Europa. Non entrano nemmeno nella Società delle Nazioni. Pensano alla propria economia e la proteggono con i dazi, cioè con tasse sulle merci straniere.",
      "Dal 1921 governano presidenti del Partito repubblicano: Harding, Coolidge e poi Hoover. Lasciano libere le grandi imprese e abbassano le tasse ai più ricchi. Fanno poco per distribuire meglio la ricchezza.",
      "Le fabbriche producono in serie, cioè moltissimi pezzi uguali alla catena di montaggio. Così i prezzi scendono. Automobili, radio ed elettrodomestici entrano nelle case della classe media, spesso comprati a rate. Nasce l’American way of life, cioè il «modo di vivere americano», fondato sul benessere e sui consumi.",
      "Gli Stati Uniti diventano un modello anche nella cultura. Hollywood è la capitale mondiale del cinema e le città si riempiono di grattacieli. Il jazz, nato dalla cultura afroamericana, conquista il mondo: si parla di «età del jazz». Nel 1927 Charles Lindbergh vola da New York a Parigi, da solo e senza scalo. È il primo ad attraversare così l’Atlantico.",
    ],
    title: "Gli anni ruggenti negli Stati Uniti",
    unit,
  }),
  topic({
    after: ["s06.ruggenti"],
    id: "s06.ombre",
    items: [
      recall(
        "s06.ombre.proibizionismo",
        "Come si chiama il divieto di produrre e vendere bevande alcoliche negli Stati Uniti?",
        "Proibizionismo",
        ["il proibizionismo"]
      ),
      recall(
        "s06.ombre.abolizione",
        "In che anno viene abolito il proibizionismo negli Stati Uniti?",
        "1933"
      ),
      recall(
        "s06.ombre.capone",
        "Quale gangster domina Chicago grazie al commercio clandestino di alcolici?",
        "Al Capone",
        ["Capone", "Alphonse Capone"]
      ),
      recall(
        "s06.ombre.klan",
        "Quale società segreta razzista, rinata nel 1915, colpisce soprattutto i neri del Sud degli Stati Uniti?",
        "Ku Klux Klan",
        ["il Ku Klux Klan", "Ku-Klux Klan", "Ku-Klux-Klan", "KKK", "il KKK"]
      ),
      recall(
        "s06.ombre.paura",
        "Con quale espressione si indica la paura dei comunisti e degli anarchici che si diffonde negli Stati Uniti dopo la rivoluzione russa?",
        "Paura rossa",
        [
          "la paura rossa",
          "Red Scare",
          "la Red Scare",
          "paura dei rossi",
          "la paura dei rossi",
        ]
      ),
      recall(
        "s06.ombre.sacco",
        "In che anno sono giustiziati gli anarchici italiani Sacco e Vanzetti?",
        "1927"
      ),
      explain(
        "s06.ombre.quali",
        "Quali sono le ombre degli anni ruggenti?",
        "Il benessere riguarda soprattutto la borghesia bianca: operai, contadini, immigrati recenti e afroamericani restano poveri. I neri subiscono la segregazione e le violenze del Ku Klux Klan. Cresce la xenofobia: gli ingressi degli immigrati sono limitati con quote che sfavoriscono l’Europa del Sud. La «paura rossa» colpisce socialisti e anarchici, come mostra il caso di Sacco e Vanzetti, giustiziati nel 1927. Il proibizionismo, infine, arricchisce la criminalità organizzata, che vende alcolici di nascosto.",
        [
          [
            "disuguaglianze",
            "Dice che la ricchezza non raggiunge tutti o che i neri sono discriminati",
          ],
          [
            "intolleranza",
            "Indica almeno un segno di intolleranza: Ku Klux Klan, limiti all’immigrazione o paura dei «rossi»",
          ],
        ],
        [
          [
            "proibizionismo",
            "Dice che il proibizionismo favorisce la criminalità organizzata",
          ],
          ["sacco", "Ricorda il caso di Sacco e Vanzetti"],
          [
            "quote",
            "Ricorda che le quote d’ingresso sfavoriscono gli immigrati dell’Europa del Sud",
          ],
        ]
      ),
    ],
    lesson: [
      "Gli anni ruggenti hanno anche molte ombre. La ricchezza va soprattutto alla borghesia bianca, di origine anglosassone e di religione protestante. Operai, contadini, immigrati recenti e afroamericani restano in gran parte poveri.",
      "Nel 1919 è approvato il proibizionismo, che entra in vigore nel 1920: è vietato produrre e vendere bevande alcoliche. Lo scopo è combattere l’alcolismo. Il risultato è un enorme commercio clandestino, che arricchisce la criminalità organizzata. Gangster come Al Capone, a Chicago, diventano potentissimi. Il divieto viene abolito nel 1933.",
      "I neri subiscono la segregazione razziale, cioè la separazione forzata dai bianchi. In molti Stati sono privati, di fatto, dei diritti civili e politici. Nel 1915 rinasce il Ku Klux Klan, una società segreta razzista. Usa la violenza contro i neri, soprattutto nel Sud, ma anche contro ebrei, cattolici e immigrati.",
      "Cresce la xenofobia, cioè l’ostilità verso gli stranieri. Gli ingressi degli immigrati sono limitati con quote. Le quote favoriscono chi viene dal Nord Europa e sfavoriscono chi viene dall’Europa del Sud, come gli italiani.",
      "Dopo la rivoluzione russa si diffonde anche la «paura rossa», cioè la paura dei comunisti e degli anarchici. Ne sono vittime due immigrati italiani anarchici, Nicola Sacco e Bartolomeo Vanzetti. Sono condannati a morte per omicidio, senza prove certe, in un processo segnato dai pregiudizi. Si dichiarano sempre innocenti. Sono giustiziati nel 1927, tra le proteste di tutto il mondo.",
    ],
    title: "Le ombre degli anni Venti: proibizionismo e intolleranza",
    unit,
  }),
  topic({
    after: ["s06.ruggenti"],
    id: "s06.crollo",
    items: [
      recall(
        "s06.crollo.anno",
        "In che anno crolla la Borsa di Wall Street?",
        "1929",
        ["nel 1929"]
      ),
      recall(
        "s06.crollo.giovedi",
        "Con quale nome è ricordato il 24 ottobre 1929, primo giorno del crollo?",
        "Giovedì nero",
        ["il giovedì nero"]
      ),
      recall(
        "s06.crollo.citta",
        "In quale città si trova la Borsa di Wall Street?",
        "New York",
        ["a New York", "Nuova York"]
      ),
      recall(
        "s06.crollo.sovrapproduzione",
        "Come si chiama la crisi in cui si producono più merci di quante il mercato riesca a comprare?",
        "Crisi di sovrapproduzione",
        [
          "sovrapproduzione",
          "la sovrapproduzione",
          "la crisi di sovrapproduzione",
          "una crisi di sovrapproduzione",
        ]
      ),
      recall(
        "s06.crollo.speculazione",
        "Come si chiama l’operazione di chi compra un titolo solo per rivenderlo a un prezzo più alto?",
        "Speculazione",
        [
          "la speculazione",
          "speculazione finanziaria",
          "la speculazione finanziaria",
          "speculazione in Borsa",
          "la speculazione in Borsa",
          "speculare",
        ]
      ),
      recall(
        "s06.crollo.azioni",
        "Come si chiamano le quote di proprietà di una società che si comprano e si vendono in Borsa?",
        "Azioni",
        [
          "le azioni",
          "azione",
          "un’azione",
          "titoli azionari",
          "i titoli azionari",
        ]
      ),
      explain(
        "s06.crollo.cause",
        "Quali sono le cause della crisi del 1929?",
        "Le cause sono due. La prima è la sovrapproduzione: industria e agricoltura producono più di quanto il mercato possa comprare. I salari sono quasi fermi, la ricchezza è mal distribuita e l’Europa, che si è ripresa, compra meno merci americane. La seconda è la speculazione in Borsa: milioni di americani comprano azioni, spesso con denaro preso in prestito, per rivenderle a un prezzo più alto. I prezzi delle azioni salgono molto più del valore reale delle imprese. Quando la fiducia finisce, tutti vendono e la Borsa crolla.",
        [
          [
            "sovrapproduzione",
            "Dice che si produce più di quanto il mercato riesca a comprare",
          ],
          [
            "speculazione",
            "Dice che in Borsa si specula: si comprano azioni per rivenderle a un prezzo più alto",
          ],
        ],
        [
          [
            "salari",
            "Collega la sovrapproduzione ai salari quasi fermi o alla ricchezza mal distribuita",
          ],
          ["europa", "Ricorda che l’Europa compra meno merci americane"],
          ["debiti", "Dice che molti comprano azioni con denaro prestato"],
        ]
      ),
      explain(
        "s06.crollo.fatti",
        "Che cosa accade a Wall Street nell’ottobre del 1929?",
        "Nell’autunno del 1929 gli investitori cominciano a vendere le azioni e i prezzi scendono. Giovedì 24 ottobre, il «giovedì nero», scoppia il panico: tutti vogliono vendere e nessuno vuole comprare. Il valore delle azioni crolla. Martedì 29 ottobre, il «martedì nero», la caduta è ancora più grave. In poco tempo interi patrimoni sono distrutti. Chi aveva comprato azioni con denaro prestato non può più restituirlo alle banche.",
        [
          [
            "data",
            "Colloca il crollo nell’ottobre 1929 o nomina il giovedì nero (24 ottobre) o il martedì nero (29 ottobre)",
          ],
          [
            "panico",
            "Dice che tutti vendono le azioni insieme e il loro valore crolla",
          ],
        ],
        [
          ["patrimoni", "Dice che i risparmi di molti vanno perduti"],
          [
            "banche",
            "Dice che chi aveva preso prestiti non può restituirli alle banche",
          ],
        ]
      ),
    ],
    lesson: [
      "Negli anni Venti la Borsa di New York, a Wall Street, cresce senza sosta. La Borsa è il mercato dove si comprano e si vendono le azioni, cioè le quote di proprietà delle società. Sempre più americani vi investono i propri risparmi.",
      "Molti comprano azioni solo per rivenderle a un prezzo più alto: è la speculazione. Spesso comprano con denaro preso in prestito dalle banche. Finché tutti comprano, i prezzi salgono. Ma salgono molto più del valore reale delle imprese.",
      "Intanto l’economia reale dà segni di crisi. Le fabbriche producono sempre di più, ma i salari restano quasi fermi e la ricchezza è mal distribuita. L’Europa, che si è ripresa dalla guerra, compra meno merci americane. Anche l’agricoltura produce troppo e i prezzi dei raccolti scendono. È una crisi di sovrapproduzione: si produce più di quanto il mercato riesca a comprare.",
      "Nell’autunno del 1929 gli investitori cominciano a vendere e i prezzi scendono. Giovedì 24 ottobre 1929, il «giovedì nero», scoppia il panico: tutti vendono e nessuno compra. Il valore delle azioni crolla. Martedì 29 ottobre, il «martedì nero», la caduta è ancora più grave.",
      "In poco tempo interi patrimoni sono distrutti. Chi aveva comprato azioni a credito non può più restituire i prestiti. La crisi colpisce soprattutto la classe media, che aveva investito in Borsa i propri risparmi.",
    ],
    title: "Le cause della crisi e il crollo di Wall Street",
    unit,
  }),
  topic({
    after: ["s06.crollo"],
    id: "s06.depressione",
    items: [
      recall(
        "s06.depressione.nome",
        "Come si chiama la lunga crisi economica che segue il crollo di Wall Street e dura per gran parte degli anni Trenta?",
        "Grande depressione",
        ["la Grande depressione"]
      ),
      recall(
        "s06.depressione.hoover",
        "Chi è il presidente degli Stati Uniti al momento del crollo di Wall Street, nel 1929?",
        "Herbert Hoover",
        [
          "Hoover",
          "Herbert C. Hoover",
          "Herbert Clark Hoover",
          "il presidente Hoover",
          "presidente Hoover",
        ]
      ),
      recall(
        "s06.depressione.hooverville",
        "Come sono chiamate le baraccopoli dei senzatetto che sorgono intorno alle città americane durante la Grande depressione?",
        "Hooverville",
        ["le Hooverville", "Hoovervilles"]
      ),
      recall(
        "s06.depressione.dust",
        "Con quale nome inglese è ricordata la zona degli Stati centrali rovinata dalla siccità e dalle tempeste di polvere negli anni Trenta?",
        "Dust Bowl",
        ["le Dust Bowl", "la Dust Bowl", "il Dust Bowl", "Dustbowl"]
      ),
      explain(
        "s06.depressione.catena",
        "Spiega come il crollo della Borsa diventa una crisi di tutta l’economia americana.",
        "Chi ha perso tutto in Borsa non restituisce i prestiti, e i risparmiatori spaventati ritirano i depositi: molte banche falliscono. Le banche rimaste non prestano più denaro alle imprese. Le famiglie comprano meno, le fabbriche riducono la produzione, licenziano o chiudono. I disoccupati consumano ancora meno e la crisi si aggrava. La produzione industriale cala di quasi la metà e circa un lavoratore su quattro resta senza lavoro. Anche i contadini, pieni di debiti, perdono le terre.",
        [
          [
            "banche",
            "Dice che molte banche falliscono o non prestano più denaro",
          ],
          [
            "disoccupazione",
            "Dice che le fabbriche chiudono o licenziano e la disoccupazione cresce",
          ],
        ],
        [
          [
            "consumi",
            "Spiega il circolo vizioso: meno consumi, meno produzione, meno lavoro",
          ],
          ["contadini", "Ricorda la rovina dei contadini"],
          [
            "numeri",
            "Dà un ordine di grandezza: produzione quasi dimezzata o un quarto dei lavoratori disoccupato",
          ],
        ]
      ),
    ],
    lesson: [
      "Il crollo della Borsa colpisce subito le banche. Chi ha perso tutto non restituisce i prestiti. I risparmiatori, spaventati, corrono a ritirare i depositi. Molte banche falliscono e quelle rimaste non prestano più denaro.",
      "Senza credito e senza clienti, le imprese riducono la produzione, licenziano o chiudono. I disoccupati non comprano, e così altre fabbriche chiudono. In pochi anni la produzione industriale cala di quasi la metà. Nel momento peggiore circa un lavoratore su quattro è senza lavoro. È la Grande depressione, che dura per gran parte degli anni Trenta.",
      "Milioni di persone cadono in miseria. Intorno alle città nascono baraccopoli di senzatetto. La gente le chiama «Hooverville», dal nome del presidente Herbert Hoover, accusato di non fare nulla.",
      "Anche i contadini sono rovinati dai debiti e dal crollo dei prezzi. Negli Stati centrali si aggiungono la siccità e le tempeste di polvere. La zona colpita è ricordata come Dust Bowl, cioè «conca di polvere». Molti contadini lasciano le terre.",
    ],
    title: "La Grande depressione negli Stati Uniti",
    unit,
  }),
  topic({
    after: ["s06.depressione"],
    id: "s06.mondo",
    items: [
      recall(
        "s06.mondo.germania",
        "Quale paese europeo è il più colpito dalla crisi del 1929, perché la sua ripresa dipendeva dai prestiti americani?",
        "Germania",
        ["la Germania"]
      ),
      recall(
        "s06.mondo.liberismo",
        "Come si chiama la dottrina economica, seguita da Hoover, per cui lo Stato non deve intervenire nell’economia?",
        "Liberismo",
        ["il liberismo", "liberismo economico", "il liberismo economico"]
      ),
      recall(
        "s06.depressione.protezionismo",
        "Come si chiama la politica che difende i prodotti nazionali con dazi sulle merci straniere?",
        "Protezionismo",
        ["il protezionismo", "politica protezionistica", "protezionista"]
      ),
      recall(
        "s06.depressione.sterlina",
        "In che anno la Gran Bretagna svaluta la sterlina?",
        "1931"
      ),
      explain(
        "s06.depressione.mondo",
        "Perché la crisi del 1929 diventa mondiale e perché dura così a lungo?",
        "Le economie sono legate tra loro. Gli Stati Uniti ritirano i capitali prestati all’Europa e comprano meno merci straniere, così la crisi passa all’Europa, all’America latina e alle colonie. La Germania, che dipendeva dai prestiti americani, è il paese europeo più colpito. La crisi dura a lungo perché i governi rispondono male. Hoover, fedele al liberismo, non interviene e aspetta che il mercato si riprenda da solo. Poi gli Stati alzano i dazi e svalutano le monete: il commercio mondiale si riduce di più della metà e ogni paese cerca una via d’uscita per conto proprio.",
        [
          [
            "legami",
            "Dice che la crisi si diffonde perché gli Stati Uniti ritirano i capitali o comprano meno dall’estero",
          ],
          [
            "risposte",
            "Dice che i governi rispondono male: non intervento o protezionismo",
          ],
        ],
        [
          ["hoover", "Nomina Hoover e la sua fiducia nel mercato"],
          ["commercio", "Dice che il commercio mondiale crolla"],
          ["germania", "Ricorda che la Germania è tra i paesi più colpiti"],
        ]
      ),
    ],
    lesson: [
      "La Grande depressione non resta negli Stati Uniti. La crisi diventa mondiale, perché le economie sono legate tra loro. Gli Stati Uniti ritirano i capitali prestati all’Europa e comprano meno merci dall’estero. Sono colpite l’Europa, l’America latina e le colonie, che vendevano materie prime.",
      "La Germania è il paese europeo più colpito, perché la sua ripresa dipendeva dai prestiti americani. Qui la disoccupazione di massa aprirà la strada al nazismo.",
      "La crisi dura a lungo anche perché i governi rispondono male. Negli Stati Uniti il presidente Herbert Hoover è repubblicano e crede nel liberismo. Per il liberismo lo Stato non deve intervenire, perché il mercato ritrova da solo il suo equilibrio. Hoover pensa soprattutto a tenere in ordine i conti pubblici. I suoi interventi arrivano tardi e sono troppo deboli.",
      "Ogni Stato cerca di salvarsi da solo. Gli Stati Uniti e poi gli altri paesi scelgono il protezionismo: alzano i dazi sulle merci straniere. Molti svalutano la moneta per vendere di più all’estero: la Gran Bretagna svaluta la sterlina nel 1931. Il risultato è opposto a quello sperato: tra il 1929 e il 1933 il commercio mondiale si riduce di più della metà.",
    ],
    title: "La crisi diventa mondiale e le risposte sbagliate",
    unit,
  }),
  topic({
    after: ["s06.mondo"],
    id: "s06.newdeal",
    items: [
      recall(
        "s06.newdeal.presidente",
        "Quale presidente degli Stati Uniti lancia il New Deal?",
        "Franklin Delano Roosevelt",
        [
          "Roosevelt",
          "Franklin Roosevelt",
          "Franklin D. Roosevelt",
          "F. D. Roosevelt",
          "FDR",
          "il presidente Roosevelt",
          "presidente Roosevelt",
        ]
      ),
      recall(
        "s06.newdeal.significato",
        "Che cosa significa in italiano l’espressione «New Deal»?",
        "Nuovo patto",
        [
          "un nuovo patto",
          "il nuovo patto",
          "nuovo corso",
          "un nuovo corso",
          "il nuovo corso",
        ]
      ),
      recall(
        "s06.newdeal.elezione",
        "In che anno Roosevelt vince le elezioni presidenziali contro Hoover?",
        "1932",
        ["nel 1932"]
      ),
      recall(
        "s06.newdeal.partito",
        "A quale partito appartiene Roosevelt?",
        "Partito democratico",
        [
          "il Partito democratico",
          "democratico",
          "democratici",
          "i democratici",
          "al Partito democratico",
        ]
      ),
      recall(
        "s06.newdeal.social",
        "In che anno il Social Security Act introduce negli Stati Uniti pensioni e sussidi di disoccupazione?",
        "1935",
        ["nel 1935"]
      ),
      recall(
        "s06.newdeal.caminetto",
        "Come sono chiamati i discorsi alla radio con cui Roosevelt spiega le sue scelte ai cittadini?",
        "Discorsi del caminetto",
        [
          "i discorsi del caminetto",
          "discorsi al caminetto",
          "i discorsi al caminetto",
          "fireside chats",
          "chiacchierate al caminetto",
          "le chiacchierate al caminetto",
          "discorsi dal caminetto",
          "i discorsi dal caminetto",
          "fireside chat",
        ]
      ),
      explain(
        "s06.newdeal.cosa",
        "Che cos’è il New Deal e quali sono le sue misure principali?",
        "Il New Deal, cioè «nuovo patto», è il programma di riforme con cui Roosevelt affronta la crisi dal 1933. L’idea di fondo è che lo Stato deve intervenire nell’economia. Roosevelt riordina e controlla le banche, sostiene i prezzi agricoli limitando la produzione e finanzia grandi lavori pubblici, come le dighe della valle del Tennessee, per dare lavoro ai disoccupati. Nell’industria introduce il salario minimo e riconosce i sindacati. Nel 1935 il Social Security Act crea pensioni di vecchiaia e sussidi di disoccupazione: è l’inizio dello Stato sociale americano.",
        [
          [
            "stato",
            "Dice che con il New Deal lo Stato interviene nell’economia per superare la crisi",
          ],
          [
            "lavori",
            "Nomina i lavori pubblici come mezzo per dare lavoro ai disoccupati",
          ],
        ],
        [
          ["banche", "Ricorda il riordino o il controllo delle banche"],
          ["agricoltura", "Ricorda il sostegno ai prezzi agricoli"],
          [
            "sociale",
            "Ricorda pensioni, sussidi di disoccupazione o Social Security Act",
          ],
          ["sindacati", "Ricorda il salario minimo o i diritti dei sindacati"],
        ]
      ),
    ],
    lesson: [
      "Nel novembre 1932 gli americani eleggono presidente Franklin Delano Roosevelt, del Partito democratico. Batte Hoover promettendo un New Deal, cioè un «nuovo patto» tra lo Stato e i cittadini. Entra in carica nel marzo 1933. Spiega le sue scelte alla radio, con un linguaggio semplice, nei «discorsi del caminetto». La sua idea di fondo è nuova: lo Stato deve intervenire nell’economia.",
      "Le prime leggi arrivano nel 1933, nei primi «cento giorni». Le banche sono riordinate e messe sotto controllo. Un’altra legge sostiene i prezzi agricoli, limitando la produzione. Nell’industria si fissano regole comuni, il salario minimo e il diritto dei sindacati di firmare i contratti. Il dollaro è svalutato per favorire le esportazioni.",
      "Lo Stato finanzia grandi lavori pubblici per dare lavoro ai disoccupati: strade, case, dighe. L’esempio più noto è la Tennessee Valley Authority. È un ente pubblico che costruisce dighe e centrali elettriche nella valle del fiume Tennessee, una zona molto povera.",
      "Nel 1935 arrivano le riforme sociali. Il Social Security Act crea pensioni di vecchiaia e sussidi per disoccupati e invalidi: è l’inizio dello Stato sociale americano. Nello stesso anno la legge Wagner difende la presenza dei sindacati nelle fabbriche. Molti imprenditori accusano Roosevelt di socialismo. Ma gli elettori lo confermano nel 1936 e ancora nel 1940.",
    ],
    title: "Roosevelt e le misure del New Deal",
    unit,
  }),
  topic({
    after: ["s06.newdeal"],
    id: "s06.keynes",
    items: [
      recall(
        "s06.newdeal.keynes",
        "Quale economista inglese sostiene che nelle crisi lo Stato deve aumentare la spesa pubblica?",
        "John Maynard Keynes",
        [
          "Keynes",
          "John Keynes",
          "J. M. Keynes",
          "John M. Keynes",
          "Maynard Keynes",
        ]
      ),
      recall(
        "s06.keynes.pareggio",
        "Come si chiama la regola per cui lo Stato spende solo quanto incassa, a cui Keynes chiede di rinunciare nelle crisi?",
        "Pareggio di bilancio",
        [
          "il pareggio di bilancio",
          "pareggio del bilancio",
          "il pareggio del bilancio",
          "bilancio in pareggio",
          "il bilancio in pareggio",
        ]
      ),
      recall(
        "s06.keynes.ripresa",
        "Quale evento, con la sua enorme produzione, fa uscire davvero gli Stati Uniti dalla crisi dopo il New Deal?",
        "Seconda guerra mondiale",
        [
          "la Seconda guerra mondiale",
          "II guerra mondiale",
          "la II guerra mondiale",
          "2 guerra mondiale",
          "la guerra mondiale",
          "la guerra",
        ]
      ),
      explain(
        "s06.newdeal.keynes-idee",
        "Che cosa sostiene Keynes e perché le sue idee sono legate al New Deal?",
        "Keynes è un economista inglese. Critica il liberismo: secondo lui il mercato, lasciato a sé stesso, non esce da solo da una crisi. Il problema è la domanda: se la gente non ha soldi, non compra, e le fabbriche restano ferme. Perciò lo Stato deve spendere, anche facendo debiti e rinunciando al pareggio di bilancio, per creare lavoro e redditi. Chi lavora torna a comprare e l’economia riparte. Il New Deal mette in pratica idee molto simili, con i lavori pubblici e i sussidi.",
        [
          [
            "spesa",
            "Dice che per Keynes lo Stato deve aumentare la spesa pubblica nei momenti di crisi",
          ],
          [
            "domanda",
            "Spiega che la spesa serve a sostenere la domanda: lavoro, redditi, consumi",
          ],
        ],
        [
          [
            "liberismo",
            "Dice che Keynes critica il liberismo o l’idea che il mercato si regoli da solo",
          ],
          [
            "bilancio",
            "Dice che lo Stato può rinunciare al pareggio di bilancio",
          ],
          [
            "newdeal",
            "Collega queste idee ai lavori pubblici o ai sussidi del New Deal",
          ],
        ]
      ),
      explain(
        "s06.newdeal.bilancio",
        "Fai un bilancio della crisi del 1929: da dove nasce, come viene affrontata e che cosa cambia nel mondo?",
        "La crisi nasce negli Stati Uniti degli anni ruggenti, dalla sovrapproduzione e dalla speculazione in Borsa. Il crollo di Wall Street dell’ottobre 1929 travolge banche e imprese e porta alla Grande depressione, che si estende a tutto il mondo. All’inizio i governi non intervengono o si chiudono nel protezionismo, e la crisi peggiora. Con il New Deal di Roosevelt lo Stato interviene nell’economia e negli Stati Uniti nasce lo Stato sociale. L’economia riparte, ma la piena ripresa arriva solo con la Seconda guerra mondiale. Gli Stati Uniti restano una democrazia, mentre in Europa la crisi favorisce le dittature, come il nazismo in Germania.",
        [
          [
            "cause",
            "Indica le cause: sovrapproduzione e speculazione, con il crollo di Wall Street del 1929",
          ],
          [
            "stato",
            "Dice che la crisi porta a un maggiore intervento dello Stato nell’economia, con il New Deal",
          ],
        ],
        [
          ["mondiale", "Dice che la crisi diventa mondiale"],
          [
            "limiti",
            "Dice che la piena ripresa arriva solo con la Seconda guerra mondiale",
          ],
          [
            "democrazia",
            "Confronta la risposta democratica americana con l’avanzata delle dittature in Europa",
          ],
          ["sociale", "Ricorda la nascita dello Stato sociale"],
        ]
      ),
    ],
    lesson: [
      "Con il New Deal, dal 1933, il presidente Roosevelt fa intervenire lo Stato nell’economia per uscire dalla Grande depressione. Questa idea è vicina al pensiero dell’economista inglese John Maynard Keynes, che critica il liberismo. Il liberismo sostiene che lo Stato non deve intervenire, perché il mercato ritrova da solo il suo equilibrio. Per Keynes, invece, il mercato, lasciato a sé stesso, non esce da solo da una crisi.",
      "Il problema è la domanda: chi non ha soldi non compra, e le fabbriche restano ferme. Perciò lo Stato deve aumentare la spesa pubblica, anche facendo debiti. Rinuncia così al pareggio di bilancio, cioè a spendere solo quanto incassa. In questo modo crea lavoro e redditi, la gente torna a comprare e le fabbriche a produrre.",
      "Il New Deal mette in pratica idee molto simili. Lo Stato finanzia grandi lavori pubblici e dà sussidi ai disoccupati. Chi riceve un salario o un sussidio torna a comprare, e l’economia riparte.",
      "Si può ora riassumere tutta la crisi. Nasce negli Stati Uniti dalla sovrapproduzione e dalla speculazione in Borsa. Il crollo di Wall Street del 1929 porta alla Grande depressione, che diventa mondiale. All’inizio i governi non intervengono o scelgono il protezionismo, e la crisi peggiora. Il New Deal risponde con l’intervento dello Stato e fa nascere lo Stato sociale americano.",
      "Il bilancio ha luci e ombre: l’economia riparte, ma la disoccupazione resta alta. La crisi finisce davvero solo con la produzione per la Seconda guerra mondiale. Il New Deal dimostra però che il capitalismo si può riformare. Dimostra anche che dalla crisi si può uscire restando una democrazia. In Europa, negli stessi anni, la crisi favorisce invece le dittature.",
    ],
    title: "Keynes e il bilancio del New Deal",
    unit,
  }),
];
