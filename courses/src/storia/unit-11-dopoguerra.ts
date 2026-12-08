import { explain, recall, topic } from "./build.ts";

const unit = "Il mondo nel dopoguerra e la guerra fredda";

/**
 * Unit 11 of the programme: the world after 1945, Yalta, Potsdam and the UN,
 * the Nuremberg trial, the two blocs, the Truman doctrine and the Marshall
 * plan, the Berlin crisis, the balance of terror, the Berlin Wall and its
 * fall in 1989.
 */
export const dopoguerra = [
  topic({
    id: "s11.macerie",
    items: [
      recall(
        "s11.macerie.superpotenze",
        "Con quale parola si indicano Stati Uniti e Unione Sovietica, i due paesi più forti del mondo dopo il 1945?",
        "Superpotenze",
        ["le superpotenze", "superpotenza", "le due superpotenze"]
      ),
      recall(
        "s11.macerie.morti-urss",
        "Quale paese vincitore ha il numero più alto di morti nella Seconda guerra mondiale, oltre venti milioni?",
        "Unione Sovietica",
        [
          "l’Unione Sovietica",
          "URSS",
          "l’URSS",
          "Russia",
          "la Russia",
          "Unione Sovietica (URSS)",
        ]
      ),
      recall(
        "s11.macerie.mercato-nero",
        "Come si chiama il commercio illegale di beni razionati, venduti di nascosto a prezzi molto alti?",
        "Mercato nero",
        ["il mercato nero", "borsa nera", "la borsa nera"]
      ),
      recall(
        "s11.macerie.bipolare",
        "Con quale aggettivo si definisce un mondo dominato da due sole grandi potenze?",
        "Bipolare",
        ["bipolarismo", "mondo bipolare", "sistema bipolare"]
      ),
      recall(
        "s11.macerie.dollaro",
        "Quale moneta diventa nel dopoguerra il riferimento per gli scambi internazionali?",
        "Dollaro",
        ["il dollaro", "dollaro americano", "il dollaro americano"]
      ),
      explain(
        "s11.macerie.condizioni",
        "In quali condizioni si trova l’Europa alla fine della Seconda guerra mondiale?",
        "L’Europa è in rovina. I morti nel mondo sono più di cinquanta milioni, in gran parte civili. Città, fabbriche, ponti, ferrovie e porti sono distrutti dai bombardamenti. La produzione è crollata e il livello di vita è molto più basso di prima: mancano cibo, case e carbone, il cibo è razionato e chi può compra al mercato nero. Milioni di profughi, reduci e deportati attraversano il continente per tornare a casa o cercarne una nuova.",
        [
          [
            "distruzioni",
            "Parla delle distruzioni materiali: città, fabbriche o vie di comunicazione",
          ],
          [
            "vita",
            "Dice che il livello di vita crolla: fame, mancanza di case o razionamento",
          ],
        ],
        [
          [
            "morti",
            "Ricorda l’altissimo numero di morti, in gran parte civili",
          ],
          ["profughi", "Ricorda i milioni di profughi e di senza casa"],
          ["mercato", "Nomina il mercato nero o l’inflazione"],
        ]
      ),
      explain(
        "s11.macerie.due",
        "Perché dopo il 1945 si parla di due superpotenze e in che cosa sono diverse?",
        "La guerra ha tolto all’Europa il primato nel mondo: anche Gran Bretagna e Francia, pur vincitrici, sono indebolite. Restano due soli paesi molto più forti degli altri per esercito ed economia: Stati Uniti e Unione Sovietica. Hanno modelli opposti. Gli Stati Uniti sono una democrazia liberale con un’economia capitalista, fondata sul mercato e sulla libera iniziativa. L’Unione Sovietica è uno Stato comunista a partito unico, con un’economia diretta dallo Stato. Le forze però non sono uguali: gli Stati Uniti escono dalla guerra ricchi e senza distruzioni, l’URSS vittoriosa ma devastata.",
        [
          [
            "primato",
            "Dice che l’Europa perde il primato e che restano due sole grandi potenze, USA e URSS",
          ],
          [
            "modelli",
            "Oppone democrazia e capitalismo degli Stati Uniti a comunismo ed economia di Stato dell’URSS",
          ],
        ],
        [
          [
            "squilibrio",
            "Dice che gli Stati Uniti sono più ricchi e non hanno subito distruzioni",
          ],
          ["urss", "Ricorda le enormi perdite dell’Unione Sovietica"],
        ]
      ),
    ],
    lesson: [
      "Nel 1945 la guerra finisce e lascia un mondo in rovina. I morti sono più di cinquanta milioni, e in gran parte sono civili. La sola Unione Sovietica ne conta più di venti milioni.",
      "In Europa e in Giappone molte città sono cumuli di macerie. I bombardamenti hanno distrutto case, fabbriche, ponti, ferrovie e porti. I campi sono stati abbandonati o devastati. La produzione è molto più bassa di prima della guerra.",
      "Il livello di vita crolla. Mancano il cibo, le case, il carbone per scaldarsi. Il cibo è razionato: ogni persona può comprarne solo una piccola quantità fissa. Chi ha denaro compra al mercato nero, cioè di nascosto e a prezzi altissimi. I prezzi salgono e la moneta perde valore: è l’inflazione.",
      "Milioni di persone sono in viaggio: soldati che tornano, prigionieri, sopravvissuti ai lager, profughi cacciati dalle loro terre. Tra questi ci sono milioni di tedeschi espulsi dall’Europa orientale.",
      "La guerra cambia anche i rapporti di forza. L’Europa perde il primato che aveva da secoli. Gran Bretagna e Francia hanno vinto, ma sono indebolite. Restano due superpotenze, cioè due Stati molto più forti di tutti gli altri: Stati Uniti e Unione Sovietica. Il mondo diventa bipolare.",
      "Le due superpotenze hanno modelli opposti. Gli Stati Uniti sono una democrazia con un’economia capitalista, fondata sul mercato. L’Unione Sovietica è uno Stato comunista: un solo partito e un’economia diretta dallo Stato. Non sono forti allo stesso modo. Gli Stati Uniti non hanno subito distruzioni, producono moltissimo e il dollaro è la moneta degli scambi mondiali. L’URSS ha vinto, ma è devastata.",
    ],
    title: "Il mondo nel 1945: le distruzioni e le due superpotenze",
    unit,
  }),
  topic({
    after: ["s11.macerie"],
    id: "s11.conferenze",
    items: [
      recall(
        "s11.conferenze.yalta-anno",
        "In che anno si tengono le conferenze di Yalta e di Potsdam?",
        "1945"
      ),
      recall(
        "s11.conferenze.crimea",
        "In quale penisola sul mar Nero si trova Yalta?",
        "Crimea",
        ["la Crimea", "in Crimea"]
      ),
      recall(
        "s11.conferenze.truman",
        "Quale presidente rappresentò gli Stati Uniti a Potsdam, dopo la morte di Roosevelt?",
        "Harry Truman",
        ["Truman", "Harry S. Truman"]
      ),
      recall(
        "s11.conferenze.zone",
        "In quante zone di occupazione fu divisa la Germania?",
        "4",
        ["quattro", "in quattro", "in 4", "quattro zone", "4 zone"]
      ),
      recall(
        "s11.conferenze.oder-neisse",
        "Lungo quali due fiumi passa dal 1945 il nuovo confine tra Germania e Polonia?",
        "Oder e Neisse",
        [
          "Oder-Neisse",
          "l’Oder e il Neisse",
          "l’Oder e la Neisse",
          "Oder Neisse",
          "Neisse e Oder",
          "linea Oder-Neisse",
          "la linea Oder-Neisse",
        ]
      ),
      explain(
        "s11.conferenze.decisioni",
        "Che cosa decidono i vincitori nelle conferenze di Yalta e di Potsdam?",
        "A Yalta, nel febbraio 1945, Roosevelt, Churchill e Stalin si incontrano quando la vittoria è ormai vicina. Decidono di dividere la Germania in zone di occupazione, promettono elezioni libere nei paesi liberati e preparano la nascita dell’ONU; Stalin si impegna a entrare in guerra contro il Giappone. A Potsdam, nell’estate 1945, la Germania è già sconfitta. I vincitori confermano le quattro zone di occupazione, per la Germania e per Berlino. Decidono il disarmo, la denazificazione e il processo ai capi nazisti. Il confine della Polonia si sposta a ovest, sulla linea dei fiumi Oder e Neisse. Tra gli alleati cresce però la diffidenza.",
        [
          [
            "germania",
            "Dice che la Germania viene divisa in zone di occupazione tra i vincitori",
          ],
          [
            "protagonisti",
            "Nomina i tre grandi: Stati Uniti, Gran Bretagna e Unione Sovietica, o i loro capi",
          ],
        ],
        [
          [
            "elezioni",
            "Ricorda la promessa di elezioni libere nei paesi liberati",
          ],
          [
            "denazificazione",
            "Ricorda il disarmo, la denazificazione o il processo ai capi nazisti",
          ],
          ["polonia", "Ricorda lo spostamento a ovest del confine polacco"],
          ["berlino", "Ricorda che anche Berlino è divisa in quattro settori"],
        ]
      ),
    ],
    lesson: [
      "Nel febbraio 1945 la Germania è quasi sconfitta. I capi dei tre grandi paesi alleati si incontrano a Yalta, in Crimea: Roosevelt per gli Stati Uniti, Churchill per la Gran Bretagna, Stalin per l’Unione Sovietica. Devono decidere come sarà l’Europa dopo la guerra.",
      "A Yalta si decide che la Germania sarà divisa in zone di occupazione. I paesi liberati potranno scegliere il loro governo con elezioni libere. Stalin promette di entrare in guerra contro il Giappone. I tre si accordano anche per creare una nuova organizzazione mondiale per la pace: sarà l’ONU.",
      "Tra luglio e agosto 1945 i vincitori si ritrovano a Potsdam, vicino a Berlino. Roosevelt è morto e al suo posto c’è Harry Truman. La Germania è divisa in quattro zone: americana, britannica, francese e sovietica. Anche Berlino, che sta dentro la zona sovietica, è divisa in quattro settori. Il paese deve essere disarmato e liberato dal nazismo: è la denazificazione. I capi nazisti saranno processati.",
      "Cambiano anche i confini. L’URSS si allarga a ovest e tiene i paesi baltici e la Polonia orientale. La Polonia in cambio riceve territori tedeschi fino ai fiumi Oder e Neisse. Milioni di tedeschi devono lasciare quelle terre. I trattati di pace con gli alleati della Germania, tra cui l’Italia, sono firmati a Parigi nel 1947.",
    ],
    title: "Le conferenze di Yalta e di Potsdam",
    unit,
  }),
  topic({
    after: ["s11.conferenze"],
    id: "s11.onu",
    items: [
      recall(
        "s11.conferenze.san-francisco",
        "In quale città americana fu firmato nel giugno 1945 lo Statuto dell’ONU?",
        "San Francisco",
        ["a San Francisco"]
      ),
      recall("s11.conferenze.onu-anno", "In che anno nasce l’ONU?", "1945"),
      recall(
        "s11.conferenze.societa-nazioni",
        "Quale organizzazione internazionale, nata dopo la Prima guerra mondiale, viene sostituita dall’ONU?",
        "Società delle Nazioni",
        [
          "la Società delle Nazioni",
          "SdN",
          "Lega delle Nazioni",
          "la Lega delle Nazioni",
        ]
      ),
      recall(
        "s11.conferenze.veto",
        "Come si chiama il diritto dei cinque membri permanenti del Consiglio di sicurezza di bloccare una decisione?",
        "Diritto di veto",
        ["veto", "il veto", "il diritto di veto"]
      ),
      explain(
        "s11.conferenze.onu",
        "Che cos’è l’ONU, quando nasce e come funziona?",
        "L’ONU, Organizzazione delle Nazioni Unite, nasce nel 1945 con lo Statuto firmato a San Francisco e ha sede a New York. Prende il posto della Società delle Nazioni, che non aveva saputo impedire la guerra. Il suo scopo è mantenere la pace e la sicurezza nel mondo. Nell’Assemblea generale siedono tutti gli Stati membri, ciascuno con un voto. Le decisioni più importanti spettano al Consiglio di sicurezza, che può anche autorizzare l’uso della forza. Ne fanno parte cinque membri permanenti con diritto di veto: Stati Uniti, Unione Sovietica, Gran Bretagna, Francia e Cina. Quando le due superpotenze diventano nemiche, i loro veti bloccano spesso l’ONU. Nel 1948 l’ONU approva la Dichiarazione universale dei diritti umani.",
        [
          ["scopo", "Dice che l’ONU nasce nel 1945 per mantenere la pace"],
          [
            "consiglio",
            "Nomina il Consiglio di sicurezza con i membri permanenti e il diritto di veto",
          ],
        ],
        [
          ["assemblea", "Nomina l’Assemblea generale, con tutti gli Stati"],
          ["societa", "Ricorda che sostituisce la Società delle Nazioni"],
          [
            "paralisi",
            "Dice che i veti delle superpotenze spesso paralizzano l’ONU",
          ],
          ["diritti", "Ricorda la Dichiarazione universale dei diritti umani"],
        ]
      ),
    ],
    lesson: [
      "A Yalta i tre grandi alleati si sono accordati per creare una nuova organizzazione mondiale per la pace. Nel giugno 1945 a San Francisco i delegati di 50 Stati firmano lo Statuto dell’ONU, l’Organizzazione delle Nazioni Unite. Lo Statuto entra in vigore il 24 ottobre 1945: quel giorno nasce l’ONU. La sede è a New York.",
      "L’ONU sostituisce la Società delle Nazioni, che non aveva impedito la guerra. Il suo scopo è mantenere la pace e la sicurezza nel mondo.",
      "Nell’Assemblea generale ogni Stato ha un voto, ma l’Assemblea può solo dare raccomandazioni. Le decisioni che contano spettano al Consiglio di sicurezza, che può anche autorizzare l’uso della forza. Cinque suoi membri sono permanenti: Stati Uniti, Unione Sovietica, Gran Bretagna, Francia e Cina. Ognuno ha il diritto di veto, cioè può bloccare da solo una decisione.",
      "Dopo la guerra Stati Uniti e Unione Sovietica diventano nemici. Così i loro veti fermano spesso l’ONU. Nel 1948 l’ONU approva la Dichiarazione universale dei diritti umani.",
    ],
    title: "La nascita dell’ONU",
    unit,
  }),
  topic({
    after: ["s11.conferenze"],
    id: "s11.norimberga",
    items: [
      recall(
        "s11.norimberga.citta",
        "In quale città tedesca furono processati i capi nazisti?",
        "Norimberga",
        ["a Norimberga"]
      ),
      recall(
        "s11.norimberga.inizio",
        "In che anno comincia il processo di Norimberga?",
        "1945"
      ),
      recall(
        "s11.norimberga.fine",
        "In che anno si conclude, con la sentenza, il processo di Norimberga?",
        "1946"
      ),
      recall(
        "s11.norimberga.crimine",
        "Come si chiama il nuovo tipo di crimine, nato a Norimberga, che punisce lo sterminio e la persecuzione di intere popolazioni civili?",
        "Crimini contro l’umanità",
        [
          "crimine contro l’umanità",
          "i crimini contro l’umanità",
          "il crimine contro l’umanità",
          "crimini contro l'umanità",
          "crimine contro l'umanità",
          "contro l’umanità",
          "crimini contro la umanità",
        ]
      ),
      recall(
        "s11.norimberga.condanne",
        "Quante furono le condanne a morte nel processo di Norimberga?",
        "12",
        ["dodici", "12 condanne", "dodici condanne"]
      ),
      recall(
        "s11.norimberga.goring",
        "Quale imputato di Norimberga, capo dell’aviazione e numero due del regime nazista, si uccise prima dell’esecuzione?",
        "Hermann Göring",
        ["Göring", "Goering", "Hermann Goering", "Goring", "Hermann Goring"]
      ),
      explain(
        "s11.norimberga.cosa",
        "Che cosa fu il processo di Norimberga e come si concluse?",
        "Fu il processo ai principali capi della Germania nazista, tenuto a Norimberga tra il novembre 1945 e l’ottobre 1946. I giudici appartenevano alle quattro potenze vincitrici: Stati Uniti, Unione Sovietica, Gran Bretagna e Francia. Le accuse principali erano crimini contro la pace, crimini di guerra e crimini contro l’umanità. Gli imputati si difesero dicendo di avere solo obbedito agli ordini, ma il tribunale non accettò questa scusa. Dodici furono condannati a morte, altri al carcere, tre furono assolti. Durante il processo il mondo conobbe le prove dello sterminio degli ebrei.",
        [
          [
            "imputati",
            "Dice che furono processati i capi nazisti da un tribunale dei paesi vincitori",
          ],
          [
            "accuse",
            "Nomina almeno un’accusa: crimini contro la pace, di guerra o contro l’umanità",
          ],
        ],
        [
          ["date", "Colloca il processo tra il 1945 e il 1946"],
          ["sentenza", "Ricorda le condanne a morte"],
          [
            "ordini",
            "Ricorda che obbedire agli ordini non fu accettato come scusa",
          ],
          ["shoah", "Dice che il processo rese note le prove dello sterminio"],
        ]
      ),
      explain(
        "s11.norimberga.importanza",
        "Perché il processo di Norimberga è importante nella storia del diritto?",
        "Per la prima volta i capi di uno Stato rispondono di persona, davanti a un tribunale internazionale, dei crimini commessi dal loro governo. Nasce il concetto di crimine contro l’umanità: alcuni diritti delle persone valgono sempre, e chi li viola deve essere punito da tutta la comunità internazionale. Si afferma anche che scatenare una guerra di aggressione è un crimine e che nessuno può giustificarsi dicendo di avere eseguito ordini. Alcuni criticarono il processo come giustizia dei vincitori. Ma i suoi principi sono la base della giustizia penale internazionale di oggi.",
        [
          [
            "responsabilita",
            "Dice che i capi rispondono personalmente dei crimini davanti a un tribunale internazionale",
          ],
          ["umanita", "Nomina la nascita dei crimini contro l’umanità"],
        ],
        [
          [
            "aggressione",
            "Dice che la guerra di aggressione diventa un crimine",
          ],
          ["ordini", "Dice che l’obbedienza agli ordini non cancella la colpa"],
          ["critica", "Ricorda la critica: una giustizia fatta dai vincitori"],
          [
            "eredita",
            "Collega Norimberga alla giustizia internazionale di oggi",
          ],
        ]
      ),
    ],
    lesson: [
      "Già durante la guerra gli alleati avevano deciso di processare i capi nazisti. Il processo si apre nel novembre 1945 a Norimberga, la città dove il partito nazista teneva i suoi grandi raduni. Dura quasi un anno e si chiude nell’ottobre 1946.",
      "Il tribunale è internazionale. I giudici vengono dalle quattro potenze vincitrici: Stati Uniti, Unione Sovietica, Gran Bretagna e Francia. Hitler, Himmler e Goebbels si sono uccisi. Sono giudicati ventidue tra i massimi capi del regime; uno di loro è assente, perché non è stato trovato. Il più importante è Hermann Göring, capo dell’aviazione e numero due del nazismo.",
      "Le accuse principali sono tre. I crimini contro la pace: avere preparato e scatenato una guerra di aggressione. I crimini di guerra: uccisioni di prigionieri, rappresaglie, deportazioni. I crimini contro l’umanità: lo sterminio e la persecuzione di intere popolazioni civili. Quest’ultima accusa è nuova.",
      "Molti imputati dicono di avere solo obbedito agli ordini. Il tribunale non accetta questa difesa: ognuno risponde di ciò che ha fatto. Dodici imputati sono condannati a morte, sette al carcere, tre sono assolti. Göring si uccide prima dell’esecuzione.",
      "Al processo vengono mostrati documenti, filmati e testimonianze sui lager. Qui viene indicata la cifra di circa sei milioni di ebrei uccisi. L’orrore dello sterminio diventa noto a tutto il mondo. Un processo simile si tiene a Tokyo contro i capi giapponesi.",
      "Alcuni criticano il processo: sono i vincitori a giudicare i vinti. Ma Norimberga afferma principi nuovi. La guerra di aggressione è un crimine. Chi governa risponde di persona. Certi diritti valgono per tutti gli esseri umani. Su questi principi si fonda la giustizia internazionale di oggi.",
    ],
    title: "Il processo di Norimberga",
    unit,
  }),
  topic({
    after: ["s11.conferenze"],
    id: "s11.blocchi",
    items: [
      recall(
        "s11.blocchi.cortina",
        "Con quale espressione Churchill descrive nel 1946 il confine chiuso che divide l’Europa in due?",
        "Cortina di ferro",
        ["la cortina di ferro", "una cortina di ferro"]
      ),
      recall(
        "s11.blocchi.churchill",
        "Quale statista britannico dice nel 1946 che sull’Europa è scesa una «cortina di ferro»?",
        "Winston Churchill",
        ["Churchill"]
      ),
      recall(
        "s11.blocchi.fulton",
        "In che anno Churchill tiene il discorso di Fulton sulla cortina di ferro?",
        "1946"
      ),
      recall(
        "s11.blocchi.democrazie",
        "Come si chiamano i regimi comunisti dell’Europa orientale, controllati dall’Unione Sovietica?",
        "Democrazie popolari",
        ["le democrazie popolari", "democrazia popolare"]
      ),
      recall(
        "s11.blocchi.nome",
        "Come si chiama il lungo scontro tra Stati Uniti e Unione Sovietica, mai combattuto direttamente con le armi?",
        "Guerra fredda",
        ["la guerra fredda"]
      ),
      recall(
        "s11.blocchi.armata-rossa",
        "Come si chiama l’esercito sovietico, che nel 1945 occupa l’Europa orientale?",
        "Armata Rossa",
        ["l’Armata Rossa"]
      ),
      explain(
        "s11.blocchi.divisione",
        "Come e perché l’Europa si divide in due blocchi dopo il 1945?",
        "La divisione nasce dalla guerra stessa: nel 1945 l’Armata Rossa occupa l’Europa orientale, gli angloamericani quella occidentale. Ogni superpotenza porta il proprio modello nella zona che controlla. A est Stalin vuole una fascia di paesi amici che protegga l’URSS. Tra il 1945 e il 1948 impone governi comunisti in Polonia, Cecoslovacchia, Ungheria, Romania e Bulgaria: sono le democrazie popolari. A ovest nascono democrazie parlamentari con economia di mercato, alleate degli Stati Uniti. Nel 1946 Churchill dice che sull’Europa è scesa una cortina di ferro.",
        [
          [
            "occupazione",
            "Collega la divisione alle zone occupate dai sovietici a est e dagli angloamericani a ovest",
          ],
          [
            "modelli",
            "Oppone i regimi comunisti dell’Est alle democrazie con economia di mercato dell’Ovest",
          ],
        ],
        [
          ["cortina", "Cita la cortina di ferro di Churchill"],
          [
            "sicurezza",
            "Spiega che Stalin vuole una fascia di paesi a protezione dell’URSS",
          ],
          ["paesi", "Nomina almeno due democrazie popolari"],
        ]
      ),
      explain(
        "s11.blocchi.fredda",
        "Che cosa significa «guerra fredda»?",
        "È lo scontro tra Stati Uniti e Unione Sovietica, e tra i loro alleati, che dura dal 1947 circa fino al 1989-1991. È «fredda» perché le due superpotenze non si combattono mai direttamente: una guerra tra loro, con le armi atomiche, distruggerebbe entrambe. Lo scontro avviene in altri modi: la corsa agli armamenti, la propaganda, lo spionaggio, la gara economica e tecnologica. Avviene anche con guerre locali, in cui ciascuna superpotenza sostiene una parte. È insieme uno scontro di potenza e di idee: capitalismo e democrazia contro comunismo.",
        [
          [
            "indiretto",
            "Dice che USA e URSS non si combattono mai direttamente con le armi",
          ],
          [
            "ideologia",
            "Dice che si oppongono due sistemi: capitalismo e democrazia contro comunismo",
          ],
        ],
        [
          [
            "atomica",
            "Spiega che la bomba atomica rende impossibile la guerra diretta",
          ],
          [
            "forme",
            "Nomina le forme dello scontro: armamenti, propaganda, spionaggio o guerre locali",
          ],
          [
            "durata",
            "Colloca la guerra fredda tra la fine degli anni Quaranta e il 1989-1991",
          ],
        ]
      ),
    ],
    lesson: [
      "Stati Uniti e Unione Sovietica hanno vinto insieme contro Hitler. Ma finita la guerra l’alleanza si rompe. Ciascuna superpotenza teme l’altra e vuole allargare la propria influenza.",
      "La divisione dell’Europa segue la posizione degli eserciti nel 1945. L’Armata Rossa, l’esercito sovietico, occupa l’Europa orientale. Americani e britannici occupano quella occidentale. Ognuno porta il proprio sistema nella zona che controlla.",
      "A est Stalin vuole una fascia di paesi amici che protegga l’URSS da nuove invasioni. A Yalta aveva promesso elezioni libere, ma non mantiene la promessa. Tra il 1945 e il 1948 i partiti comunisti, sostenuti da Mosca, prendono tutto il potere in Polonia, Cecoslovacchia, Ungheria, Romania e Bulgaria. Questi regimi si chiamano democrazie popolari. In realtà c’è un solo partito e l’economia è diretta dallo Stato.",
      "A ovest rinascono le democrazie parlamentari, con più partiti, elezioni libere ed economia di mercato. Questi paesi si legano agli Stati Uniti. Nel marzo 1946 l’ex primo ministro britannico Winston Churchill parla a Fulton, negli Stati Uniti. Dice che sull’Europa è scesa una «cortina di ferro», da Stettino sul Baltico a Trieste sull’Adriatico. L’espressione indica il confine chiuso tra i due blocchi.",
      "Comincia così, intorno al 1947, la guerra fredda. È uno scontro di potenza e di idee: capitalismo e democrazia contro comunismo. Si chiama «fredda» perché le due superpotenze non si combattono mai direttamente. Una guerra tra loro, con le armi atomiche, distruggerebbe entrambe. Si combattono quindi in altri modi: la corsa agli armamenti, la propaganda, lo spionaggio e la gara economica. A volte si affrontano in guerre locali, sostenendo ciascuna una parte. Lo scontro dura più di quarant’anni, fino al 1989-1991.",
    ],
    title: "L’Europa divisa in due blocchi e la guerra fredda",
    unit,
  }),
  topic({
    after: ["s11.blocchi"],
    id: "s11.marshall",
    items: [
      recall(
        "s11.marshall.dottrina-anno",
        "In che anno il presidente Truman annuncia la sua dottrina?",
        "1947"
      ),
      recall(
        "s11.marshall.contenimento",
        "Con quale parola si indica la politica americana di fermare l’espansione del comunismo?",
        "Contenimento",
        [
          "il contenimento",
          "politica del contenimento",
          "politica di contenimento",
          "la politica del contenimento",
          "containment",
        ]
      ),
      recall(
        "s11.marshall.grecia",
        "Oltre alla Turchia, quale paese del Mediterraneo riceve i primi aiuti della dottrina Truman?",
        "Grecia",
        ["la Grecia"]
      ),
      recall(
        "s11.marshall.nome",
        "Come si chiama il piano di aiuti economici americani all’Europa, avviato nel 1948?",
        "Piano Marshall",
        [
          "il piano Marshall",
          "ERP",
          "European Recovery Program",
          "piano Marshall (ERP)",
        ]
      ),
      recall(
        "s11.marshall.chi",
        "Quale segretario di Stato americano propone nel 1947 il piano di aiuti economici all’Europa?",
        "George Marshall",
        [
          "Marshall",
          "George C. Marshall",
          "generale Marshall",
          "il generale Marshall",
          "George Catlett Marshall",
        ]
      ),
      explain(
        "s11.marshall.dottrina",
        "Che cos’è la dottrina Truman?",
        "È la linea di politica estera annunciata dal presidente Truman al Congresso nel marzo 1947. Gli Stati Uniti si impegnano ad aiutare, con denaro e armi, i popoli liberi minacciati da minoranze armate o da pressioni esterne, cioè dal comunismo. L’occasione sono la Grecia, dove i comunisti combattono una guerra civile, e la Turchia, sotto pressione sovietica. È la politica del contenimento: non attaccare l’URSS, ma impedire che il comunismo si allarghi. Con essa gli Stati Uniti abbandonano l’isolazionismo.",
        [
          [
            "aiuto",
            "Dice che gli Stati Uniti si impegnano ad aiutare i paesi minacciati dal comunismo",
          ],
          [
            "contenimento",
            "Parla di contenimento: fermare l’espansione sovietica",
          ],
        ],
        [
          ["anno", "Colloca la dottrina nel 1947"],
          ["grecia", "Nomina la Grecia o la Turchia"],
          [
            "isolazionismo",
            "Dice che gli Stati Uniti non tornano all’isolazionismo",
          ],
        ]
      ),
      explain(
        "s11.marshall.piano",
        "Che cos’è il piano Marshall e quali scopi ha?",
        "È il programma di aiuti economici degli Stati Uniti all’Europa, proposto nel 1947 dal segretario di Stato George Marshall e attuato dal 1948 al 1952. Gli Stati Uniti mandano materie prime, macchinari, cibo e prestiti per miliardi di dollari. Lo scopo economico è far ripartire la produzione europea e avere di nuovo un mercato per le merci americane. Lo scopo politico è togliere forza ai partiti comunisti: dove c’è benessere il comunismo attira meno. Gli aiuti sono offerti anche all’Est, ma Stalin obbliga i paesi del suo blocco a rifiutare. Il piano accelera la ricostruzione dell’Europa occidentale e la lega agli Stati Uniti. Così rende più netta la divisione dell’Europa.",
        [
          [
            "aiuti",
            "Dice che è un piano di aiuti economici americani per ricostruire l’Europa",
          ],
          [
            "politico",
            "Spiega lo scopo politico: fermare il comunismo con il benessere",
          ],
        ],
        [
          ["date", "Colloca il piano tra il 1948 e il 1952"],
          ["rifiuto", "Ricorda il rifiuto dell’URSS e dei paesi dell’Est"],
          ["mercato", "Ricorda il vantaggio per l’economia americana"],
          [
            "divisione",
            "Dice che il piano rende più netta la divisione dell’Europa",
          ],
        ]
      ),
    ],
    lesson: [
      "Nel 1947 gli Stati Uniti decidono di fermare l’avanzata del comunismo. Questa politica si chiama contenimento: non attaccare l’Unione Sovietica, ma impedirle di allargarsi.",
      "L’occasione viene dal Mediterraneo. In Grecia c’è una guerra civile tra il governo monarchico e i comunisti. La Turchia subisce le pressioni sovietiche per il controllo degli stretti. La Gran Bretagna non ha più i mezzi per aiutare questi paesi.",
      "Nel marzo 1947 il presidente Harry Truman parla al Congresso. Dice che gli Stati Uniti devono aiutare i popoli liberi minacciati da minoranze armate o da pressioni esterne. Chiede denaro e armi per Grecia e Turchia. È la dottrina Truman. Gli Stati Uniti non tornano all’isolazionismo, come avevano fatto dopo la Prima guerra mondiale.",
      "Ma le armi non bastano. L’Europa è povera e affamata, e la miseria fa crescere i partiti comunisti, forti soprattutto in Francia e in Italia. Nel giugno 1947 il segretario di Stato George Marshall propone un grande piano di aiuti economici.",
      "Il piano Marshall dura dal 1948 al 1952. Il suo nome ufficiale è ERP, European Recovery Program, cioè programma per la ripresa europea. Gli Stati Uniti mandano cibo, materie prime, macchinari e prestiti per miliardi di dollari. L’Europa occidentale si ricostruisce in fretta. Anche l’economia americana ci guadagna, perché ritrova chi compra le sue merci.",
      "Gli aiuti sono offerti anche ai paesi dell’Est. Stalin però li rifiuta e obbliga i paesi del suo blocco a fare lo stesso: accettarli vorrebbe dire entrare nell’orbita americana. Così il piano Marshall rende ancora più netta la divisione dell’Europa.",
    ],
    title: "La dottrina Truman e il piano Marshall",
    unit,
  }),
  topic({
    after: ["s11.marshall"],
    id: "s11.berlino",
    items: [
      recall(
        "s11.berlino.blocco",
        "In che anno i sovietici bloccano le vie di accesso a Berlino Ovest?",
        "1948"
      ),
      recall(
        "s11.berlino.ponte",
        "Come si chiama il sistema di voli con cui gli occidentali riforniscono Berlino Ovest durante il blocco?",
        "Ponte aereo",
        ["il ponte aereo", "un ponte aereo"]
      ),
      recall(
        "s11.berlino.germanie",
        "In che anno nascono i due Stati tedeschi, la Germania Ovest e la Germania Est?",
        "1949"
      ),
      recall(
        "s11.berlino.bonn",
        "Qual è la capitale della Germania Ovest, nata nel 1949?",
        "Bonn"
      ),
      explain(
        "s11.berlino.crisi",
        "Che cosa fu la crisi di Berlino del 1948-1949 e come si concluse?",
        "Nel 1948 americani, britannici e francesi decidono di unire le loro zone di occupazione in Germania e vi introducono una nuova moneta. Stalin teme una Germania occidentale forte e legata agli Stati Uniti. Nel giugno 1948 blocca strade e ferrovie che portano a Berlino Ovest, per costringere gli occidentali ad andarsene. Gli occidentali rispondono con un ponte aereo: per quasi un anno gli aerei portano cibo, carbone e medicine a oltre due milioni di berlinesi. Nel maggio 1949 Stalin toglie il blocco. La crisi porta alla nascita di due Stati tedeschi.",
        [
          [
            "blocco",
            "Dice che i sovietici bloccano gli accessi via terra a Berlino Ovest",
          ],
          [
            "ponte",
            "Dice che gli occidentali riforniscono la città con un ponte aereo",
          ],
        ],
        [
          [
            "causa",
            "Spiega la causa: l’unione delle zone occidentali e la nuova moneta",
          ],
          ["fine", "Ricorda che Stalin toglie il blocco nel 1949"],
          ["germanie", "Collega la crisi alla nascita delle due Germanie"],
        ]
      ),
    ],
    lesson: [
      "Dopo il 1945 la Germania è divisa in quattro zone di occupazione. Berlino si trova dentro la zona sovietica, ma è divisa anch’essa: tre settori occidentali e uno sovietico. I vincitori non trovano un accordo sul futuro del paese.",
      "Nel 1948 americani, britannici e francesi decidono di unire le loro zone e vi introducono una nuova moneta. Queste zone ricevono anche gli aiuti del piano Marshall. Stalin teme una Germania occidentale forte e alleata degli Stati Uniti.",
      "Nel giugno 1948 i sovietici chiudono strade, ferrovie e canali che portano a Berlino Ovest. È il blocco di Berlino. Stalin vuole costringere gli occidentali a lasciare la città. Gli occidentali non cedono e organizzano un ponte aereo. Per quasi un anno migliaia di voli portano cibo, carbone e medicine a più di due milioni di abitanti.",
      "Nel maggio 1949 Stalin toglie il blocco: ha perso. Nello stesso anno nascono due Stati tedeschi. A ovest la Repubblica federale tedesca, democratica, con capitale Bonn. A est la Repubblica democratica tedesca, comunista, con capitale Berlino Est. Berlino Ovest resta un’isola occidentale in mezzo alla Germania Est.",
    ],
    title: "La crisi di Berlino e le due Germanie",
    unit,
  }),
  topic({
    after: ["s11.berlino"],
    id: "s11.alleanze",
    items: [
      recall(
        "s11.berlino.nato",
        "Come si chiama l’organizzazione militare del blocco occidentale, nata dal Patto Atlantico del 1949?",
        "NATO",
        [
          "la NATO",
          "Alleanza atlantica",
          "l’Alleanza atlantica",
          "North Atlantic Treaty Organization",
          "Organizzazione del Trattato dell’Atlantico del Nord",
        ]
      ),
      recall(
        "s11.berlino.atlantico-anno",
        "In che anno viene firmato il Patto Atlantico?",
        "1949"
      ),
      recall(
        "s11.berlino.varsavia",
        "Come si chiama l’alleanza militare dei paesi comunisti, nata nel 1955?",
        "Patto di Varsavia",
        ["il Patto di Varsavia"]
      ),
      recall(
        "s11.berlino.varsavia-anno",
        "In che anno nasce il Patto di Varsavia?",
        "1955"
      ),
      explain(
        "s11.berlino.alleanze",
        "Quali alleanze militari nascono nei due blocchi e perché?",
        "Nell’aprile 1949 gli Stati Uniti, il Canada e i paesi dell’Europa occidentale, tra cui l’Italia, firmano il Patto Atlantico. È un’alleanza difensiva: un attacco contro uno dei membri vale come un attacco contro tutti. La sua organizzazione militare è la NATO, guidata di fatto dagli Stati Uniti. Nasce per la paura di un’aggressione sovietica, cresciuta dopo il blocco di Berlino. Nel 1955 la Germania Ovest entra nella NATO. L’Unione Sovietica risponde nello stesso anno con il Patto di Varsavia, che unisce sotto il suo comando gli eserciti delle democrazie popolari.",
        [
          [
            "nato",
            "Nomina il Patto Atlantico o la NATO per il blocco occidentale (1949)",
          ],
          [
            "varsavia",
            "Nomina il Patto di Varsavia per il blocco sovietico (1955)",
          ],
        ],
        [
          [
            "difesa",
            "Spiega che un attacco a un membro vale come attacco a tutti",
          ],
          [
            "germania",
            "Collega il Patto di Varsavia all’ingresso della Germania Ovest nella NATO",
          ],
          [
            "italia",
            "Ricorda che l’Italia è tra i fondatori del Patto Atlantico",
          ],
        ]
      ),
    ],
    lesson: [
      "Nel 1948 i sovietici bloccano le vie di accesso a Berlino Ovest: è il blocco di Berlino. In Occidente cresce la paura di un’aggressione sovietica. La crisi spinge l’Occidente a unirsi anche sul piano militare.",
      "Nell’aprile 1949 Stati Uniti, Canada e paesi dell’Europa occidentale firmano il Patto Atlantico. L’Italia è tra i fondatori. È un’alleanza difensiva: chi attacca un membro li attacca tutti. La sua organizzazione militare è la NATO, guidata di fatto dagli Stati Uniti.",
      "Nel 1955 la Germania Ovest entra nella NATO. L’Unione Sovietica risponde nello stesso anno con il Patto di Varsavia, l’alleanza militare dei paesi comunisti dell’Europa orientale. Ora i due blocchi sono completi: due economie, due sistemi politici, due alleanze armate.",
    ],
    title: "La NATO e il Patto di Varsavia",
    unit,
  }),
  topic({
    after: ["s11.blocchi"],
    id: "s11.terrore",
    items: [
      recall(
        "s11.terrore.atomica-urss",
        "In che anno l’Unione Sovietica fa esplodere la sua prima bomba atomica?",
        "1949"
      ),
      recall(
        "s11.terrore.deterrenza",
        "Con quale parola si indica l’effetto di un’arma che scoraggia il nemico dall’attaccare, per paura della risposta?",
        "Deterrenza",
        ["la deterrenza", "deterrente", "dissuasione", "la dissuasione"]
      ),
      recall(
        "s11.terrore.nome",
        "Con quale espressione si indica la pace tra le due superpotenze, fondata sulla paura reciproca delle armi atomiche?",
        "Equilibrio del terrore",
        ["l’equilibrio del terrore", "equilibrio del terrore nucleare"]
      ),
      explain(
        "s11.terrore.equilibrio",
        "Che cosa si intende per «equilibrio del terrore»?",
        "Fino al 1949 solo gli Stati Uniti hanno la bomba atomica. In quell’anno la costruisce anche l’Unione Sovietica, e comincia la corsa agli armamenti nucleari: bombe sempre più potenti, come la bomba all’idrogeno, e missili per lanciarle. Ognuna delle due superpotenze può distruggere l’altra, ma sa che subito dopo sarebbe distrutta a sua volta. Per questo nessuna attacca per prima: è la deterrenza. La pace si regge quindi sulla paura reciproca. È un equilibrio che evita la guerra diretta, ma tiene il mondo sotto la minaccia della distruzione.",
        [
          [
            "entrambe",
            "Dice che entrambe le superpotenze hanno armi nucleari capaci di distruggere l’altra",
          ],
          [
            "paura",
            "Spiega che nessuna attacca perché verrebbe distrutta a sua volta: la pace si regge sulla paura",
          ],
        ],
        [
          ["anno", "Ricorda la prima bomba atomica sovietica del 1949"],
          ["corsa", "Parla di corsa agli armamenti o di bomba all’idrogeno"],
          [
            "termine",
            "Usa il termine deterrenza o distruzione reciproca assicurata",
          ],
        ]
      ),
    ],
    lesson: [
      "Nel 1945 solo gli Stati Uniti hanno la bomba atomica. Nel 1949 la costruisce anche l’Unione Sovietica. Comincia la corsa agli armamenti nucleari.",
      "Pochi anni dopo arriva la bomba all’idrogeno, molto più potente di quella di Hiroshima. Poi arrivano i missili, che possono lanciarla a grande distanza.",
      "Ogni superpotenza può distruggere l’altra. Ma chi attacca per primo sa che sarà distrutto subito dopo. Per questo nessuno attacca: è la deterrenza. La pace si regge sulla paura reciproca. Questa situazione si chiama equilibrio del terrore. Così la guerra diretta non scoppia, ma lo scontro si sposta in crisi e guerre locali.",
    ],
    title: "L’equilibrio del terrore",
    unit,
  }),
  topic({
    after: ["s11.terrore", "s11.onu"],
    id: "s11.crisi",
    items: [
      recall(
        "s11.terrore.parallelo",
        "Lungo quale parallelo è divisa la Corea prima della guerra del 1950?",
        "38° parallelo",
        [
          "38",
          "38°",
          "il 38° parallelo",
          "38 parallelo",
          "il 38 parallelo",
          "trentottesimo parallelo",
          "il trentottesimo parallelo",
          "trentottesimo",
        ]
      ),
      recall(
        "s11.terrore.corea",
        "In che anno comincia la guerra di Corea?",
        "1950"
      ),
      recall(
        "s11.terrore.cuba",
        "In che anno scoppia la crisi dei missili di Cuba?",
        "1962"
      ),
      recall(
        "s11.terrore.kennedy",
        "Quale presidente americano affronta la crisi dei missili di Cuba?",
        "John Kennedy",
        ["Kennedy", "John F. Kennedy", "John Fitzgerald Kennedy", "JFK"]
      ),
      recall(
        "s11.terrore.distensione",
        "Come si chiama il periodo di rapporti meno tesi tra Stati Uniti e Unione Sovietica, negli anni Settanta?",
        "Distensione",
        ["la distensione"]
      ),
      explain(
        "s11.terrore.crisi",
        "Quali sono i momenti principali della guerra fredda tra gli anni Cinquanta e gli anni Settanta?",
        "Il primo è la guerra di Corea (1950-1953): il Nord comunista invade il Sud, intervengono gli Stati Uniti con l’ONU e poi la Cina, e la guerra finisce con il confine di prima. Il momento più pericoloso è la crisi di Cuba del 1962: l’URSS installa missili sull’isola, Kennedy la blocca con le navi e il mondo rischia la guerra atomica, finché Chruščëv ritira i missili. Poi gli Stati Uniti combattono in Vietnam contro i comunisti e nel 1973 si ritirano sconfitti. Negli anni Settanta arriva la distensione, con i primi accordi per limitare le armi nucleari.",
        [
          ["corea", "Nomina la guerra di Corea"],
          [
            "cuba",
            "Nomina la crisi dei missili di Cuba e il rischio di guerra atomica",
          ],
        ],
        [
          ["vietnam", "Nomina la guerra del Vietnam"],
          [
            "distensione",
            "Nomina la distensione o gli accordi sulle armi nucleari",
          ],
          [
            "date",
            "Colloca bene almeno due eventi: Corea 1950-1953, Cuba 1962",
          ],
        ]
      ),
    ],
    lesson: [
      "Le due superpotenze non si combattono mai direttamente, perché una guerra atomica le distruggerebbe entrambe. Lo scontro si sposta allora in crisi e guerre locali, spesso lontane dall’Europa.",
      "La prima è la guerra di Corea. Il paese è diviso lungo il 38° parallelo: Nord comunista, Sud alleato degli Stati Uniti. Nel 1950 il Nord invade il Sud. Intervengono gli Stati Uniti, sotto la bandiera dell’ONU, e poi la Cina comunista a fianco del Nord. Nel 1953 un armistizio lascia il confine dov’era.",
      "Il momento più pericoloso è la crisi di Cuba. Nel 1959 Fidel Castro ha preso il potere sull’isola e si è poi legato all’URSS. Nell’ottobre 1962 gli americani scoprono che i sovietici vi stanno installando missili nucleari, a poca distanza dalle loro coste. Il presidente John Kennedy circonda l’isola con le navi. Per alcuni giorni il mondo teme la guerra atomica. Poi il capo sovietico Nikita Chruščëv ritira i missili, e Kennedy promette di non invadere Cuba.",
      "Dopo Cuba le due superpotenze cercano di parlarsi. Nasce la «linea rossa», un collegamento diretto tra i governi di Washington e di Mosca. Ma gli scontri locali continuano. In Vietnam gli Stati Uniti combattono dal 1965 contro il Nord comunista e i guerriglieri del Sud. Non riescono a vincere e si ritirano nel 1973.",
      "Negli anni Settanta si apre la distensione, cioè un periodo di rapporti meno tesi. Nel 1972 Stati Uniti e URSS firmano il primo accordo per limitare le armi nucleari, detto SALT. Nel 1975, con gli accordi di Helsinki, i due blocchi riconoscono i confini europei e si impegnano a rispettare i diritti umani. Alla fine del decennio la tensione torna a salire.",
    ],
    title: "Le crisi della guerra fredda: Corea, Cuba, Vietnam",
    unit,
  }),
  topic({
    after: ["s11.berlino"],
    id: "s11.muro",
    items: [
      recall(
        "s11.muro.anno",
        "In che anno viene costruito il muro di Berlino?",
        "1961"
      ),
      recall(
        "s11.muro.mese",
        "In quale mese del 1961 comincia la costruzione del muro di Berlino?",
        "Agosto",
        ["ad agosto", "in agosto", "agosto 1961"]
      ),
      recall(
        "s11.muro.stato",
        "Quale Stato costruisce il muro di Berlino?",
        "Germania Est",
        [
          "la Germania Est",
          "Repubblica democratica tedesca",
          "la Repubblica democratica tedesca",
          "RDT",
          "la RDT",
          "DDR",
          "la DDR",
          "Germania orientale",
          "la Germania orientale",
        ]
      ),
      recall(
        "s11.muro.kennedy",
        "Quale presidente americano dice nel 1963 a Berlino Ovest «Ich bin ein Berliner»?",
        "John Kennedy",
        ["Kennedy", "John F. Kennedy", "John Fitzgerald Kennedy", "JFK"]
      ),
      recall(
        "s11.muro.durata",
        "Per quanti anni il muro divide Berlino?",
        "28",
        ["ventotto", "28 anni", "ventotto anni"]
      ),
      explain(
        "s11.muro.perche",
        "Perché nel 1961 viene costruito il muro di Berlino?",
        "Berlino era l’unico punto in cui si poteva ancora passare con facilità dall’Est all’Ovest. Dal 1949 al 1961 più di due milioni di tedeschi orientali erano fuggiti attraverso Berlino Ovest, attratti dalla libertà e dal benessere dell’Occidente. Erano spesso giovani, tecnici e laureati: per la Germania Est era una perdita economica grave e una brutta figura politica. Nella notte tra il 12 e il 13 agosto 1961 il governo della Germania Est, d’accordo con i sovietici, chiude il confine attorno a Berlino Ovest. Prima usa il filo spinato, poi costruisce un muro di cemento sorvegliato da guardie armate.",
        [
          [
            "fuga",
            "Dice che il muro serve a fermare la fuga dei tedeschi dell’Est verso l’Ovest",
          ],
          [
            "chi",
            "Dice che lo costruisce la Germania Est, d’accordo con l’URSS",
          ],
        ],
        [
          ["data", "Colloca la costruzione nell’agosto 1961"],
          ["numeri", "Ricorda che erano fuggiti milioni di persone"],
          ["danno", "Spiega il danno economico o politico per la Germania Est"],
        ]
      ),
      explain(
        "s11.muro.simbolo",
        "Perché il muro di Berlino è considerato il simbolo della guerra fredda?",
        "Il muro rende visibile la cortina di ferro: una barriera di cemento taglia in due una città, separando famiglie, amici e posti di lavoro. Mostra la divisione della Germania, dell’Europa e del mondo in due blocchi nemici. Mostra anche la debolezza del blocco comunista, che deve chiudere dentro i propri cittadini per non perderli. Chi tenta di passare rischia la vita: più di cento persone vengono uccise. Nel 1963 il presidente americano Kennedy, a Berlino Ovest, dice «Ich bin ein Berliner» per mostrare che l’Occidente non abbandona la città.",
        [
          [
            "divisione",
            "Dice che il muro rende visibile la divisione dell’Europa e del mondo in due blocchi",
          ],
          [
            "chiusi",
            "Dice che il regime comunista deve impedire con la forza ai cittadini di andarsene",
          ],
        ],
        [
          [
            "famiglie",
            "Ricorda le famiglie separate o i morti nei tentativi di fuga",
          ],
          ["kennedy", "Cita Kennedy e il discorso del 1963"],
          ["cortina", "Collega il muro alla cortina di ferro"],
        ]
      ),
    ],
    lesson: [
      "Negli anni Cinquanta il confine tra le due Germanie è chiuso e sorvegliato. A Berlino invece si passa ancora da un settore all’altro, anche solo con la metropolitana. Berlino Ovest è una porta aperta verso l’Occidente.",
      "Molti tedeschi dell’Est la usano per andarsene. Cercano la libertà e una vita migliore. Tra il 1949 e il 1961 fuggono più di due milioni di persone. Spesso sono giovani, operai specializzati, medici, ingegneri. La Germania Est perde le sue forze migliori e fa una pessima figura davanti al mondo.",
      "Nella notte tra il 12 e il 13 agosto 1961 il governo della Germania Est, d’accordo con i sovietici, chiude il confine attorno a Berlino Ovest. Prima stende il filo spinato. Poi alza un muro di cemento, con torri di guardia e soldati che hanno l’ordine di sparare.",
      "Da un giorno all’altro famiglie e amici restano separati. Chi lavorava dall’altra parte perde il lavoro. Molti tentano la fuga: scavalcano, scavano gallerie, si nascondono nelle auto. Più di cento persone vengono uccise.",
      "Gli Stati Uniti protestano, ma non usano la forza: nessuno vuole una guerra per Berlino. Nel giugno 1963 il presidente americano John Kennedy visita Berlino Ovest. Davanti alla folla dice in tedesco «Ich bin ein Berliner», «Io sono un berlinese». Vuol dire che l’Occidente difenderà la città.",
      "Il muro resta in piedi 28 anni. Diventa il simbolo della guerra fredda. Mostra a tutti la divisione dell’Europa. Mostra anche che il blocco comunista può trattenere i suoi cittadini solo con la forza.",
    ],
    title: "Il muro di Berlino",
    unit,
  }),
  topic({
    after: ["s11.muro", "s11.crisi", "s11.alleanze"],
    id: "s11.caduta",
    items: [
      recall("s11.caduta.anno", "In che anno cade il muro di Berlino?", "1989"),
      recall(
        "s11.caduta.giorno",
        "In quale giorno del 1989 viene aperto il muro di Berlino?",
        "9 novembre",
        [
          "9 novembre 1989",
          "il 9 novembre",
          "il 9 novembre 1989",
          "nove novembre",
          "9/11/1989",
          "9/11",
        ]
      ),
      recall(
        "s11.caduta.gorbaciov",
        "Quale capo sovietico, al potere dal 1985, avvia le riforme che portano alla fine della guerra fredda?",
        "Michail Gorbačëv",
        [
          "Gorbačëv",
          "Gorbaciov",
          "Michail Gorbaciov",
          "Mikhail Gorbaciov",
          "Gorbachev",
          "Mikhail Gorbachev",
          "Michail Gorbachev",
          "Gorbacev",
          "Michail Gorbacev",
          "Mikhail Gorbacev",
          "Gorbachov",
          "Gorbaciof",
        ]
      ),
      recall(
        "s11.caduta.perestrojka",
        "Con quale parola russa, che significa «ristrutturazione», si indicano le riforme economiche e politiche di Gorbačëv?",
        "Perestrojka",
        ["la perestrojka", "perestroika", "la perestroika"]
      ),
      recall(
        "s11.caduta.glasnost",
        "Con quale parola russa, che significa «trasparenza», si indica la maggiore libertà di parola e di informazione voluta da Gorbačëv?",
        "Glasnost",
        ["la glasnost", "glasnost’", "glasnost'"]
      ),
      recall(
        "s11.caduta.riunificazione",
        "In che anno la Germania torna a essere un solo Stato?",
        "1990"
      ),
      recall(
        "s11.caduta.urss",
        "In che anno si scioglie l’Unione Sovietica?",
        "1991"
      ),
      explain(
        "s11.caduta.perche",
        "Perché nel 1989 cade il muro di Berlino?",
        "La causa di fondo è la crisi del blocco comunista: l’economia è ferma, i negozi sono vuoti e la gente vede che a Ovest si vive meglio e con più libertà. Dal 1985 in URSS governa Gorbačëv, che avvia le riforme della glasnost e della perestrojka. Fa anche capire che l’Armata Rossa non interverrà più per salvare i regimi dell’Est. Nel 1989 l’opposizione prende coraggio: in Polonia Solidarność vince le elezioni, l’Ungheria apre il confine con l’Austria e migliaia di tedeschi dell’Est fuggono da lì. In Germania Est crescono le manifestazioni. Il 9 novembre il governo annuncia l’apertura dei confini, e la folla attraversa il muro.",
        [
          [
            "gorbaciov",
            "Collega la caduta alle riforme di Gorbačëv o alla sua scelta di non usare la forza",
          ],
          [
            "crisi",
            "Parla della crisi economica o della mancanza di libertà nei paesi comunisti",
          ],
        ],
        [
          [
            "proteste",
            "Ricorda le manifestazioni o le fughe dei tedeschi dell’Est",
          ],
          [
            "polonia",
            "Ricorda la Polonia di Solidarność o l’apertura del confine ungherese",
          ],
          ["data", "Indica il 9 novembre 1989"],
        ]
      ),
      explain(
        "s11.caduta.conseguenze",
        "Quali conseguenze ha la caduta del muro di Berlino?",
        "In pochi mesi cadono tutti i regimi comunisti dell’Europa orientale, quasi ovunque senza violenza. Il 3 ottobre 1990 la Germania si riunifica: la Germania Est entra nella Repubblica federale. Nel 1991 si scioglie il Patto di Varsavia. Nel dicembre dello stesso anno si scioglie anche l’Unione Sovietica, e al suo posto nascono quindici Stati indipendenti. Finisce così la guerra fredda e con essa il mondo diviso in due blocchi. Gli Stati Uniti restano l’unica superpotenza.",
        [
          [
            "regimi",
            "Dice che cadono i regimi comunisti dell’Europa orientale",
          ],
          [
            "fine",
            "Dice che finisce la guerra fredda o la divisione in due blocchi",
          ],
        ],
        [
          ["germania", "Ricorda la riunificazione tedesca del 1990"],
          ["urss", "Ricorda lo scioglimento dell’URSS nel 1991"],
          ["usa", "Dice che gli Stati Uniti restano l’unica superpotenza"],
        ]
      ),
      explain(
        "s11.caduta.bilancio",
        "Ripercorri la guerra fredda dal 1945 al 1989: come nasce, come si svolge e come finisce?",
        "Nasce dalla rottura tra i vincitori della Seconda guerra mondiale. Stati Uniti e Unione Sovietica, le due superpotenze, hanno sistemi opposti e si dividono l’Europa: a est le democrazie popolari, a ovest le democrazie alleate degli americani. Tra il 1947 e il 1949 la divisione si fissa con la dottrina Truman, il piano Marshall, il blocco di Berlino, le due Germanie e la NATO, a cui nel 1955 risponde il Patto di Varsavia. Le due superpotenze non si combattono mai direttamente, perché le armi atomiche creano l’equilibrio del terrore. Si affrontano in crisi e guerre locali, come Corea, Cuba e Vietnam; il muro di Berlino, dal 1961, è il simbolo della divisione. Finisce quando il blocco comunista entra in crisi: le riforme di Gorbačëv aprono la strada alla caduta del muro nel 1989 e allo scioglimento dell’URSS nel 1991.",
        [
          [
            "origine",
            "Spiega l’origine: due superpotenze con sistemi opposti che si dividono l’Europa in due blocchi",
          ],
          [
            "fine",
            "Spiega la fine: crisi del blocco comunista, Gorbačëv e caduta del muro nel 1989",
          ],
        ],
        [
          [
            "tappe",
            "Nomina almeno due tappe tra dottrina Truman, piano Marshall, blocco di Berlino, NATO e Patto di Varsavia",
          ],
          [
            "terrore",
            "Spiega che l’equilibrio del terrore impedisce la guerra diretta",
          ],
          ["crisi", "Nomina almeno una crisi: Corea, Cuba o Vietnam"],
          ["muro", "Ricorda il muro di Berlino come simbolo della divisione"],
        ]
      ),
    ],
    lesson: [
      "Negli anni Ottanta il blocco comunista è in crisi. L’economia diretta dallo Stato non funziona: i negozi sono spesso vuoti e la tecnologia è arretrata. La corsa agli armamenti con gli Stati Uniti costa troppo. La gente sa che a Ovest si vive meglio e con più libertà.",
      "Nel 1985 diventa capo dell’Unione Sovietica Michail Gorbačëv. Vuole salvare il sistema riformandolo. Lancia due parole d’ordine. Glasnost significa «trasparenza»: più libertà di parola e di informazione. Perestrojka significa «ristrutturazione»: riforme dell’economia e della politica.",
      "Gorbačëv cambia anche la politica estera. Firma con gli Stati Uniti accordi per ridurre le armi nucleari. Fa capire che l’esercito sovietico non interverrà più nei paesi dell’Est, come aveva fatto in Ungheria nel 1956 e in Cecoslovacchia nel 1968.",
      "Nel 1989 l’opposizione prende coraggio. In Polonia il sindacato libero Solidarność vince le elezioni e nasce un governo non comunista. L’Ungheria apre il confine con l’Austria: migliaia di tedeschi dell’Est passano da lì per raggiungere l’Ovest. In Germania Est grandi folle manifestano nelle piazze.",
      "La sera del 9 novembre 1989 il governo della Germania Est annuncia che i confini sono aperti. Migliaia di berlinesi corrono ai varchi e le guardie li lasciano passare. La gente sale sul muro e comincia ad abbatterlo. Dopo 28 anni Berlino non è più divisa.",
      "In pochi mesi cadono tutti i regimi comunisti dell’Europa orientale, quasi ovunque senza violenza. Il 3 ottobre 1990 la Germania torna unita. Nel 1991 si sciolgono il Patto di Varsavia e, a dicembre, la stessa Unione Sovietica. Al suo posto nascono quindici Stati indipendenti. La guerra fredda è finita e gli Stati Uniti restano l’unica superpotenza.",
    ],
    title: "1989: la caduta del muro di Berlino",
    unit,
  }),
];
