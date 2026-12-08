import { explain, recall, topic } from "./build.ts";

const unit = "La Seconda guerra mondiale";

/**
 * Unit 9 of the programme: the Second World War from the invasion of Poland
 * to the surrender of Japan, with the Atlantic Charter, the Holocaust, the
 * turning point of 1942-1943 and the atomic bomb. Italy's own war is told in
 * the next unit.
 */
export const secondaGuerraMondiale = [
  topic({
    id: "s09.polonia",
    items: [
      recall(
        "s09.polonia.paese",
        "Quale paese fu invaso dalla Germania il 1° settembre 1939?",
        "Polonia",
        ["la Polonia"]
      ),
      recall(
        "s09.polonia.anno",
        "In che anno scoppiò la Seconda guerra mondiale?",
        "1939"
      ),
      recall(
        "s09.polonia.giorno",
        "In quale giorno del 1939 la Germania invase la Polonia?",
        "1° settembre",
        [
          "il 1° settembre",
          "primo settembre",
          "il primo settembre",
          "1° settembre 1939",
          "il 1° settembre 1939",
          "primo settembre 1939",
        ]
      ),
      recall(
        "s09.polonia.molotov",
        "Con i nomi di quali due ministri è noto il patto di non aggressione tra Germania e Unione Sovietica?",
        "Molotov-Ribbentrop",
        [
          "patto Molotov-Ribbentrop",
          "il patto Molotov-Ribbentrop",
          "Molotov e Ribbentrop",
          "Ribbentrop-Molotov",
          "patto Ribbentrop-Molotov",
          "Ribbentrop e Molotov",
          "Molotov-von Ribbentrop",
          "patto Molotov-von Ribbentrop",
          "Molotov e von Ribbentrop",
          "von Ribbentrop e Molotov",
        ]
      ),
      recall(
        "s09.polonia.blitzkrieg",
        "Con quale parola tedesca si indica la guerra lampo?",
        "Blitzkrieg",
        ["il Blitzkrieg", "la Blitzkrieg"]
      ),
      recall(
        "s09.polonia.patto",
        "Con quale Stato la Germania aveva firmato un patto di non aggressione nell’agosto 1939?",
        "Unione Sovietica",
        [
          "l’Unione Sovietica",
          "con l’Unione Sovietica",
          "URSS",
          "l’URSS",
          "Russia",
          "la Russia",
        ]
      ),
      recall(
        "s09.polonia.strana",
        "Come fu chiamato l’inverno 1939-1940, passato quasi senza combattimenti sul fronte occidentale?",
        "Strana guerra",
        [
          "la strana guerra",
          "drôle de guerre",
          "la drôle de guerre",
          "guerra farsa",
          "la guerra farsa",
          "finta guerra",
          "la finta guerra",
        ]
      ),
      explain(
        "s09.polonia.scoppio",
        "Come scoppiò la Seconda guerra mondiale?",
        "Nell’agosto 1939 Hitler firma con l’Unione Sovietica un patto di non aggressione, così non deve temere un attacco da est. Il 1° settembre 1939 l’esercito tedesco invade la Polonia. Francia e Gran Bretagna, alleate della Polonia, questa volta non cedono: il 3 settembre dichiarano guerra alla Germania. La Polonia è sconfitta in poche settimane e viene divisa tra Germania e Unione Sovietica.",
        [
          [
            "polonia",
            "Dice che la Germania invade la Polonia nel settembre 1939",
          ],
          [
            "dichiarazione",
            "Dice che Francia e Gran Bretagna dichiarano guerra alla Germania",
          ],
        ],
        [
          [
            "patto",
            "Ricorda il patto di non aggressione tra Germania e Unione Sovietica",
          ],
          [
            "spartizione",
            "Dice che la Polonia è divisa tra tedeschi e sovietici",
          ],
        ]
      ),
      explain(
        "s09.polonia.lampo",
        "Spiega che cos’è la guerra lampo.",
        "La guerra lampo, in tedesco Blitzkrieg, è il modo di combattere usato dalla Germania all’inizio della guerra. Le forze sono concentrate in pochi punti del fronte. Prima bombardano gli aerei, poi i carri armati sfondano le linee e avanzano in fretta. Il nemico è circondato e costretto ad arrendersi in poco tempo, come accade alla Polonia nel 1939. È il contrario della guerra di trincea del 1914-1918.",
        [
          [
            "mezzi",
            "Dice che si basa sull’uso combinato di carri armati e aerei",
          ],
          [
            "rapidita",
            "Dice che punta a sfondare e a vincere in poco tempo con un’avanzata rapida",
          ],
        ],
        [
          ["punti", "Dice che le forze sono concentrate in pochi punti"],
          ["trincea", "La contrappone alla guerra di trincea"],
          ["esempio", "Cita la Polonia o la Francia come esempio"],
        ]
      ),
    ],
    lesson: [
      "La Seconda guerra mondiale comincia il 1° settembre 1939. Quel giorno l’esercito tedesco invade la Polonia. Pochi giorni prima Hitler ha firmato con l’Unione Sovietica un patto di non aggressione, il patto Molotov-Ribbentrop. Così non deve temere un attacco da est.",
      "Francia e Gran Bretagna sono alleate della Polonia. Negli anni precedenti hanno sempre ceduto a Hitler. Questa volta no: il 3 settembre 1939 dichiarano guerra alla Germania.",
      "In Polonia i tedeschi usano un modo nuovo di combattere: la guerra lampo, in tedesco Blitzkrieg. Le forze sono concentrate in pochi punti. Gli aerei bombardano, poi i carri armati sfondano e avanzano veloci. Il nemico è circondato e deve arrendersi in poco tempo. È il contrario della lenta guerra di trincea del 1914-1918.",
      "La Polonia crolla in poche settimane. Il 17 settembre anche i sovietici entrano nel paese da est, come previsto dalla parte segreta del patto. La Polonia è divisa tra Germania e Unione Sovietica. Poi Stalin occupa Estonia, Lettonia e Lituania e attacca la Finlandia.",
      "Sul fronte occidentale invece non succede quasi nulla. Francesi e inglesi restano fermi sul confine per tutto l’inverno. I francesi chiamano questo periodo «strana guerra». Nell’aprile 1940 Hitler si muove di nuovo: occupa la Danimarca e la Norvegia.",
    ],
    title: "Lo scoppio della guerra e la guerra lampo",
    unit,
  }),
  topic({
    after: ["s09.polonia"],
    id: "s09.francia",
    items: [
      recall(
        "s09.francia.maginot",
        "Come si chiamava la linea di fortificazioni francesi lungo il confine con la Germania?",
        "Linea Maginot",
        ["la Linea Maginot", "Maginot"]
      ),
      recall(
        "s09.francia.dunkerque",
        "Da quale porto sulla Manica furono portati in salvo i soldati britannici nel 1940?",
        "Dunkerque",
        [
          "Dunkirk",
          "da Dunkerque",
          "porto di Dunkerque",
          "il porto di Dunkerque",
          "dal porto di Dunkerque",
        ]
      ),
      recall(
        "s09.francia.petain",
        "Quale maresciallo guidò il governo francese che collaborava con i tedeschi?",
        "Philippe Pétain",
        [
          "Pétain",
          "il maresciallo Pétain",
          "maresciallo Pétain",
          "maresciallo Philippe Pétain",
        ]
      ),
      recall(
        "s09.francia.vichy",
        "In quale cittadina aveva sede il governo collaborazionista francese?",
        "Vichy",
        ["a Vichy"]
      ),
      recall(
        "s09.francia.degaulle",
        "Quale generale francese organizzò a Londra la Francia Libera?",
        "Charles De Gaulle",
        ["De Gaulle", "il generale De Gaulle", "generale De Gaulle"]
      ),
      recall(
        "s09.francia.belligeranza",
        "Con quale espressione Mussolini indicò nel 1939 la posizione dell’Italia, che non combatteva ma restava dalla parte della Germania?",
        "Non belligeranza",
        ["la non belligeranza", "non belligerante"]
      ),
      recall(
        "s09.francia.italia",
        "In quale giorno del 1940 Mussolini annunciò l’entrata in guerra dell’Italia?",
        "10 giugno",
        ["il 10 giugno", "10 giugno 1940", "il 10 giugno 1940", "dieci giugno"]
      ),
      explain(
        "s09.francia.crollo",
        "Come fu sconfitta la Francia nel 1940 e che cosa accadde dopo la resa?",
        "Nel maggio 1940 i tedeschi attaccano Belgio e Paesi Bassi. I loro carri armati passano dalle Ardenne, aggirano la Linea Maginot e tagliano fuori le truppe francesi e inglesi. Gli inglesi si salvano per mare da Dunkerque. In poche settimane la Francia è sconfitta: il 14 giugno i tedeschi entrano a Parigi e il 22 giugno la Francia firma l’armistizio. Il Nord è occupato dai tedeschi, mentre nel Centro-Sud nasce il governo di Vichy del maresciallo Pétain, che collabora con la Germania. Da Londra il generale De Gaulle organizza la Francia Libera e invita i francesi a resistere.",
        [
          [
            "sconfitta",
            "Dice che la Francia è sconfitta in poche settimane nella primavera del 1940",
          ],
          [
            "vichy",
            "Dice che la Francia è divisa tra zona occupata e governo collaborazionista di Vichy",
          ],
        ],
        [
          ["ardenne", "Ricorda l’attacco attraverso le Ardenne o il Belgio"],
          ["dunkerque", "Ricorda il salvataggio di Dunkerque"],
          ["degaulle", "Nomina De Gaulle e la Francia Libera"],
        ]
      ),
      explain(
        "s09.francia.intervento",
        "Perché l’Italia entrò in guerra solo nel giugno 1940?",
        "Nel 1939 l’Italia non è pronta a combattere. Mussolini dichiara la «non belligeranza»: l’Italia non combatte, ma resta dalla parte della Germania. Nella primavera del 1940 le vittorie tedesche in Francia lo convincono che la guerra sta per finire. Vuole sedere tra i vincitori con poco sforzo. Il 10 giugno 1940 dichiara guerra alla Francia e alla Gran Bretagna.",
        [
          [
            "impreparazione",
            "Dice che nel 1939 l’Italia non era pronta e scelse la non belligeranza",
          ],
          [
            "vittoria",
            "Dice che Mussolini entrò in guerra perché credeva vicina la vittoria tedesca",
          ],
        ],
        [
          ["data", "Indica il 10 giugno 1940"],
          [
            "nemici",
            "Dice che la guerra è dichiarata a Francia e Gran Bretagna",
          ],
        ]
      ),
    ],
    lesson: [
      "Nella primavera del 1940 Hitler attacca a ovest. L’esercito francese aspetta dietro la Linea Maginot, una catena di fortificazioni lungo il confine con la Germania. Il 10 maggio 1940 i tedeschi invadono il Belgio e i Paesi Bassi.",
      "Il colpo più forte arriva però più a sud. I carri armati tedeschi attraversano la foresta delle Ardenne, che i francesi credono impossibile da passare. Così aggirano la Linea Maginot. Le truppe francesi e inglesi avanzate in Belgio restano tagliate fuori. Gli inglesi si ritirano nel porto di Dunkerque, sulla Manica. Da lì le navi portano in salvo più di 300.000 soldati inglesi e francesi.",
      "La Francia è sconfitta in poche settimane. Il 14 giugno 1940 i tedeschi entrano a Parigi. Il 22 giugno la Francia firma l’armistizio, cioè l’accordo che ferma i combattimenti. La Germania occupa il Nord del paese, con Parigi. Nel Centro-Sud nasce un governo con sede a Vichy, guidato dal maresciallo Philippe Pétain. È un governo collaborazionista: collabora con l’occupante tedesco.",
      "Non tutti i francesi accettano la resa. Il generale Charles De Gaulle fugge a Londra. Lì organizza la Francia Libera e invita i francesi a resistere.",
      "Intanto anche l’Italia entra in guerra. Nel 1939 Mussolini ha dichiarato la «non belligeranza»: l’Italia non combatte, perché non è pronta, ma resta dalla parte della Germania. Nel 1940 le vittorie tedesche lo convincono che la guerra sta per finire. Vuole sedere tra i vincitori con poco sforzo. Così il 10 giugno 1940 dichiara guerra alla Francia e alla Gran Bretagna.",
    ],
    title: "La caduta della Francia e l’Italia in guerra",
    unit,
  }),
  topic({
    after: ["s09.francia"],
    id: "s09.inghilterra",
    items: [
      recall(
        "s09.inghilterra.churchill",
        "Chi diventò Primo ministro britannico nel maggio 1940?",
        "Winston Churchill",
        ["Churchill"]
      ),
      recall(
        "s09.inghilterra.anno",
        "In che anno si combatté la battaglia d’Inghilterra?",
        "1940"
      ),
      recall(
        "s09.inghilterra.leone",
        "Come si chiamava il piano tedesco per invadere la Gran Bretagna?",
        "Operazione Leone marino",
        [
          "Leone marino",
          "l’operazione Leone marino",
          "operazione Leone marino",
          "Seelöwe",
          "operazione Seelöwe",
        ]
      ),
      recall(
        "s09.inghilterra.raf",
        "Con quale sigla è nota l’aviazione militare britannica?",
        "RAF",
        ["la RAF", "Royal Air Force", "la Royal Air Force"]
      ),
      recall(
        "s09.inghilterra.luftwaffe",
        "Come si chiamava l’aviazione militare tedesca?",
        "Luftwaffe",
        ["la Luftwaffe"]
      ),
      recall(
        "s09.inghilterra.radar",
        "Quale nuovo strumento permise agli inglesi di scoprire in anticipo gli aerei nemici?",
        "Radar",
        ["il radar"]
      ),
      explain(
        "s09.inghilterra.esito",
        "Che cosa fu la battaglia d’Inghilterra e perché è importante?",
        "Dopo la caduta della Francia la Gran Bretagna resta sola contro la Germania. Il Primo ministro Churchill rifiuta ogni trattativa. Hitler prepara allora lo sbarco sull’isola, l’operazione Leone marino. Prima deve distruggere l’aviazione inglese: dall’estate del 1940 la Luftwaffe bombarda aeroporti, fabbriche e città. La RAF resiste, anche grazie al radar, e abbatte molti aerei tedeschi. In autunno Hitler rinuncia all’invasione. È la sua prima sconfitta.",
        [
          [
            "aerea",
            "Dice che è una battaglia aerea tra l’aviazione tedesca e quella britannica",
          ],
          [
            "rinuncia",
            "Dice che la Germania fallisce e Hitler rinuncia a invadere la Gran Bretagna",
          ],
        ],
        [
          ["churchill", "Nomina Churchill e la scelta di non trattare"],
          ["radar", "Ricorda il ruolo del radar"],
          ["prima", "Dice che è il primo insuccesso di Hitler"],
          [
            "citta",
            "Ricorda i bombardamenti sulle città, come Londra o Coventry",
          ],
        ]
      ),
    ],
    lesson: [
      "Nell’estate del 1940 la Gran Bretagna resta sola contro la Germania. Hitler spera che accetti di trattare la pace. Ma dal maggio 1940 il Primo ministro è Winston Churchill, deciso a combattere fino alla vittoria. Agli inglesi promette solo fatica e sacrifici.",
      "Hitler prepara allora l’invasione dell’isola. Il piano si chiama operazione Leone marino. Per sbarcare, però, i tedeschi devono prima avere il controllo del cielo. Devono distruggere l’aviazione britannica, la RAF (Royal Air Force).",
      "Comincia così la battaglia d’Inghilterra, combattuta nel cielo tra l’estate e l’autunno del 1940. L’aviazione tedesca, la Luftwaffe, bombarda aeroporti, fabbriche e città. Londra è colpita per settimane. La città di Coventry è quasi rasa al suolo.",
      "Gli inglesi resistono. Hanno uno strumento nuovo, il radar, che scopre in anticipo gli aerei in arrivo. I piloti della RAF abbattono più aerei di quanti ne perdono. In autunno Hitler rinuncia all’invasione.",
      "È il primo insuccesso di Hitler. La Gran Bretagna resta in guerra e la guerra lampo non ha chiuso il conflitto. La lotta continua sull’Atlantico: i sommergibili tedeschi cercano di affondare le navi che portano rifornimenti all’isola.",
    ],
    title: "La battaglia d’Inghilterra",
    unit,
  }),
  topic({
    after: ["s09.inghilterra"],
    id: "s09.barbarossa",
    items: [
      recall(
        "s09.barbarossa.nome",
        "Come si chiamava in codice l’invasione tedesca dell’Unione Sovietica?",
        "Operazione Barbarossa",
        ["Barbarossa", "l’operazione Barbarossa", "piano Barbarossa"]
      ),
      recall(
        "s09.barbarossa.anno",
        "In che anno la Germania attaccò l’Unione Sovietica?",
        "1941"
      ),
      recall(
        "s09.barbarossa.mese",
        "In quale mese del 1941 cominciò l’invasione dell’Unione Sovietica?",
        "Giugno",
        ["a giugno", "in giugno", "giugno 1941"]
      ),
      recall(
        "s09.barbarossa.mosca",
        "Davanti a quale città fu fermata l’avanzata tedesca nell’inverno del 1941?",
        "Mosca",
        ["a Mosca", "davanti a Mosca"]
      ),
      recall(
        "s09.barbarossa.patriottica",
        "Con quale nome Stalin chiamò la guerra contro l’invasore tedesco?",
        "Grande guerra patriottica",
        [
          "la Grande guerra patriottica",
          "guerra patriottica",
          "la guerra patriottica",
        ]
      ),
      explain(
        "s09.barbarossa.perche",
        "Perché Hitler attaccò l’Unione Sovietica?",
        "Per Hitler il patto del 1939 con Stalin è solo una mossa utile per il momento. L’Unione Sovietica comunista è il nemico principale del nazismo. Hitler vuole conquistare a est lo «spazio vitale» per i tedeschi. Vuole anche le risorse del paese: grano, petrolio, materie prime per l’industria di guerra. Considera gli slavi una razza inferiore da sottomettere. Così il 22 giugno 1941 fa partire l’operazione Barbarossa.",
        [
          [
            "ideologia",
            "Dice che l’URSS comunista era il nemico ideologico del nazismo",
          ],
          [
            "risorse",
            "Dice che Hitler voleva territori e risorse a est: spazio vitale, grano, petrolio o materie prime",
          ],
        ],
        [
          ["patto", "Dice che il patto del 1939 era solo tattico"],
          ["razza", "Ricorda il disprezzo razzista per gli slavi"],
          ["data", "Colloca l’attacco nel giugno 1941"],
        ]
      ),
      explain(
        "s09.barbarossa.fallimento",
        "Perché in Unione Sovietica la guerra lampo fallì?",
        "All’inizio i tedeschi avanzano molto e fanno milioni di prigionieri. Ma il paese è immenso e rifornire le truppe diventa difficile. I sovietici si ritirano distruggendo tutto ciò che può servire al nemico. Le piogge d’autunno trasformano le strade in fango, poi arriva il gelo. Stalin sposta le fabbriche a est, oltre gli Urali, e chiama il popolo alla «Grande guerra patriottica». Nell’inverno del 1941 l’Armata rossa contrattacca e allontana i tedeschi da Mosca.",
        [
          [
            "spazio",
            "Indica almeno una difficoltà: distanze enormi, rifornimenti, fango o gelo",
          ],
          [
            "mosca",
            "Dice che i tedeschi sono fermati davanti a Mosca nell’inverno del 1941",
          ],
        ],
        [
          ["terra", "Ricorda la tattica della terra bruciata"],
          [
            "fabbriche",
            "Ricorda lo spostamento delle fabbriche oltre gli Urali",
          ],
          ["patriottica", "Nomina la Grande guerra patriottica"],
        ]
      ),
    ],
    lesson: [
      "Nel 1941 la Germania controlla gran parte dell’Europa. Hitler decide di attaccare l’Unione Sovietica. Per lui il patto del 1939 è solo una mossa utile per il momento. Il comunismo sovietico è il grande nemico del nazismo.",
      "Hitler vuole conquistare a est lo «spazio vitale», cioè nuove terre per il popolo tedesco. Vuole anche il grano, il petrolio e le materie prime sovietiche. Considera gli slavi una razza inferiore, da sottomettere e sfruttare.",
      "L’attacco parte il 22 giugno 1941. Il nome in codice è operazione Barbarossa. L’Armata rossa, l’esercito sovietico, è colta di sorpresa. I tedeschi fanno milioni di prigionieri. In autunno sono vicini a Mosca e assediano Leningrado.",
      "Poi l’avanzata si ferma. Il paese è immenso e i rifornimenti non arrivano. I sovietici, ritirandosi, distruggono tutto ciò che può servire al nemico: è la tattica della terra bruciata. Le piogge riempiono le strade di fango, poi arriva il gelo.",
      "Stalin fa spostare le fabbriche a est, oltre i monti Urali. Chiama tutto il popolo alla «Grande guerra patriottica». Nell’inverno del 1941 l’Armata rossa contrattacca e allontana i tedeschi da Mosca. Per la prima volta la guerra lampo fallisce.",
      "A est la guerra è una guerra di sterminio. Reparti speciali delle SS fucilano ebrei e civili. I prigionieri sovietici sono lasciati morire di fame. Alla fine della guerra l’Unione Sovietica conta più di 20 milioni di morti, tra soldati e civili.",
    ],
    title: "L’attacco all’Unione Sovietica",
    unit,
  }),
  topic({
    after: ["s09.inghilterra"],
    id: "s09.carta-atlantica",
    items: [
      recall(
        "s09.pearl-harbor.presidente",
        "Chi era il presidente degli Stati Uniti quando il paese entrò in guerra?",
        "Franklin Delano Roosevelt",
        [
          "Roosevelt",
          "Franklin Roosevelt",
          "Franklin D. Roosevelt",
          "F. D. Roosevelt",
        ]
      ),
      recall(
        "s09.pearl-harbor.legge",
        "Con quale legge del 1941 gli Stati Uniti fornirono armi e navi alla Gran Bretagna?",
        "Legge Affitti e prestiti",
        [
          "Affitti e prestiti",
          "la legge Affitti e prestiti",
          "legge affitti e prestiti",
          "legge degli affitti e prestiti",
          "la legge degli affitti e prestiti",
          "Lend-Lease",
          "Lend-Lease Act",
          "legge Lend-Lease",
        ]
      ),
      recall(
        "s09.pearl-harbor.carta",
        "Quale documento firmarono Roosevelt e Churchill nell’agosto 1941?",
        "Carta atlantica",
        [
          "la Carta atlantica",
          "Carta dell’Atlantico",
          "la Carta dell’Atlantico",
        ]
      ),
      explain(
        "s09.pearl-harbor.principi",
        "Che cos’è la Carta atlantica e quali principi afferma?",
        "È una dichiarazione firmata nell’agosto 1941 da Roosevelt e Churchill, su una nave al largo di Terranova. Indica come dovrà essere il mondo dopo la sconfitta del nazismo. I due paesi non vogliono nuovi territori. Ogni popolo ha diritto di scegliere il proprio governo. Tutti devono poter commerciare e avere accesso alle materie prime. Si deve rinunciare all’uso della forza. La guerra diventa così uno scontro tra democrazie e dittature.",
        [
          ["firmatari", "Dice che è firmata da Roosevelt e Churchill nel 1941"],
          [
            "autodeterminazione",
            "Dice che afferma il diritto dei popoli di scegliere il proprio governo",
          ],
        ],
        [
          [
            "territori",
            "Dice che i firmatari rinunciano a ingrandimenti territoriali",
          ],
          [
            "commercio",
            "Ricorda la libertà di commercio e di accesso alle materie prime",
          ],
          ["forza", "Ricorda la rinuncia all’uso della forza"],
          [
            "senso",
            "Dice che presenta la guerra come scontro tra democrazie e dittature",
          ],
        ]
      ),
    ],
    lesson: [
      "Fino al 1941 gli Stati Uniti restano fuori dalla guerra. Molti americani sono isolazionisti: non vogliono occuparsi dei problemi dell’Europa. Il presidente Franklin Delano Roosevelt pensa invece che il nazismo vada fermato.",
      "Nel marzo 1941 Roosevelt fa approvare la legge Affitti e prestiti. Con questa legge gli Stati Uniti danno alla Gran Bretagna navi, armi e rifornimenti, in prestito o da pagare più tardi. Così aiutano gli inglesi senza entrare in guerra.",
      "Nell’agosto 1941 Roosevelt e Churchill si incontrano su una nave al largo dell’isola di Terranova. Firmano la Carta atlantica. Il documento dice come dovrà essere il mondo dopo la sconfitta del nazismo.",
      "I principi più importanti sono questi. Nessuna conquista di territori. Ogni popolo sceglie liberamente il proprio governo. Libertà di commercio e accesso alle materie prime per tutti. Rinuncia all’uso della forza.",
      "Così la guerra è presentata come uno scontro tra democrazie e dittature. Gli Stati Uniti però non combattono ancora. Entrano in guerra solo nel dicembre 1941, dopo l’attacco giapponese a Pearl Harbor.",
    ],
    title: "Gli Stati Uniti e la Carta atlantica",
    unit,
  }),
  topic({
    after: ["s09.carta-atlantica"],
    id: "s09.pearl-harbor",
    items: [
      recall(
        "s09.pearl-harbor.base",
        "Quale base navale americana fu attaccata dai giapponesi il 7 dicembre 1941?",
        "Pearl Harbor",
        [
          "la base di Pearl Harbor",
          "base di Pearl Harbor",
          "a Pearl Harbor",
          "Pearl Harbour",
        ]
      ),
      recall(
        "s09.pearl-harbor.anno",
        "In che anno gli Stati Uniti entrarono nella Seconda guerra mondiale?",
        "1941"
      ),
      recall(
        "s09.pearl-harbor.tripartito",
        "Come si chiama il patto firmato nel 1940 da Germania, Italia e Giappone?",
        "Patto tripartito",
        ["il Patto tripartito", "Tripartito", "il Tripartito"]
      ),
      explain(
        "s09.pearl-harbor.conseguenze",
        "Perché il Giappone attaccò Pearl Harbor e quali furono le conseguenze?",
        "Il Giappone vuole costruire un grande impero in Asia e nel Pacifico, per avere materie prime. Gli Stati Uniti sono il principale ostacolo. I capi militari giapponesi decidono di distruggere di sorpresa la flotta americana del Pacifico. Il 7 dicembre 1941 i loro aerei colpiscono la base di Pearl Harbor, nelle Hawaii. Il giorno dopo gli Stati Uniti dichiarano guerra al Giappone, e poco dopo Germania e Italia dichiarano guerra agli Stati Uniti. La guerra in Europa e quella in Asia diventano così un solo conflitto mondiale.",
        [
          [
            "espansione",
            "Dice che il Giappone voleva espandersi in Asia e nel Pacifico e gli Stati Uniti erano un ostacolo",
          ],
          ["ingresso", "Dice che l’attacco porta gli Stati Uniti in guerra"],
        ],
        [
          ["data", "Indica il 7 dicembre 1941"],
          ["sorpresa", "Dice che fu un attacco a sorpresa contro la flotta"],
          [
            "mondiale",
            "Dice che la guerra in Europa e quella in Asia diventano un solo conflitto",
          ],
        ]
      ),
    ],
    lesson: [
      "Nel 1941 gli Stati Uniti aiutano la Gran Bretagna con armi e navi, ma non combattono. A portarli in guerra è il Giappone, che dal 1937 combatte per conquistare la Cina. Dal settembre 1940 il Giappone è legato a Germania e Italia dal Patto tripartito. Vuole un grande impero in Asia e nel Pacifico, ricco di materie prime. Gli Stati Uniti sono l’ostacolo principale: nel 1941 smettono di vendere petrolio al Giappone.",
      "I capi militari giapponesi decidono allora di distruggere la flotta americana del Pacifico. Il 7 dicembre 1941 i loro aerei attaccano di sorpresa la base di Pearl Harbor, nelle isole Hawaii. Molte navi sono affondate o danneggiate. Si salvano le portaerei, che quel giorno non sono in porto.",
      "Il giorno dopo gli Stati Uniti dichiarano guerra al Giappone. Poco dopo Germania e Italia dichiarano guerra agli Stati Uniti. La guerra in Europa e quella in Asia diventano un solo conflitto: ora la guerra è davvero mondiale. Nei primi mesi il Giappone conquista gran parte dell’Asia sud-orientale.",
    ],
    title: "Pearl Harbor: la guerra diventa mondiale",
    unit,
  }),
  topic({
    after: ["s09.barbarossa"],
    id: "s09.olocausto",
    items: [
      recall(
        "s09.olocausto.shoah",
        "Quale parola ebraica, che significa «distruzione», indica lo sterminio degli ebrei?",
        "Shoah",
        ["la Shoah", "Shoà"]
      ),
      recall(
        "s09.olocausto.wannsee",
        "In quale conferenza del gennaio 1942 i capi nazisti organizzarono la «soluzione finale»?",
        "Conferenza di Wannsee",
        ["Wannsee", "la conferenza di Wannsee", "a Wannsee"]
      ),
      recall(
        "s09.olocausto.auschwitz",
        "Qual era il più grande campo di sterminio nazista?",
        "Auschwitz",
        [
          "Auschwitz-Birkenau",
          "il campo di Auschwitz",
          "campo di Auschwitz",
          "ad Auschwitz",
          "Birkenau",
        ]
      ),
      recall(
        "s09.olocausto.vittime",
        "Circa quanti milioni di ebrei furono uccisi nella Shoah?",
        "6 milioni",
        ["6", "sei", "sei milioni", "circa 6 milioni", "circa sei milioni"]
      ),
      recall(
        "s09.olocausto.varsavia",
        "In quale città polacca si trovava il ghetto più grande, che si ribellò nel 1943?",
        "Varsavia",
        ["a Varsavia", "ghetto di Varsavia", "il ghetto di Varsavia"]
      ),
      recall(
        "s09.olocausto.himmler",
        "Chi era il capo delle SS, che diresse lo sterminio degli ebrei?",
        "Heinrich Himmler",
        ["Himmler"]
      ),
      recall(
        "s09.olocausto.liberazione",
        "In quale giorno del 1945 i soldati sovietici liberarono Auschwitz? Oggi in quella data si celebra il Giorno della Memoria.",
        "27 gennaio",
        [
          "il 27 gennaio",
          "27 gennaio 1945",
          "il 27 gennaio 1945",
          "ventisette gennaio",
        ]
      ),
      recall(
        "s09.olocausto.levi",
        "Quale scrittore italiano, deportato ad Auschwitz, scrisse «Se questo è un uomo»?",
        "Primo Levi",
        ["Levi"]
      ),
      explain(
        "s09.olocausto.fasi",
        "Attraverso quali fasi i nazisti arrivarono allo sterminio degli ebrei?",
        "Prima della guerra i nazisti discriminano gli ebrei tedeschi con leggi e violenze, per spingerli a partire. Con la conquista della Polonia gli ebrei sono chiusi nei ghetti, quartieri sovraffollati dove si muore di fame e malattie. Dopo l’attacco all’Unione Sovietica, nel 1941, reparti speciali delle SS fucilano in massa gli ebrei dei territori occupati. Nel gennaio 1942 la conferenza di Wannsee organizza la «soluzione finale»: gli ebrei di tutta Europa sono deportati in treno nei campi di sterminio e uccisi nelle camere a gas. I morti sono circa sei milioni.",
        [
          [
            "ghetti",
            "Dice che prima dello sterminio ci sono la discriminazione e la chiusura nei ghetti",
          ],
          [
            "campi",
            "Dice che la soluzione finale avviene nei campi di sterminio con le camere a gas",
          ],
        ],
        [
          ["fucilazioni", "Ricorda le fucilazioni di massa a est dal 1941"],
          ["wannsee", "Nomina la conferenza di Wannsee del 1942"],
          ["numero", "Indica circa sei milioni di vittime"],
        ]
      ),
      explain(
        "s09.olocausto.campi",
        "Che differenza c’è tra campo di concentramento e campo di sterminio?",
        "Nel campo di concentramento i prigionieri sono rinchiusi e costretti al lavoro forzato. Molti muoiono di fame, fatica e violenze. Il campo di sterminio è costruito apposta per uccidere: chi arriva e non è giudicato adatto al lavoro è mandato subito nelle camere a gas. I campi di sterminio si trovano soprattutto nella Polonia occupata. Il più grande è Auschwitz, che è insieme campo di lavoro e di sterminio.",
        [
          [
            "concentramento",
            "Dice che nel campo di concentramento si è detenuti e costretti al lavoro",
          ],
          [
            "sterminio",
            "Dice che il campo di sterminio serve a uccidere in massa, con le camere a gas",
          ],
        ],
        [
          [
            "polonia",
            "Dice che i campi di sterminio erano soprattutto in Polonia",
          ],
          ["auschwitz", "Nomina Auschwitz"],
          ["selezione", "Ricorda la selezione all’arrivo"],
        ]
      ),
    ],
    lesson: [
      "Durante la guerra i nazisti cercano di uccidere tutti gli ebrei d’Europa. Questo sterminio si chiama Olocausto o Shoah, parola ebraica che significa «distruzione». È un genocidio: la distruzione voluta di un intero popolo. A dirigerlo è Heinrich Himmler, capo delle SS.",
      "Prima della guerra i nazisti colpiscono gli ebrei tedeschi con leggi e violenze, per spingerli a lasciare il paese. Con la conquista della Polonia cambiano metodo. Gli ebrei sono chiusi nei ghetti: quartieri recintati e sovraffollati, dove si muore di fame e di malattie. Devono portare sugli abiti un segno che li fa riconoscere, come la stella gialla. Il ghetto più grande è quello di Varsavia.",
      "Nel 1941, con l’attacco all’Unione Sovietica, cominciano le uccisioni di massa. Reparti speciali delle SS seguono l’esercito e fucilano gli ebrei dei villaggi e delle città. I corpi finiscono in fosse comuni.",
      "Nel gennaio 1942 alcuni capi nazisti si riuniscono a Wannsee, vicino a Berlino. Organizzano la «soluzione finale»: lo sterminio sistematico degli ebrei europei. Gli ebrei sono deportati in treno, chiusi in vagoni merci, verso i campi.",
      "Nei campi di concentramento i prigionieri sono rinchiusi e fanno lavori forzati. Molti muoiono di fame, fatica e violenze. I campi di sterminio sono invece costruiti apposta per uccidere. Si trovano soprattutto nella Polonia occupata. All’arrivo c’è la selezione: chi non può lavorare va subito nelle camere a gas. I corpi sono bruciati nei forni crematori. Il campo più grande è Auschwitz, in Polonia: è insieme campo di lavoro e di sterminio.",
      "Alcuni ebrei si ribellano: nel 1943 il ghetto di Varsavia resiste per quasi un mese. Il 27 gennaio 1945 i soldati sovietici liberano Auschwitz: oggi il 27 gennaio è il Giorno della Memoria. Gli ebrei uccisi sono circa sei milioni. Nei campi muoiono anche rom e sinti, oppositori politici, omosessuali, disabili e prigionieri di guerra. Lo scrittore Primo Levi, deportato ad Auschwitz, racconta il campo nel libro «Se questo è un uomo».",
    ],
    title: "L’Olocausto",
    unit,
  }),
  topic({
    after: ["s09.barbarossa", "s09.pearl-harbor"],
    id: "s09.svolta",
    items: [
      recall(
        "s09.svolta.midway",
        "In quale battaglia navale del giugno 1942 gli americani fermarono l’avanzata giapponese nel Pacifico?",
        "Midway",
        [
          "battaglia delle Midway",
          "la battaglia delle Midway",
          "battaglia di Midway",
          "la battaglia di Midway",
          "isole Midway",
          "delle Midway",
          "le Midway",
          "alle Midway",
        ]
      ),
      recall(
        "s09.svolta.alamein",
        "In quale battaglia in Egitto, nell’autunno 1942, gli inglesi sconfissero tedeschi e italiani?",
        "El Alamein",
        [
          "battaglia di El Alamein",
          "la battaglia di El Alamein",
          "a El Alamein",
          "ad El Alamein",
          "Alamein",
          "seconda battaglia di El Alamein",
        ]
      ),
      recall(
        "s09.svolta.stalingrado",
        "In quale città sul Volga un’intera armata tedesca fu circondata e costretta alla resa?",
        "Stalingrado",
        ["a Stalingrado", "battaglia di Stalingrado"]
      ),
      recall(
        "s09.svolta.anno",
        "In che anno si arresero i tedeschi a Stalingrado?",
        "1943"
      ),
      recall(
        "s09.svolta.sicilia",
        "In quale isola italiana sbarcarono gli Alleati nel luglio 1943?",
        "Sicilia",
        ["in Sicilia", "la Sicilia"]
      ),
      explain(
        "s09.svolta.perche",
        "Perché tra il 1942 e il 1943 la guerra arriva a una svolta?",
        "Fino al 1942 Germania, Italia e Giappone avanzano su tutti i fronti. Poi vengono fermati. Nel Pacifico gli americani vincono alle Midway nel giugno 1942. In Africa gli inglesi vincono a El Alamein e nel 1943 gli Alleati controllano tutto il Nordafrica. In Unione Sovietica i tedeschi sono circondati a Stalingrado e si arrendono nel febbraio 1943. Nel luglio 1943 gli Alleati sbarcano in Sicilia e a settembre l’Italia firma l’armistizio. Da questo momento l’iniziativa è degli Alleati, più forti per uomini e produzione industriale.",
        [
          [
            "battaglie",
            "Nomina almeno due sconfitte dell’Asse tra Midway, El Alamein e Stalingrado",
          ],
          [
            "iniziativa",
            "Dice che da allora l’Asse si difende e l’iniziativa passa agli Alleati",
          ],
        ],
        [
          [
            "stalingrado",
            "Dice che a Stalingrado i tedeschi si arrendono nel 1943",
          ],
          [
            "italia",
            "Ricorda lo sbarco in Sicilia o l’armistizio italiano del settembre 1943",
          ],
          [
            "risorse",
            "Collega la svolta alla superiorità di uomini e industrie di Stati Uniti e URSS",
          ],
        ]
      ),
    ],
    lesson: [
      "Nella prima metà del 1942 le potenze dell’Asse, cioè Germania, Italia e Giappone, sono al massimo della loro espansione. I loro nemici sono chiamati Alleati: Gran Bretagna, Stati Uniti e Unione Sovietica. Poi la guerra cambia direzione. Stati Uniti e Unione Sovietica hanno più uomini e più industrie. Le fabbriche americane producono enormi quantità di navi, aerei e carri armati.",
      "Nel Pacifico la svolta è la battaglia delle Midway, nel giugno 1942. Il Giappone perde quattro grandi portaerei, il cuore della sua flotta. Poi gli americani conquistano l’isola di Guadalcanal. Da allora sono i giapponesi a doversi difendere.",
      "In Nordafrica italiani e tedeschi combattono contro gli inglesi dal 1940. Nell’estate del 1942 arrivano fino in Egitto. Nell’autunno 1942 gli inglesi li sconfiggono a El Alamein. Poco dopo truppe americane e inglesi sbarcano in Marocco e in Algeria. Nella primavera del 1943 gli Alleati controllano tutto il Nordafrica.",
      "La battaglia decisiva è Stalingrado, città sovietica sul fiume Volga. Nell’estate del 1942 i tedeschi attaccano verso sud, per arrivare al petrolio del Caucaso. A Stalingrado si combatte casa per casa per mesi. Poi l’Armata rossa circonda l’armata tedesca. Il 2 febbraio 1943 i tedeschi si arrendono. La Germania non sembra più invincibile.",
      "Nel 1943 la guerra arriva in Italia. A luglio gli Alleati sbarcano in Sicilia. A settembre l’Italia firma l’armistizio con gli Alleati. Da questo momento l’Asse può solo difendersi: l’iniziativa è passata agli Alleati.",
    ],
    title: "1942-1943: la svolta nelle sorti della guerra",
    unit,
  }),
  topic({
    after: ["s09.svolta"],
    id: "s09.conferenze",
    items: [
      recall(
        "s09.svolta.casablanca",
        "In quale città del Marocco, nel gennaio 1943, Roosevelt e Churchill decisero di accettare solo una resa senza condizioni?",
        "Casablanca",
        ["a Casablanca"]
      ),
      recall(
        "s09.svolta.teheran",
        "In quale città si incontrarono per la prima volta insieme Roosevelt, Churchill e Stalin, alla fine del 1943?",
        "Teheran",
        ["a Teheran", "Tehran"]
      ),
      recall(
        "s09.conferenze.grandi",
        "Con quale espressione sono chiamati insieme Roosevelt, Churchill e Stalin?",
        "I tre grandi",
        ["tre grandi", "i 3 grandi", "3 grandi", "i Big Three", "Big Three"]
      ),
      explain(
        "s09.svolta.conferenze",
        "Che cosa decisero gli Alleati nelle conferenze di Casablanca e di Teheran?",
        "A Casablanca, nel gennaio 1943, Roosevelt e Churchill decidono che la guerra finirà solo con la resa senza condizioni dei nemici. Decidono anche di attaccare l’Italia. A Teheran, alla fine del 1943, si incontrano per la prima volta i «tre grandi»: Roosevelt, Churchill e Stalin. Stalin chiede un secondo fronte in Europa per alleggerire il peso sull’Armata rossa. Si decide lo sbarco in Francia per il 1944. Si comincia anche a discutere del dopoguerra.",
        [
          [
            "resa",
            "Dice che a Casablanca si decide la resa incondizionata dell’Asse",
          ],
          [
            "fronte",
            "Dice che a Teheran si decide di aprire un secondo fronte con lo sbarco in Francia",
          ],
        ],
        [
          ["grandi", "Nomina Roosevelt, Churchill e Stalin"],
          ["italia", "Ricorda la decisione di attaccare l’Italia"],
          ["dopoguerra", "Dice che si comincia a discutere del dopoguerra"],
        ]
      ),
    ],
    lesson: [
      "Nel 1943 l’iniziativa è passata agli Alleati, cioè Gran Bretagna, Stati Uniti e Unione Sovietica. Ora devono decidere insieme come vincere la guerra. Per questo i loro capi si incontrano in alcune conferenze.",
      "La prima è a Casablanca, in Marocco, nel gennaio 1943. Roosevelt e Churchill decidono che accetteranno solo una resa senza condizioni. Decidono anche di attaccare l’Italia: nel luglio 1943 gli Alleati sbarcano in Sicilia.",
      "La seconda è a Teheran, alla fine del 1943. Si incontrano per la prima volta i «tre grandi»: Roosevelt, Churchill e Stalin. Stalin chiede un secondo fronte in Europa, perché il peso della guerra è quasi tutto sull’Armata rossa. Si decide quindi uno sbarco in Francia per il 1944.",
      "A Teheran si comincia anche a discutere del dopoguerra. Lo sbarco deciso nella conferenza avviene in Normandia nel giugno 1944.",
    ],
    title: "Le conferenze di Casablanca e di Teheran",
    unit,
  }),
  topic({
    after: ["s09.conferenze"],
    id: "s09.reich",
    items: [
      recall(
        "s09.reich.normandia",
        "In quale regione della Francia sbarcarono gli Alleati nel giugno 1944?",
        "Normandia",
        ["in Normandia", "la Normandia"]
      ),
      recall(
        "s09.reich.data",
        "In quale giorno del 1944 avvenne lo sbarco in Normandia?",
        "6 giugno",
        ["il 6 giugno", "6 giugno 1944", "il 6 giugno 1944", "sei giugno"]
      ),
      recall(
        "s09.reich.eisenhower",
        "Quale generale americano comandò lo sbarco in Normandia?",
        "Dwight Eisenhower",
        [
          "Eisenhower",
          "Dwight D. Eisenhower",
          "Dwight David Eisenhower",
          "il generale Eisenhower",
          "generale Eisenhower",
        ]
      ),
      recall(
        "s09.reich.overlord",
        "Qual era il nome in codice dello sbarco in Normandia?",
        "Operazione Overlord",
        ["Overlord", "l’operazione Overlord"]
      ),
      recall(
        "s09.reich.berlino",
        "In quale città Hitler si uccise il 30 aprile 1945?",
        "Berlino",
        ["a Berlino"]
      ),
      recall(
        "s09.reich.resa",
        "In quale mese del 1945 la Germania firmò la resa?",
        "Maggio",
        ["a maggio", "in maggio", "maggio 1945"]
      ),
      recall(
        "s09.reich.armata",
        "Quale esercito conquistò Berlino nel 1945?",
        "Armata rossa",
        [
          "l’Armata rossa",
          "esercito sovietico",
          "l’esercito sovietico",
          "i sovietici",
          "sovietici",
          "quello sovietico",
          "sovietico",
          "esercito russo",
          "l’esercito russo",
          "i russi",
          "russi",
        ]
      ),
      explain(
        "s09.reich.sbarco",
        "Che cosa fu lo sbarco in Normandia e quale importanza ebbe?",
        "Il 6 giugno 1944 gli Alleati sbarcano sulle spiagge della Normandia, nel Nord della Francia. L’operazione, chiamata Overlord, è guidata dal generale Eisenhower. È il più grande sbarco della storia. Apre in Europa il secondo fronte deciso a Teheran. In agosto Parigi è liberata. La Germania è ora stretta tra gli anglo-americani a ovest e i sovietici a est. Va ricordato però che la maggior parte dell’esercito tedesco combatteva sul fronte orientale.",
        [
          [
            "dove",
            "Dice che gli Alleati sbarcano in Normandia nel giugno 1944",
          ],
          [
            "fronte",
            "Dice che lo sbarco apre un secondo fronte a ovest e stringe la Germania tra due fronti",
          ],
        ],
        [
          ["parigi", "Ricorda la liberazione di Parigi o della Francia"],
          ["eisenhower", "Nomina Eisenhower o l’operazione Overlord"],
          [
            "est",
            "Ricorda che il peso maggiore della guerra era sul fronte orientale",
          ],
        ]
      ),
      explain(
        "s09.reich.crollo",
        "Come crollò il Terzo Reich?",
        "Nel 1944 l’Armata rossa libera il territorio sovietico ed entra nell’Europa orientale. A ovest gli Alleati sbarcano in Normandia e liberano la Francia. Le città tedesche sono distrutte dai bombardamenti. Hitler rifiuta di arrendersi e ordina di resistere fino all’ultimo. Nella primavera del 1945 gli anglo-americani passano il Reno e i sovietici attaccano Berlino. Il 30 aprile Hitler si uccide nel suo bunker. Il 7 maggio 1945 la Germania firma la resa senza condizioni.",
        [
          [
            "fronti",
            "Dice che la Germania è invasa da est dai sovietici e da ovest dagli anglo-americani",
          ],
          [
            "resa",
            "Dice che Hitler si uccide e la Germania si arrende nel maggio 1945",
          ],
        ],
        [
          ["bombardamenti", "Ricorda i bombardamenti sulle città tedesche"],
          ["berlino", "Dice che Berlino è conquistata dai sovietici"],
          ["oltranza", "Dice che Hitler rifiuta la resa fino alla fine"],
        ]
      ),
    ],
    lesson: [
      "Dopo Stalingrado è soprattutto l’Armata rossa a logorare l’esercito tedesco: la maggior parte dei soldati tedeschi combatte a est. Nell’estate del 1943 i sovietici vincono a Kursk una grande battaglia di carri armati. Nel 1944 tutto il territorio sovietico è liberato. Finisce anche l’assedio di Leningrado, durato più di due anni. I sovietici entrano in Polonia, Romania, Ungheria, Bulgaria e Cecoslovacchia.",
      "Il 6 giugno 1944 gli Alleati aprono il secondo fronte. Sbarcano in Normandia, nel Nord della Francia. L’operazione si chiama Overlord e la comanda il generale americano Dwight Eisenhower. È il più grande sbarco della storia. Il 25 agosto Parigi è liberata.",
      "La Germania è ormai stretta tra due fronti. Il 20 luglio 1944 alcuni ufficiali tedeschi cercano di uccidere Hitler con una bomba, ma l’attentato fallisce. Hitler ordina di combattere fino all’ultimo. Spera nelle nuove armi, come i missili V2 lanciati su Londra.",
      "Gli Alleati bombardano senza sosta le città tedesche. Nel febbraio 1945 Dresda è distrutta. Nell’inverno 1944-1945 fallisce l’ultimo attacco tedesco a ovest, nelle Ardenne.",
      "Nella primavera del 1945 gli anglo-americani passano il fiume Reno. I sovietici danno l’assalto a Berlino. Il 30 aprile 1945 Hitler si uccide nel suo bunker. Il 7 maggio la Germania firma a Reims la resa senza condizioni. La guerra in Europa finisce l’8 maggio 1945.",
    ],
    title: "Il crollo del Terzo Reich",
    unit,
  }),
  topic({
    after: ["s09.pearl-harbor", "s09.reich"],
    id: "s09.giappone",
    items: [
      recall(
        "s09.giappone.truman",
        "Quale presidente americano decise di usare la bomba atomica?",
        "Harry Truman",
        ["Truman", "Harry S. Truman", "il presidente Truman"]
      ),
      recall(
        "s09.giappone.hiroshima",
        "Su quale città giapponese fu sganciata la prima bomba atomica, il 6 agosto 1945?",
        "Hiroshima",
        ["su Hiroshima"]
      ),
      recall(
        "s09.giappone.nagasaki",
        "Su quale città giapponese fu sganciata la seconda bomba atomica, il 9 agosto 1945?",
        "Nagasaki",
        ["su Nagasaki"]
      ),
      recall(
        "s09.giappone.giorno",
        "In quale giorno del 1945 fu sganciata la bomba atomica su Hiroshima?",
        "6 agosto",
        ["il 6 agosto", "6 agosto 1945", "il 6 agosto 1945", "sei agosto"]
      ),
      recall(
        "s09.giappone.firma",
        "In quale giorno del 1945 il Giappone firmò la resa, che chiuse la Seconda guerra mondiale?",
        "2 settembre",
        [
          "il 2 settembre",
          "2 settembre 1945",
          "il 2 settembre 1945",
          "due settembre",
        ]
      ),
      recall(
        "s09.giappone.manhattan",
        "Come si chiamava il progetto segreto americano per costruire la bomba atomica?",
        "Progetto Manhattan",
        ["Manhattan", "il progetto Manhattan"]
      ),
      recall(
        "s09.giappone.kamikaze",
        "Come si chiamavano i piloti giapponesi che si lanciavano con l’aereo contro le navi nemiche?",
        "Kamikaze",
        ["i kamikaze", "piloti kamikaze"]
      ),
      recall(
        "s09.giappone.anno",
        "In che anno finì la Seconda guerra mondiale?",
        "1945"
      ),
      explain(
        "s09.giappone.bomba",
        "Perché gli Stati Uniti usarono la bomba atomica e come si arrivò alla resa del Giappone?",
        "Nel 1945 il Giappone è ormai sconfitto ma non si arrende. A Iwo Jima e a Okinawa i soldati giapponesi combattono fino alla morte. I comandi americani temono che uno sbarco in Giappone costi moltissime vite. Il presidente Truman decide di usare la bomba atomica per costringere il Giappone alla resa. Il 6 agosto 1945 è colpita Hiroshima, il 9 agosto Nagasaki. L’8 agosto anche l’Unione Sovietica dichiara guerra al Giappone. Il 15 agosto l’imperatore annuncia la resa, firmata il 2 settembre 1945.",
        [
          [
            "motivo",
            "Dice che la bomba serviva a costringere il Giappone alla resa evitando uno sbarco molto costoso",
          ],
          [
            "citta",
            "Nomina Hiroshima e Nagasaki e colloca le bombe nell’agosto 1945",
          ],
        ],
        [
          ["truman", "Nomina Truman"],
          ["urss", "Ricorda la dichiarazione di guerra sovietica al Giappone"],
          ["resa", "Dice che il Giappone si arrende pochi giorni dopo"],
          [
            "resistenza",
            "Ricorda la resistenza giapponese a oltranza o i kamikaze",
          ],
        ]
      ),
      explain(
        "s09.giappone.bilancio",
        "Fai un bilancio della Seconda guerra mondiale: perché è diversa da tutte le guerre precedenti e che cosa lascia?",
        "È la guerra più distruttiva della storia: i morti sono più di 50 milioni e in maggioranza sono civili. Si combatte in Europa, in Asia, in Africa e sugli oceani, e i bombardamenti colpiscono le città. È anche una guerra tra idee opposte: le democrazie, alleate dell’Unione Sovietica, contro le dittature nazista e fascista. Dentro la guerra avviene la Shoah, con sei milioni di ebrei uccisi. Finisce con la bomba atomica, un’arma che può distruggere l’umanità. Dopo la guerra l’Europa non è più il centro del mondo: le nuove superpotenze sono Stati Uniti e Unione Sovietica. Nasce l’ONU per difendere la pace e i capi nazisti sono processati a Norimberga.",
        [
          [
            "civili",
            "Dice che la guerra fa decine di milioni di morti, in gran parte civili",
          ],
          [
            "superpotenze",
            "Dice che dalla guerra escono due superpotenze, Stati Uniti e Unione Sovietica, e l’Europa perde il primato",
          ],
        ],
        [
          ["shoah", "Ricorda la Shoah"],
          ["atomica", "Ricorda la bomba atomica"],
          ["onu", "Nomina l’ONU o il processo di Norimberga"],
          [
            "ideologie",
            "Dice che fu uno scontro tra democrazie e dittature nazifasciste",
          ],
        ]
      ),
    ],
    lesson: [
      "Dopo la resa della Germania la guerra continua nel Pacifico. Gli americani riconquistano un’isola dopo l’altra e si avvicinano al Giappone. I giapponesi usano i kamikaze: piloti che si lanciano con l’aereo contro le navi nemiche e muoiono nell’attacco.",
      "Nel 1945 gli americani conquistano le isole di Iwo Jima e di Okinawa. Le battaglie sono durissime: i soldati giapponesi preferiscono morire piuttosto che arrendersi. I comandi americani temono che uno sbarco in Giappone costi moltissime vite.",
      "Intanto gli Stati Uniti hanno costruito un’arma nuova. Dal 1942 un gruppo di scienziati lavora in segreto al progetto Manhattan, guidato dal fisico Robert Oppenheimer. Ne fa parte anche l’italiano Enrico Fermi. Il risultato è la bomba atomica, molto più potente di ogni altra arma. Nell’aprile 1945 Roosevelt muore. Il nuovo presidente, Harry Truman, decide di usare la bomba per costringere il Giappone alla resa senza uno sbarco.",
      "Il 6 agosto 1945 la prima bomba atomica distrugge Hiroshima. Il 9 agosto la seconda colpisce Nagasaki. Muoiono subito decine di migliaia di persone in ciascuna città. Molte altre muoiono in seguito per le ustioni e le radiazioni. L’8 agosto anche l’Unione Sovietica dichiara guerra al Giappone.",
      "Il 15 agosto 1945 l’imperatore annuncia la resa. La firma arriva il 2 settembre 1945. La Seconda guerra mondiale è finita. È la guerra più distruttiva della storia: i morti sono più di 50 milioni, in maggioranza civili. Tra loro ci sono i sei milioni di ebrei uccisi nella Shoah.",
      "È stata anche una guerra tra idee opposte: le democrazie, alleate dell’Unione Sovietica, contro le dittature nazista e fascista. Ne esce un mondo nuovo. L’Europa è in rovina e non è più il centro del mondo: le nuove superpotenze sono Stati Uniti e Unione Sovietica. La bomba atomica è un’arma che può distruggere l’umanità. Nel 1945 i vincitori discutono il dopoguerra nelle conferenze di Yalta e di Potsdam. Nasce l’ONU, per difendere la pace. I capi nazisti sono processati a Norimberga per crimini contro l’umanità.",
    ],
    title: "La resa del Giappone e la fine della guerra",
    unit,
  }),
];
