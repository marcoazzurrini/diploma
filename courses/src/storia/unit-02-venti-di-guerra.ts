import { explain, recall, topic } from "./build.ts";

const unit = "Venti di guerra";

/**
 * Unit 2 of the programme: Mussolini as a revolutionary socialist, tsarist
 * Russia and the 1905 revolution, the Germany of Wilhelm II, the Dreyfus
 * affair, the Habsburg empire, the Balkans, Italian irredentism and the
 * political causes of the First World War, up to the eve of Sarajevo.
 */
export const ventiDiGuerra = [
  topic({
    id: "s02.mussolini",
    items: [
      recall(
        "s02.mussolini.congresso",
        "In quale città si tiene il congresso socialista del 1912 in cui vincono i rivoluzionari?",
        "Reggio Emilia",
        ["a Reggio Emilia", "Reggio nell’Emilia"]
      ),
      recall(
        "s02.mussolini.giornale",
        "Di quale giornale del Partito socialista Mussolini diventa direttore nel 1912?",
        "Avanti!",
        ["Avanti", "l’Avanti!", "l’Avanti", "«Avanti!»"]
      ),
      recall(
        "s02.mussolini.predappio",
        "In quale paese della Romagna nasce Mussolini nel 1883?",
        "Predappio",
        ["a Predappio", "Dovia di Predappio", "Dovia"]
      ),
      recall(
        "s02.mussolini.forli",
        "Di quale città romagnola Mussolini guida la federazione socialista dal 1910?",
        "Forlì",
        ["a Forlì"]
      ),
      recall(
        "s02.mussolini.bissolati",
        "Quale capo dei riformisti di destra è espulso dal Partito socialista nel 1912, insieme a Ivanoe Bonomi?",
        "Leonida Bissolati",
        ["Bissolati"]
      ),
      recall(
        "s02.mussolini.milano",
        "In quale città ha sede l’«Avanti!» quando lo dirige Mussolini?",
        "Milano",
        ["a Milano"]
      ),
      recall(
        "s02.mussolini.anno",
        "In che anno Mussolini diventa direttore dell’«Avanti!»?",
        "1912"
      ),
      explain(
        "s02.mussolini.chi",
        "Chi era Mussolini quando nel 1912 diventò direttore dell’«Avanti!»?",
        "Era un socialista rivoluzionario romagnolo di ventinove anni. Disprezzava il Parlamento e le riforme graduali e voleva una rivoluzione violenta, guidata da una minoranza decisa. Era repubblicano, anticlericale e contrario alla guerra di Libia, per la quale era finito in carcere. Al congresso di Reggio Emilia del 1912 guidò l’attacco ai riformisti e fece espellere Bissolati e Bonomi. Pochi mesi dopo il partito gli affidò il suo giornale.",
        [
          [
            "rivoluzionario",
            "Dice che Mussolini era allora un socialista rivoluzionario, contrario ai riformisti",
          ],
          [
            "congresso",
            "Collega la sua ascesa al congresso di Reggio Emilia del 1912",
          ],
        ],
        [
          ["libia", "Ricorda la sua opposizione alla guerra di Libia"],
          ["espulsi", "Ricorda l’espulsione di Bissolati e Bonomi"],
          [
            "idee",
            "Nomina almeno un’altra sua idea: rifiuto del Parlamento, repubblica o anticlericalismo",
          ],
        ]
      ),
      explain(
        "s02.mussolini.importanza",
        "Perché la direzione dell’«Avanti!» è importante nella storia di Mussolini e del Partito socialista?",
        "L’«Avanti!» era il giornale nazionale del partito: chi lo dirigeva parlava ogni giorno a tutti i socialisti italiani. Con uno stile aggressivo e diretto Mussolini fece crescere molto i lettori e divenne un capo conosciuto in tutto il paese. La sua nomina mostra che nel partito comandavano ormai i rivoluzionari e non più i riformisti di Turati. Così finiva anche la possibilità di un’intesa tra socialisti e governo liberale.",
        [
          [
            "notorieta",
            "Dice che il giornale fa di Mussolini un capo di livello nazionale",
          ],
          [
            "svolta",
            "Dice che la nomina segna la vittoria dei rivoluzionari sui riformisti nel partito",
          ],
        ],
        [
          ["lettori", "Ricorda che con lui i lettori del giornale aumentano"],
          [
            "governo",
            "Dice che diventa impossibile la collaborazione tra socialisti e governo liberale",
          ],
        ]
      ),
    ],
    lesson: [
      "Nel 1912 il Partito socialista cambia guida. Fino ad allora lo dirigevano i riformisti di Filippo Turati, che volevano riforme graduali votate in Parlamento. Ora vincono i rivoluzionari, che rifiutano ogni accordo con il governo. Il loro uomo nuovo è Benito Mussolini. Per capire chi è, bisogna partire dalla sua giovinezza.",
      "Mussolini nasce nel 1883 a Predappio, in Romagna. Il padre è un fabbro socialista, la madre una maestra. Anche lui prende il diploma di maestro. Dal 1902 al 1904 vive in Svizzera, dove fa lavori umili e frequenta gli ambienti socialisti.",
      "Dal 1910 guida la federazione socialista di Forlì, cioè il partito di quella provincia, e ne dirige il giornale. È un socialista rivoluzionario: disprezza il Parlamento e le riforme graduali. Vuole una rivoluzione violenta, fatta da una minoranza decisa. È repubblicano e anticlericale, cioè ostile al peso della Chiesa nella vita pubblica.",
      "Nel 1911 si oppone alla guerra di Libia. Organizza a Forlì proteste e scioperi contro la partenza dei soldati. Viene arrestato e passa alcuni mesi in carcere. Questo lo rende noto tra i socialisti di tutta Italia.",
      "Nel luglio 1912 il Partito socialista tiene il congresso a Reggio Emilia. Mussolini attacca i riformisti di destra, che avevano approvato la guerra di Libia e volevano collaborare con il governo. Su sua proposta il congresso espelle i loro capi, Leonida Bissolati e Ivanoe Bonomi. La guida del partito passa ai rivoluzionari, mentre Turati resta nel partito in minoranza.",
      "Nel dicembre 1912 Mussolini diventa direttore dell’«Avanti!», il giornale nazionale del partito, che ha sede a Milano. Chi lo dirige parla ogni giorno a tutti i socialisti italiani. Mussolini scrive con uno stile diretto e aggressivo, e i lettori crescono molto. A ventinove anni è uno dei capi più conosciuti del paese. Con i rivoluzionari alla guida, un’intesa tra socialisti e governo liberale non è più possibile.",
    ],
    title: "Mussolini socialista e direttore dell’«Avanti!»",
    unit,
  }),
  topic({
    id: "s02.russia",
    items: [
      recall(
        "s02.russia.zar",
        "Chi è lo zar di Russia dal 1894 al 1917?",
        "Nicola II",
        [
          "Nicola secondo",
          "Nicola 2",
          "lo zar Nicola II",
          "zar Nicola II",
          "Nicola II Romanov",
          "Nicola II di Russia",
        ]
      ),
      recall(
        "s02.russia.autocrazia",
        "Come si chiama il sistema di governo in cui lo zar ha tutto il potere, senza Costituzione e senza Parlamento?",
        "Autocrazia",
        ["l’autocrazia", "autocrazia zarista", "l’autocrazia zarista"]
      ),
      recall(
        "s02.russia.servitu",
        "In che anno era stata abolita in Russia la servitù della gleba?",
        "1861"
      ),
      recall(
        "s02.russia.transiberiana",
        "Come si chiama la lunghissima ferrovia, iniziata nel 1891, che collega Mosca a Vladivostok?",
        "Transiberiana",
        [
          "la Transiberiana",
          "ferrovia Transiberiana",
          "la ferrovia Transiberiana",
        ]
      ),
      recall(
        "s02.russia.pogrom",
        "Con quale parola russa si indicano le aggressioni violente contro le comunità ebraiche?",
        "Pogrom",
        ["i pogrom", "il pogrom"]
      ),
      explain(
        "s02.russia.arretratezza",
        "Perché all’inizio del Novecento l’Impero russo è considerato un paese arretrato?",
        "È arretrato nella politica, perché lo zar governa come autocrate: non ci sono Costituzione, Parlamento né libertà politiche. È arretrato nell’economia, perché la grande maggioranza dei russi è fatta di contadini poveri. La servitù della gleba è stata abolita nel 1861, ma la terra resta ai nobili e la produzione agricola è scarsa. L’industria cresce in fretta ma solo in poche zone, come Mosca e San Pietroburgo, e spesso con capitali stranieri. Gli operai sono pochi rispetto alla popolazione e vivono in condizioni molto dure.",
        [
          [
            "autocrazia",
            "Dice che lo zar ha un potere assoluto, senza Parlamento o libertà politiche",
          ],
          [
            "contadini",
            "Dice che la maggioranza della popolazione è formata da contadini poveri, senza terra sufficiente",
          ],
        ],
        [
          [
            "industria",
            "Dice che l’industria esiste ma è concentrata in poche città o regioni",
          ],
          [
            "servitu",
            "Ricorda l’abolizione della servitù della gleba nel 1861",
          ],
          ["nobili", "Dice che la terra resta in gran parte ai nobili"],
        ]
      ),
      explain(
        "s02.russia.opposizione",
        "Quali forze si oppongono allo zar all’inizio del Novecento?",
        "Si oppongono allo zar forze molto diverse. I liberali chiedono una Costituzione e un Parlamento come nei paesi dell’Europa occidentale: nel 1905 formano il partito dei cadetti. I socialisti rivoluzionari parlano ai contadini e vogliono dare loro la terra. I socialdemocratici seguono le idee di Marx e contano sugli operai delle fabbriche. I partiti di sinistra sono vietati e lavorano di nascosto. Si oppongono anche i popoli non russi dell’impero, colpiti dalla russificazione.",
        [
          [
            "liberali",
            "Nomina i liberali, o cadetti, che chiedono Costituzione e Parlamento",
          ],
          [
            "socialisti",
            "Nomina almeno uno dei due partiti di sinistra: socialisti rivoluzionari o socialdemocratici",
          ],
        ],
        [
          ["base", "Distingue chi si rivolge ai contadini e chi agli operai"],
          [
            "clandestini",
            "Dice che i partiti di sinistra agiscono in clandestinità",
          ],
          ["popoli", "Ricorda i popoli non russi colpiti dalla russificazione"],
        ]
      ),
    ],
    lesson: [
      "All’inizio del Novecento l’Impero russo è il più grande Stato del mondo, ma è anche il più arretrato tra le grandi potenze. Lo governa lo zar Nicola II, salito al trono nel 1894. Lo zar ha tutto il potere, senza Costituzione e senza Parlamento: questo sistema si chiama autocrazia. Lo sostengono la nobiltà e la Chiesa ortodossa.",
      "La grande maggioranza dei russi è fatta di contadini. La servitù della gleba, che legava i contadini alla terra del padrone, è stata abolita nel 1861. Ma le terre migliori restano ai nobili. I contadini sono poveri e i raccolti non bastano per una popolazione che cresce.",
      "L’industria nasce tardi e cresce in fretta, spesso con capitali stranieri. È concentrata in poche zone: Mosca, San Pietroburgo, gli Urali, il Caucaso. Dal 1891 si costruisce la Transiberiana, la ferrovia che collega Mosca a Vladivostok, sul Pacifico. Nelle città si forma una classe operaia poco numerosa, che vive in condizioni molto dure.",
      "Lo zar impone ai tanti popoli dell’impero la lingua e le leggi russe: è la russificazione. Gli ebrei sono obbligati a vivere in una zona ai confini occidentali. Subiscono spesso i pogrom, aggressioni violente contro le loro comunità. Così anche i popoli non russi diventano ostili allo zar.",
      "Non ci sono libertà politiche, e l’opposizione cresce. I liberali chiedono una Costituzione e un Parlamento: nel 1905 fondano il partito dei cadetti. I socialisti rivoluzionari parlano ai contadini e vogliono dare loro la terra. I socialdemocratici, che seguono Marx, parlano agli operai. I partiti di sinistra sono vietati e agiscono in clandestinità.",
    ],
    title: "L’arretratezza dell’Impero russo",
    unit,
  }),
  topic({
    after: ["s02.russia"],
    id: "s02.rivoluzione-1905",
    items: [
      recall(
        "s02.rivoluzione-1905.giappone",
        "Contro quale paese asiatico la Russia perde la guerra del 1904-1905?",
        "Giappone",
        [
          "il Giappone",
          "contro il Giappone",
          "Impero giapponese",
          "l’Impero giapponese",
        ]
      ),
      recall(
        "s02.rivoluzione-1905.port-arthur",
        "Quale base russa in Estremo Oriente è attaccata di sorpresa dal Giappone nel febbraio 1904?",
        "Port Arthur",
        [
          "a Port Arthur",
          "Porto Arthur",
          "Port Artur",
          "la base di Port Arthur",
        ]
      ),
      recall(
        "s02.rivoluzione-1905.tsushima",
        "In quale battaglia navale del maggio 1905 i giapponesi distruggono la flotta russa?",
        "Tsushima",
        [
          "battaglia di Tsushima",
          "la battaglia di Tsushima",
          "battaglia navale di Tsushima",
          "a Tsushima",
          "stretto di Tsushima",
          "Tsuscima",
          "Tsusima",
        ]
      ),
      explain(
        "s02.rivoluzione-1905.sconfitta",
        "Perché la sconfitta contro il Giappone è così grave per la Russia?",
        "La Russia e il Giappone si scontrano nel 1904-1905 per il controllo della Manciuria e della Corea. I russi perdono sulla terra e sul mare: a Tsushima la loro flotta viene distrutta. È la prima volta in età contemporanea che una grande potenza europea è battuta da un paese asiatico. La sconfitta ferma l’espansione russa in Asia e mostra a tutti la debolezza dell’esercito e dello Stato. In patria toglie prestigio allo zar e fa crescere il malcontento che porta alla rivoluzione del 1905.",
        [
          [
            "umiliazione",
            "Dice che una potenza europea è sconfitta per la prima volta da un paese asiatico",
          ],
          [
            "interno",
            "Dice che la sconfitta indebolisce lo zar e alimenta la protesta interna",
          ],
        ],
        [
          [
            "manciuria",
            "Ricorda che la posta in gioco era la Manciuria o la Corea",
          ],
          ["tsushima", "Nomina la battaglia di Tsushima"],
          ["asia", "Dice che si ferma l’espansione russa in Estremo Oriente"],
        ]
      ),
    ],
    lesson: [
      "Alla fine dell’Ottocento la Russia si espande in Estremo Oriente. Qui si scontra con il Giappone, che vuole le stesse terre: la Manciuria, regione del nord-est della Cina, e la Corea. Nel febbraio 1904 il Giappone attacca di sorpresa la flotta russa nella base di Port Arthur. Inizia la guerra russo-giapponese.",
      "La Russia perde sulla terra e sul mare. Nel gennaio 1905 Port Arthur si arrende. Nel maggio 1905 la flotta russa è distrutta nella battaglia navale di Tsushima. Con la pace, firmata nello stesso anno, la Russia lascia al Giappone la Corea e il sud della Manciuria. La sua espansione in Estremo Oriente si ferma.",
      "È la prima volta in età contemporanea che una grande potenza europea è battuta da un paese asiatico. La sconfitta mostra la debolezza dell’esercito e dello Stato, e toglie prestigio allo zar. Intanto la guerra peggiora la vita del popolo. Cresce così il malcontento che porta alla rivoluzione del 1905.",
    ],
    title: "La guerra russo-giapponese e le sconfitte militari",
    unit,
  }),
  topic({
    after: ["s02.rivoluzione-1905"],
    id: "s02.rivoluzione-e-duma",
    items: [
      recall(
        "s02.rivoluzione-1905.domenica",
        "Con quale nome è ricordata la strage di manifestanti a San Pietroburgo del 22 gennaio 1905?",
        "Domenica di sangue",
        [
          "la domenica di sangue",
          "domenica rossa",
          "la domenica rossa",
          "domenica sanguinosa",
          "la domenica sanguinosa",
        ]
      ),
      recall(
        "s02.rivoluzione-1905.soviet",
        "Come si chiamano i consigli eletti dagli operai che nascono in Russia nel 1905?",
        "Soviet",
        ["i soviet", "il soviet"]
      ),
      recall(
        "s02.rivoluzione-1905.manifesto",
        "Con quale documento del 1905 lo zar promette le libertà civili e un Parlamento?",
        "Manifesto di ottobre",
        [
          "il Manifesto di ottobre",
          "Manifesto d’ottobre",
          "il Manifesto d’ottobre",
          "Manifesto dell’ottobre",
          "il Manifesto dell’ottobre",
        ]
      ),
      recall(
        "s02.rivoluzione-1905.duma",
        "Come si chiama il Parlamento russo concesso dallo zar nel 1905?",
        "Duma",
        ["la Duma", "Duma di Stato", "la Duma di Stato"]
      ),
      recall(
        "s02.rivoluzione-1905.stolypin",
        "Quale primo ministro russo, in carica dal 1906 al 1911, è ricordato per la riforma agraria?",
        "Stolypin",
        [
          "Pëtr Stolypin",
          "Piotr Stolypin",
          "Pyotr Stolypin",
          "Pietro Stolypin",
          "Stolipin",
        ]
      ),
      explain(
        "s02.rivoluzione-1905.fatti",
        "Racconta la rivoluzione russa del 1905: come inizia e che cosa ottiene?",
        "Inizia il 22 gennaio 1905 a San Pietroburgo. Una folla pacifica va verso il palazzo dello zar per chiedere riforme, e i soldati sparano: è la domenica di sangue. Seguono mesi di scioperi, rivolte contadine e ammutinamenti, e nascono i soviet, consigli eletti dagli operai. In ottobre uno sciopero generale blocca il paese. Lo zar firma allora il Manifesto di ottobre: promette le libertà civili e una Duma, cioè un Parlamento. Poi però reprime i soviet e riduce i poteri della Duma, così l’autocrazia resta in piedi.",
        [
          [
            "domenica",
            "Dice che la rivoluzione inizia con la strage della domenica di sangue",
          ],
          [
            "concessioni",
            "Dice che lo zar concede il Manifesto di ottobre o la Duma",
          ],
        ],
        [
          ["soviet", "Nomina la nascita dei soviet"],
          ["sciopero", "Ricorda lo sciopero generale di ottobre"],
          [
            "limiti",
            "Dice che lo zar poi limita le concessioni e conserva il suo potere",
          ],
        ]
      ),
    ],
    lesson: [
      "Nel 1904-1905 la Russia perde la guerra contro il Giappone: lo zar Nicola II perde prestigio e la vita del popolo peggiora. La protesta scoppia quando si combatte ancora. Il 22 gennaio 1905, a San Pietroburgo, una folla pacifica va verso il palazzo dello zar per chiedere riforme. I soldati sparano e fanno una strage: è la «domenica di sangue», che rompe la fiducia del popolo nello zar.",
      "Inizia così la rivoluzione del 1905. Gli operai scioperano e i contadini si rivoltano. Alcuni reparti militari si ammutinano, cioè si ribellano ai comandanti, come i marinai della corazzata Potëmkin. Nascono i soviet, parola russa che significa «consigli»: sono assemblee elette dagli operai. In ottobre uno sciopero generale blocca il paese.",
      "Lo zar è costretto a cedere. Con il Manifesto di ottobre promette le libertà civili e una Duma, cioè un Parlamento che approva le leggi. Appena può, però, torna indietro: fa arrestare i capi del soviet di San Pietroburgo e riduce i poteri della Duma. Nel 1907 cambia la legge elettorale per avere una Duma obbediente. L’autocrazia resta in piedi.",
      "Dal 1906 al 1911 governa il primo ministro Pëtr Stolypin, che reprime con durezza i rivoluzionari. Fa anche una riforma agraria: i contadini possono lasciare la comunità di villaggio e comprare la terra. Nasce un gruppo di contadini agiati, i kulaki, ma la massa resta povera. I problemi della Russia non sono risolti.",
    ],
    title: "La rivoluzione del 1905 e la Duma",
    unit,
  }),
  topic({
    id: "s02.guglielmo",
    items: [
      recall(
        "s02.guglielmo.trono",
        "In che anno Guglielmo II diventa imperatore di Germania?",
        "1888"
      ),
      recall(
        "s02.guglielmo.bismarck",
        "Quale cancelliere tedesco è costretto a dimettersi nel 1890 per i contrasti con Guglielmo II?",
        "Otto von Bismarck",
        [
          "Bismarck",
          "von Bismarck",
          "cancelliere Bismarck",
          "il cancelliere Bismarck",
        ]
      ),
      recall(
        "s02.guglielmo.weltpolitik",
        "Con quale parola tedesca, che significa «politica mondiale», si indica la politica estera di Guglielmo II?",
        "Weltpolitik",
        ["la Weltpolitik"]
      ),
      recall(
        "s02.guglielmo.kaiser",
        "Con quale titolo tedesco, che significa «imperatore», è chiamato Guglielmo II?",
        "Kaiser",
        ["il Kaiser"]
      ),
      recall(
        "s02.guglielmo.rivale",
        "Quale potenza si sente minacciata più di tutte dalla nuova flotta da guerra tedesca?",
        "Gran Bretagna",
        [
          "la Gran Bretagna",
          "Inghilterra",
          "l’Inghilterra",
          "Regno Unito",
          "il Regno Unito",
          "Impero britannico",
          "l’Impero britannico",
        ]
      ),
      explain(
        "s02.guglielmo.politica",
        "Che cos’è la Weltpolitik di Guglielmo II e in che cosa è diversa dalla politica di Bismarck?",
        "Bismarck voleva conservare l’equilibrio tra le potenze europee e tenere la Francia isolata con una rete di alleanze. Guglielmo II lo costringe a dimettersi nel 1890 e sceglie la Weltpolitik, cioè la «politica mondiale». Vuole fare della Germania una potenza di primo piano nel mondo, con colonie e con una grande flotta da guerra. È una politica aggressiva, sostenuta dalla grande industria, dal nazionalismo e dal militarismo. Così la Germania entra in contrasto con la Gran Bretagna, la Francia e la Russia.",
        [
          [
            "mondiale",
            "Dice che la Weltpolitik vuole fare della Germania una potenza mondiale, con colonie o flotta",
          ],
          [
            "equilibrio",
            "Dice che Bismarck invece puntava all’equilibrio tra le potenze europee",
          ],
        ],
        [
          ["dimissioni", "Ricorda le dimissioni di Bismarck nel 1890"],
          ["flotta", "Nomina la costruzione della flotta da guerra"],
          [
            "contrasti",
            "Dice che questa politica mette la Germania contro Gran Bretagna, Francia o Russia",
          ],
        ]
      ),
      explain(
        "s02.guglielmo.conseguenze",
        "Quali conseguenze ha la politica di potenza di Guglielmo II sui rapporti tra gli Stati europei?",
        "La politica di Guglielmo II spaventa le altre potenze e le spinge a unirsi. La flotta tedesca minaccia il dominio britannico sui mari: la Gran Bretagna risponde costruendo altre navi ed esce dal suo isolamento. Si avvicina alla Francia e poi alla Russia, con cui prima aveva forti rivalità. L’appoggio tedesco all’Austria-Ungheria nei Balcani allontana la Russia. Alla fine la Germania si sente accerchiata e ha un solo alleato sicuro, l’Austria-Ungheria.",
        [
          [
            "avvicinamento",
            "Dice che Gran Bretagna, Francia e Russia si avvicinano tra loro contro la Germania",
          ],
          [
            "flotta",
            "Dice che la flotta tedesca provoca la rivalità e il riarmo navale con la Gran Bretagna",
          ],
        ],
        [
          ["russia", "Ricorda che l’appoggio all’Austria allontana la Russia"],
          [
            "accerchiamento",
            "Conclude che la Germania resta isolata o si sente accerchiata",
          ],
        ]
      ),
    ],
    lesson: [
      "Nel 1888 sale al trono di Germania Guglielmo II. I tedeschi lo chiamano Kaiser, cioè imperatore. È giovane, ambizioso, ama l’esercito e la tecnica moderna. Vuole decidere lui la politica del paese.",
      "Il cancelliere, cioè il capo del governo, è da quasi vent’anni Otto von Bismarck. Bismarck è prudente: vuole conservare l’equilibrio tra le potenze europee e tenere la Francia isolata. I due non vanno d’accordo. Nel 1890 Bismarck è costretto a dimettersi.",
      "Intanto la Germania è diventata la prima potenza industriale d’Europa. Le sue industrie dell’acciaio, della chimica e dell’elettricità, come Krupp, Bayer e Siemens, superano quelle britanniche. La popolazione passa da 41 milioni nel 1871 a 65 milioni nel 1910.",
      "Forte di questa crescita, Guglielmo II lancia la Weltpolitik, parola che significa «politica mondiale». La Germania deve contare nel mondo quanto la Gran Bretagna e la Francia. Deve avere colonie e mercati. Dal 1897 costruisce una grande flotta da guerra. È una politica aggressiva, sostenuta dai grandi industriali, dai nazionalisti e dai militari.",
      "Le conseguenze sono gravi. La flotta tedesca minaccia il dominio britannico sui mari, e la Gran Bretagna risponde costruendo altre navi. In Marocco, nell’Africa del Nord, la Germania ostacola la Francia. Nei Balcani, la penisola dell’Europa sud-orientale, appoggia l’Austria-Ungheria contro la Russia. Perde così l’amicizia russa.",
      "Le potenze che Bismarck teneva divise si avvicinano tra loro contro la Germania. La Gran Bretagna esce dal suo isolamento: si accorda prima con la Francia e poi con la Russia. La Germania si sente accerchiata. Le resta un solo alleato sicuro, l’Austria-Ungheria.",
    ],
    title: "La Germania di Guglielmo II e la politica di potenza",
    unit,
  }),
  topic({
    id: "s02.dreyfus",
    items: [
      recall(
        "s02.dreyfus.anno",
        "In che anno il capitano Alfred Dreyfus viene condannato per spionaggio?",
        "1894"
      ),
      recall(
        "s02.dreyfus.zola",
        "Quale scrittore francese difende Dreyfus con un famoso articolo nel 1898?",
        "Émile Zola",
        ["Zola", "Emile Zola"]
      ),
      recall(
        "s02.dreyfus.accuse",
        "Qual è il titolo dell’articolo con cui Zola denuncia l’ingiustizia subita da Dreyfus?",
        "J’accuse",
        ["J’accuse…!", "J’accuse!", "Jaccuse", "J accuse", "Io accuso"]
      ),
      recall(
        "s02.dreyfus.riabilitazione",
        "In che anno Dreyfus viene riconosciuto innocente e riammesso nell’esercito?",
        "1906"
      ),
      recall(
        "s02.dreyfus.germania",
        "A favore di quale paese Dreyfus era accusato di fare la spia?",
        "Germania",
        ["la Germania", "Impero tedesco", "l’Impero tedesco"]
      ),
      recall(
        "s02.dreyfus.revanscismo",
        "Come si chiama il desiderio di rivincita dei francesi contro la Germania dopo la sconfitta del 1870?",
        "Revanscismo",
        [
          "il revanscismo",
          "revanchismo",
          "il revanchismo",
          "revanche",
          "la revanche",
          "revanscismo francese",
        ]
      ),
      explain(
        "s02.dreyfus.caso",
        "Che cosa fu il caso Dreyfus e perché divise la Francia?",
        "Nel 1894 il capitano Alfred Dreyfus, ufficiale ebreo dell’esercito francese, è condannato al carcere a vita per spionaggio a favore della Germania. Il processo si basa su prove segrete, che poi risultano false. La Francia si divide in due. Contro Dreyfus stanno l’esercito, la destra nazionalista e molti cattolici, con una forte propaganda antisemita. In sua difesa stanno repubblicani, socialisti e intellettuali come Émile Zola, che nel 1898 scrive l’articolo «J’accuse». Dreyfus è graziato nel 1899 e riconosciuto innocente nel 1906.",
        [
          [
            "ingiustizia",
            "Dice che Dreyfus, ufficiale ebreo, è condannato ingiustamente per spionaggio",
          ],
          [
            "divisione",
            "Dice che il paese si divide tra chi lo crede colpevole e chi lo difende",
          ],
        ],
        [
          ["zola", "Nomina Zola e il «J’accuse»"],
          ["antisemitismo", "Parla dell’antisemitismo come motivo dell’accusa"],
          ["esito", "Ricorda la grazia del 1899 o la riabilitazione del 1906"],
        ]
      ),
      explain(
        "s02.dreyfus.significato",
        "Che cosa mostra il caso Dreyfus sulla Francia e sull’Europa di fine Ottocento?",
        "Mostra quanto fossero forti l’antisemitismo e il nazionalismo, anche in un paese che riconosceva agli ebrei gli stessi diritti degli altri cittadini. Mostra il peso dell’odio contro la Germania, nato dalla sconfitta del 1870 e dalla perdita dell’Alsazia e della Lorena. Mostra anche la forza nuova della stampa e dell’opinione pubblica: sono i giornali e gli intellettuali a far riaprire il caso. La vittoria dei difensori di Dreyfus rafforza la repubblica e porta nel 1905 alla separazione tra Stato e Chiesa.",
        [
          [
            "antisemitismo",
            "Dice che il caso rivela la diffusione dell’antisemitismo",
          ],
          [
            "opinione",
            "Dice che la stampa, gli intellettuali o l’opinione pubblica hanno un ruolo decisivo",
          ],
        ],
        [
          [
            "germania",
            "Collega il caso all’ostilità contro la Germania o al revanscismo",
          ],
          [
            "repubblica",
            "Ricorda il rafforzamento della repubblica o la separazione tra Stato e Chiesa del 1905",
          ],
        ]
      ),
    ],
    lesson: [
      "Dopo la sconfitta del 1870 contro la Prussia, la Francia è una repubblica. Ha perso due regioni di confine, l’Alsazia e la Lorena, passate alla Germania. Molti francesi vogliono la rivincita: questo sentimento si chiama revanscismo. La repubblica è fragile, con governi che cambiano spesso e scandali di corruzione.",
      "Nel 1894 scoppia il caso Dreyfus. Alfred Dreyfus è un capitano dell’esercito francese, di famiglia ebraica. È accusato di aver passato segreti militari alla Germania. Il tribunale militare lo condanna al carcere a vita, con prove tenute segrete. Viene deportato sull’isola del Diavolo, nella Guyana francese.",
      "Dreyfus è innocente. Negli anni seguenti si scopre che la vera spia è un altro ufficiale, Esterhazy, e che alcune prove sono false. Ma l’esercito non vuole ammettere l’errore, ed Esterhazy viene assolto.",
      "La Francia si divide. Contro Dreyfus stanno l’esercito, la destra nazionalista e molti cattolici. La loro propaganda è antisemita, cioè ostile agli ebrei: per loro un ebreo è per natura un traditore. In difesa di Dreyfus stanno repubblicani, socialisti e molti intellettuali. Nel 1898 lo scrittore Émile Zola pubblica su un giornale l’articolo «J’accuse», cioè «Io accuso». Accusa i capi dell’esercito di nascondere la verità.",
      "Nel 1899 un secondo processo conferma la condanna, ma il presidente della Repubblica concede la grazia. Solo nel 1906 Dreyfus è riconosciuto innocente e torna nell’esercito.",
      "Il caso mostra quanto sono forti l’antisemitismo e il nazionalismo, anche in un paese dove gli ebrei hanno gli stessi diritti degli altri cittadini. Mostra il peso dell’odio contro la Germania. Mostra anche il nuovo potere dei giornali e dell’opinione pubblica, che fanno riaprire il caso. La vittoria dei difensori di Dreyfus rafforza la repubblica: nel 1905 una legge separa lo Stato dalla Chiesa.",
    ],
    title: "La Francia e il caso Dreyfus",
    unit,
  }),
  topic({
    id: "s02.asburgo",
    items: [
      recall(
        "s02.asburgo.imperatore",
        "Chi è l’imperatore d’Austria dal 1848 al 1916?",
        "Francesco Giuseppe",
        [
          "Francesco Giuseppe I",
          "Francesco Giuseppe d’Asburgo",
          "Franz Joseph",
          "Francesco Giuseppe primo",
          "Francesco Giuseppe I d’Austria",
          "l’imperatore Francesco Giuseppe",
          "imperatore Francesco Giuseppe",
        ]
      ),
      recall(
        "s02.asburgo.compromesso",
        "In che anno l’Impero asburgico diventa Impero austro-ungarico, con due Stati sotto lo stesso sovrano?",
        "1867"
      ),
      recall(
        "s02.asburgo.bosnia",
        "Quale regione dei Balcani viene annessa dall’Austria-Ungheria nel 1908?",
        "Bosnia-Erzegovina",
        [
          "la Bosnia-Erzegovina",
          "Bosnia",
          "la Bosnia",
          "Bosnia Erzegovina",
          "la Bosnia Erzegovina",
          "Bosnia ed Erzegovina",
          "la Bosnia ed Erzegovina",
        ]
      ),
      recall(
        "s02.asburgo.panslavismo",
        "Come si chiama il movimento che vuole unire tutti i popoli slavi, sotto la guida della Russia?",
        "Panslavismo",
        ["il panslavismo"]
      ),
      recall(
        "s02.asburgo.capitale",
        "Qual è la capitale dell’Impero austro-ungarico?",
        "Vienna",
        ["a Vienna"]
      ),
      explain(
        "s02.asburgo.mosaico",
        "Perché l’Impero austro-ungarico è definito un mosaico di nazioni vicino al collasso?",
        "Dentro i suoi confini vivono più di dieci popoli con lingue e religioni diverse: tedeschi, ungheresi, cechi, slovacchi, polacchi, ucraini, romeni, sloveni, croati, serbi, italiani. Dal 1867 comandano solo due di loro, i tedeschi d’Austria e gli ungheresi. Gli altri, soprattutto gli slavi, chiedono autonomia o indipendenza e non la ottengono. Lo scontro tra le nazionalità blocca il Parlamento di Vienna e fa cadere i governi. L’impero resta unito quasi solo grazie all’esercito, alla burocrazia e alla figura del vecchio imperatore Francesco Giuseppe.",
        [
          [
            "popoli",
            "Dice che nell’impero convivono molti popoli diversi per lingua e cultura",
          ],
          [
            "rivendicazioni",
            "Dice che i popoli esclusi dal potere, soprattutto gli slavi, chiedono autonomia o indipendenza",
          ],
        ],
        [
          [
            "dualismo",
            "Ricorda che dal 1867 il potere è diviso solo tra austriaci e ungheresi",
          ],
          [
            "paralisi",
            "Dice che i conflitti nazionali paralizzano Parlamento e governi",
          ],
          [
            "imperatore",
            "Ricorda il ruolo di Francesco Giuseppe come simbolo di unità",
          ],
        ]
      ),
      explain(
        "s02.asburgo.annessione",
        "Perché l’annessione della Bosnia-Erzegovina nel 1908 è un fatto grave?",
        "La Bosnia-Erzegovina era amministrata dall’Austria dal 1878, ma apparteneva ancora all’Impero ottomano. Nel 1908 Vienna la annette senza l’accordo delle altre potenze. In Bosnia vivono molti serbi, che vorrebbero unirsi alla Serbia: da quel momento la Serbia è nemica dell’Austria. Protesta anche la Russia, che protegge i popoli slavi dei Balcani. La Germania invece appoggia l’Austria. L’annessione aumenta inoltre il numero degli slavi dentro l’impero e rafforza il panslavismo.",
        [
          [
            "serbia",
            "Dice che l’annessione provoca l’ostilità della Serbia, che voleva quelle terre",
          ],
          [
            "russia",
            "Dice che l’annessione mette l’Austria contro la Russia, protettrice degli slavi",
          ],
        ],
        [
          [
            "amministrazione",
            "Ricorda che l’Austria amministrava la Bosnia dal 1878",
          ],
          ["germania", "Ricorda l’appoggio della Germania all’Austria"],
          [
            "slavi",
            "Dice che crescono gli slavi dentro l’impero o il panslavismo",
          ],
        ]
      ),
    ],
    lesson: [
      "L’Impero asburgico occupa il centro dell’Europa, con capitale Vienna. Lo governa dal 1848 l’imperatore Francesco Giuseppe. Dal 1867 è diviso in due Stati, Austria e Ungheria, uniti dallo stesso sovrano: per questo si chiama Impero austro-ungarico.",
      "L’impero è un mosaico di nazioni. Vi abitano più di dieci popoli: tedeschi, ungheresi, cechi, slovacchi, polacchi, ucraini, romeni, sloveni, croati, serbi e italiani. Ogni popolo ha la sua lingua e la sua cultura. Ma il potere è in mano a due soli: i tedeschi d’Austria e gli ungheresi.",
      "Gli altri popoli, soprattutto gli slavi, chiedono gli stessi diritti. I cechi della Boemia vogliono un’autonomia come quella ungherese e l’uso della loro lingua negli uffici pubblici. Non la ottengono, perché tedeschi e ungheresi non vogliono dividere il potere. Tra gli slavi si diffonde il panslavismo: l’idea di unire tutti i popoli slavi, sotto la guida della Russia.",
      "I conflitti tra le nazionalità bloccano lo Stato. I governi cadono uno dopo l’altro. Il Parlamento di Vienna non riesce a lavorare, anche dopo il suffragio universale maschile del 1907. L’impero resta unito grazie all’esercito, alla burocrazia e al prestigio del vecchio imperatore.",
      "Per rafforzarsi, l’Austria-Ungheria guarda ai Balcani, la penisola dell’Europa sud-orientale. Nel 1908 annette la Bosnia-Erzegovina, cioè la unisce al proprio territorio. La regione apparteneva ancora all’Impero ottomano, lo Stato dei turchi, ma l’Austria la amministrava dal 1878. Vienna decide senza l’accordo delle altre potenze.",
      "L’annessione ha conseguenze gravi. In Bosnia vivono molti serbi, che vorrebbero unirsi alla vicina Serbia: la Serbia diventa quindi nemica dell’Austria. Protesta anche la Russia, che si presenta come protettrice degli slavi. La Germania invece appoggia Vienna. L’impero ha ora ancora più slavi al suo interno, e il panslavismo si rafforza.",
    ],
    title: "L’Impero asburgico, un mosaico di nazioni",
    unit,
  }),
  topic({
    after: ["s02.asburgo"],
    id: "s02.balcani",
    items: [
      recall(
        "s02.balcani.impero",
        "Quale impero in crisi dominava i Balcani e li perde quasi del tutto tra l’Ottocento e il 1913?",
        "Impero ottomano",
        [
          "l’Impero ottomano",
          "ottomano",
          "Impero turco",
          "l’Impero turco",
          "Turchia",
          "la Turchia",
        ]
      ),
      recall(
        "s02.balcani.lega",
        "Come si chiama l’alleanza del 1912 tra Serbia, Bulgaria, Grecia e Montenegro contro gli ottomani?",
        "Lega balcanica",
        ["la Lega balcanica", "Lega dei Balcani", "la Lega dei Balcani"]
      ),
      recall(
        "s02.balcani.giovani-turchi",
        "Come si chiama il movimento di ufficiali e intellettuali che nel 1908 prende il potere nell’Impero ottomano?",
        "Giovani Turchi",
        ["i Giovani Turchi"]
      ),
      recall(
        "s02.balcani.bulgaria",
        "Quale Stato esce sconfitto dalla seconda guerra balcanica del 1913?",
        "Bulgaria",
        ["la Bulgaria"]
      ),
      recall(
        "s02.balcani.albania",
        "Quale nuovo Stato nasce nel 1912 sulla costa dell’Adriatico, chiudendo alla Serbia lo sbocco al mare?",
        "Albania",
        ["l’Albania"]
      ),
      recall(
        "s02.balcani.protettrice",
        "Quale grande potenza sostiene la Serbia e si presenta come protettrice dei popoli slavi?",
        "Russia",
        ["la Russia", "Impero russo", "l’Impero russo"]
      ),
      explain(
        "s02.balcani.polveriera",
        "Perché i Balcani sono chiamati la «polveriera d’Europa»?",
        "Perché sono una regione dove bastava una scintilla per far scoppiare una guerra generale. L’Impero ottomano, che li dominava, è in crisi e si ritira. I popoli balcanici vogliono Stati propri e si contendono le stesse terre, abitate da genti di lingua e religione diverse. Sopra di loro si scontrano due grandi potenze: l’Austria-Ungheria, che vuole espandersi verso sud, e la Russia, che protegge gli slavi e cerca uno sbocco sul Mediterraneo. Ogni crisi locale rischia quindi di coinvolgere le potenze e i loro alleati.",
        [
          [
            "nazionalismi",
            "Dice che i popoli balcanici, liberi dal dominio ottomano, si contendono i territori",
          ],
          [
            "potenze",
            "Dice che nei Balcani si scontrano gli interessi di Austria-Ungheria e Russia",
          ],
        ],
        [
          ["ottomani", "Parte dalla crisi o dal ritiro dell’Impero ottomano"],
          [
            "allargamento",
            "Spiega che una crisi locale può coinvolgere le grandi potenze alleate",
          ],
          [
            "mescolanza",
            "Ricorda la mescolanza di popoli e religioni nella regione",
          ],
        ]
      ),
      explain(
        "s02.balcani.guerre",
        "Che cosa furono le guerre balcaniche del 1912-1913 e quali conseguenze ebbero?",
        "Nella prima guerra (1912-1913) la Lega balcanica, formata da Serbia, Bulgaria, Grecia e Montenegro, sconfigge l’Impero ottomano. Gli ottomani perdono quasi tutti i territori europei. I vincitori però litigano sulla spartizione della Macedonia. Nella seconda guerra (1913) la Bulgaria attacca gli ex alleati e viene battuta. La vera vincitrice è la Serbia, che si ingrandisce e sogna di unire tutti i serbi, anche quelli dell’Impero austro-ungarico. L’Austria la considera ormai un pericolo: per fermarla sostiene la nascita dell’Albania, che le toglie lo sbocco al mare.",
        [
          [
            "prima",
            "Dice che nella prima guerra gli Stati balcanici alleati sconfiggono l’Impero ottomano",
          ],
          [
            "serbia",
            "Dice che la Serbia esce rafforzata e che cresce lo scontro con l’Austria-Ungheria",
          ],
        ],
        [
          [
            "seconda",
            "Dice che la seconda guerra nasce dalla spartizione della Macedonia e che perde la Bulgaria",
          ],
          ["albania", "Ricorda la nascita dell’Albania"],
          ["grande-serbia", "Nomina il progetto di una Grande Serbia"],
        ]
      ),
    ],
    lesson: [
      "I Balcani sono la penisola dell’Europa sud-orientale. Per secoli li ha dominati l’Impero ottomano, lo Stato dei turchi. Ora questo impero è in crisi, e i popoli balcanici se ne staccano uno dopo l’altro. La Grecia è indipendente dal 1830. Nel 1878 il congresso di Berlino, una riunione delle grandi potenze, riconosce l’indipendenza di Serbia, Montenegro e Romania.",
      "Nella regione vivono popoli diversi per lingua e religione, mescolati tra loro. Ogni nuovo Stato vuole ingrandirsi a spese dei vicini. Sopra di loro si scontrano due grandi potenze. L’Austria-Ungheria vuole espandersi verso sud. La Russia vuole uno sbocco sul Mediterraneo e si presenta come protettrice degli slavi.",
      "Nel 1908 nell’Impero ottomano prendono il potere i Giovani Turchi, ufficiali e intellettuali che vogliono modernizzare lo Stato. Ma l’impero continua a perdere pezzi. Nello stesso anno la Bulgaria si proclama del tutto indipendente e l’Austria annette la Bosnia. Nel 1911-1912 l’Italia gli toglie la Libia.",
      "Nel 1912 Serbia, Bulgaria, Grecia e Montenegro si uniscono nella Lega balcanica, con l’appoggio della Russia. Con la prima guerra balcanica (1912-1913) tolgono agli ottomani quasi tutti i territori europei. Poi litigano sulla spartizione della Macedonia. Nella seconda guerra balcanica (1913) la Bulgaria attacca gli ex alleati e viene sconfitta.",
      "La vera vincitrice è la Serbia, che si ingrandisce molto. Sogna una Grande Serbia, che unisca tutti i serbi, anche quelli che vivono nell’Impero austro-ungarico. L’Austria la considera una minaccia. Per toglierle lo sbocco al mare, Austria e Italia sostengono la nascita dell’Albania, indipendente dal 1912.",
      "Le guerre non portano la pace, ma odio e voglia di vendetta. La Serbia ha alle spalle la Russia, l’Austria ha la Germania. Una scintilla può far esplodere tutto. Per questo i Balcani sono chiamati la «polveriera d’Europa».",
    ],
    title: "I Balcani, polveriera d’Europa",
    unit,
  }),
  topic({
    after: ["s02.asburgo"],
    id: "s02.irredentismo",
    items: [
      recall(
        "s02.irredentismo.citta",
        "Quali sono le due città simbolo delle terre irredente?",
        "Trento e Trieste",
        ["Trieste e Trento", "Trento, Trieste", "Trieste, Trento"]
      ),
      recall(
        "s02.irredentismo.impero",
        "A quale impero appartenevano le terre irredente?",
        "Impero austro-ungarico",
        [
          "l’Impero austro-ungarico",
          "Austria-Ungheria",
          "l’Austria-Ungheria",
          "Austria",
          "l’Austria",
          "Impero asburgico",
          "l’Impero asburgico",
          "Impero austroungarico",
          "l’Impero austroungarico",
          "Austria Ungheria",
        ]
      ),
      recall(
        "s02.irredentismo.triplice",
        "In che anno l’Italia firma la Triplice alleanza con Germania e Austria-Ungheria?",
        "1882"
      ),
      recall(
        "s02.irredentismo.oberdan",
        "Quale giovane irredentista triestino fu impiccato dagli austriaci nel 1882?",
        "Guglielmo Oberdan",
        ["Oberdan", "Oberdank", "Guglielmo Oberdank", "Wilhelm Oberdank"]
      ),
      recall(
        "s02.irredentismo.parola",
        "Con quale aggettivo, che significa «non liberate», si indicano le terre italiane rimaste all’Austria dopo il 1866?",
        "Irredente",
        [
          "terre irredente",
          "le terre irredente",
          "irredenta",
          "irredento",
          "irredenti",
          "Italia irredenta",
        ]
      ),
      recall(
        "s02.irredentismo.veneto",
        "In che anno l’Italia ottiene il Veneto, mentre Trento e Trieste restano all’Austria?",
        "1866"
      ),
      explain(
        "s02.irredentismo.cosa",
        "Che cos’è l’irredentismo italiano?",
        "È il movimento che vuole unire all’Italia le terre abitate da italiani rimaste sotto l’Austria dopo il 1866. Sono chiamate terre irredente, cioè non ancora liberate: soprattutto il Trentino con Trento e la Venezia Giulia con Trieste. Per gli irredentisti l’unità d’Italia non è completa finché queste terre restano fuori. Il movimento nasce negli ambienti repubblicani e democratici, eredi di Mazzini e Garibaldi. Il suo simbolo è Guglielmo Oberdan, impiccato dagli austriaci nel 1882.",
        [
          [
            "obiettivo",
            "Dice che l’irredentismo vuole unire all’Italia le terre italiane ancora sotto l’Austria",
          ],
          ["terre", "Nomina Trento e Trieste, o Trentino e Venezia Giulia"],
        ],
        [
          ["parola", "Spiega che irredento significa non liberato"],
          ["oberdan", "Nomina Oberdan"],
          [
            "origine",
            "Dice che il movimento nasce tra repubblicani e democratici, sulla linea del Risorgimento",
          ],
        ]
      ),
      explain(
        "s02.irredentismo.contraddizione",
        "Perché l’irredentismo è un problema per la politica estera dell’Italia?",
        "Dal 1882 l’Italia è alleata dell’Austria-Ungheria e della Germania nella Triplice alleanza. Gli irredentisti però considerano l’Austria il nemico, perché occupa Trento e Trieste. I governi italiani devono quindi frenare e reprimere il movimento per non rompere con Vienna. L’alleanza resta fragile: molti italiani non la sentono propria. All’inizio del Novecento i nazionalisti riprendono le richieste irredentiste e chiedono anche il dominio sull’Adriatico. Questa ostilità verso l’Austria peserà nelle scelte italiane allo scoppio della guerra.",
        [
          [
            "alleanza",
            "Dice che l’Italia è alleata dell’Austria nella Triplice alleanza",
          ],
          [
            "contrasto",
            "Dice che gli irredentisti vedono nell’Austria il nemico, e questo rende fragile l’alleanza",
          ],
        ],
        [
          [
            "repressione",
            "Ricorda che i governi italiani frenano o reprimono il movimento",
          ],
          [
            "nazionalisti",
            "Ricorda che i nazionalisti riprendono le richieste irredentiste",
          ],
          [
            "guerra",
            "Collega il problema alle scelte dell’Italia nella guerra",
          ],
        ]
      ),
    ],
    lesson: [
      "Nel 1866 l’Italia ottiene il Veneto, ma alcune terre abitate da italiani restano all’Impero asburgico. Sono soprattutto il Trentino, con Trento, e la Venezia Giulia, con Trieste. Dal 1877 vengono chiamate «terre irredente». Irredento significa «non redento», cioè non ancora liberato dal dominio straniero.",
      "L’irredentismo è il movimento che vuole unire queste terre all’Italia. Per gli irredentisti il Risorgimento non è finito finché Trento e Trieste restano sotto l’Austria. Il movimento nasce tra i repubblicani e i democratici, eredi di Mazzini e Garibaldi.",
      "C’è però un problema. Nel 1882 l’Italia firma la Triplice alleanza con la Germania e proprio con l’Austria-Ungheria. Il governo cerca protezione contro la Francia, che nel 1881 ha occupato la Tunisia. L’Austria diventa un’alleata, e i governi italiani devono frenare gli irredentisti.",
      "Nello stesso 1882 il giovane triestino Guglielmo Oberdan prepara un attentato contro l’imperatore Francesco Giuseppe, atteso in visita a Trieste. Viene scoperto prima di agire e impiccato dagli austriaci. Per gli irredentisti diventa un martire.",
      "Nell’impero gli italiani sono una delle tante nazionalità senza potere, e chiedono autonomia e scuole nella propria lingua. All’inizio del Novecento i nazionalisti italiani riprendono le richieste irredentiste e vi aggiungono il sogno di dominare l’Adriatico. L’alleanza tra Italia e Austria resta così fragile e poco sentita. Questa ostilità verso l’Austria peserà sulle scelte dell’Italia allo scoppio della guerra.",
    ],
    title: "L’irredentismo italiano",
    unit,
  }),
  topic({
    after: ["s02.guglielmo", "s02.balcani"],
    id: "s02.cause",
    items: [
      recall(
        "s02.cause.triplice-alleanza",
        "Quale alleanza unisce dal 1882 Germania, Austria-Ungheria e Italia?",
        "Triplice alleanza",
        ["la Triplice alleanza", "Triplice", "la Triplice"]
      ),
      recall(
        "s02.cause.triplice-intesa",
        "Quale alleanza unisce dal 1907 Francia, Gran Bretagna e Russia?",
        "Triplice intesa",
        ["la Triplice intesa", "Intesa", "l’Intesa"]
      ),
      recall(
        "s02.cause.intesa-anno",
        "In che anno nasce la Triplice intesa?",
        "1907"
      ),
      recall(
        "s02.cause.cordiale",
        "Come si chiama l’accordo del 1904 tra Francia e Gran Bretagna?",
        "Intesa cordiale",
        ["l’Intesa cordiale", "Entente cordiale", "l’Entente cordiale"]
      ),
      recall(
        "s02.cause.marocco",
        "Per quale paese dell’Africa del Nord Francia e Germania rischiano la guerra nel 1905 e nel 1911?",
        "Marocco",
        ["il Marocco"]
      ),
      recall(
        "s02.cause.alsazia",
        "Quali due regioni la Francia vuole riprendere alla Germania?",
        "Alsazia e Lorena",
        [
          "l’Alsazia e la Lorena",
          "Lorena e Alsazia",
          "la Lorena e l’Alsazia",
          "Alsazia, Lorena",
          "Alsazia-Lorena",
          "l’Alsazia-Lorena",
        ]
      ),
      explain(
        "s02.cause.alleanze",
        "Come si formano i due blocchi di alleanze che dividono l’Europa prima del 1914?",
        "Il primo blocco è la Triplice alleanza del 1882: Germania, Austria-Ungheria e Italia. Nasce con Bismarck per isolare la Francia. Dopo il 1890 la politica aggressiva di Guglielmo II spinge le altre potenze a unirsi. La Francia si allea con la Russia tra il 1891 e il 1894. Nel 1904 Francia e Gran Bretagna firmano l’Intesa cordiale, e nel 1907 si accordano anche Gran Bretagna e Russia. Nasce così la Triplice intesa. Ogni potenza è ora legata ad altre: un conflitto tra due Stati può trascinare tutti in guerra.",
        [
          [
            "alleanza",
            "Indica i membri della Triplice alleanza: Germania, Austria-Ungheria, Italia",
          ],
          [
            "intesa",
            "Indica i membri della Triplice intesa: Francia, Gran Bretagna, Russia",
          ],
        ],
        [
          ["date", "Ricorda almeno una data: 1882 o 1907"],
          [
            "germania",
            "Dice che l’Intesa nasce come risposta alla potenza tedesca",
          ],
          [
            "catena",
            "Spiega che le alleanze possono trasformare una crisi locale in guerra generale",
          ],
        ]
      ),
      explain(
        "s02.cause.riarmo",
        "Che cos’è la corsa agli armamenti e quale ruolo hanno le rivalità coloniali prima del 1914?",
        "La corsa agli armamenti è la gara tra le potenze a chi ha più soldati, cannoni e navi. La più nota è quella navale: la Germania costruisce una grande flotta e la Gran Bretagna risponde con nuove navi. Ogni potenza si arma per non restare indietro. Intanto le potenze si scontrano per le colonie. Nelle due crisi marocchine del 1905 e del 1911 la Germania cerca di fermare la Francia in Marocco, ma resta isolata. Queste crisi finiscono senza guerra, ma aumentano la sfiducia e rafforzano l’intesa tra Francia e Gran Bretagna.",
        [
          [
            "riarmo",
            "Spiega che le potenze aumentano eserciti e flotte, per esempio nella gara navale tra Germania e Gran Bretagna",
          ],
          [
            "colonie",
            "Dice che le potenze si scontrano per le colonie, per esempio in Marocco",
          ],
        ],
        [
          ["crisi", "Ricorda le due crisi marocchine del 1905 e del 1911"],
          [
            "effetto",
            "Dice che le crisi aumentano la tensione o rafforzano l’Intesa",
          ],
        ]
      ),
      explain(
        "s02.cause.bilancio",
        "Quali sono le cause politiche della Prima guerra mondiale? Collega tra loro i fatti studiati in questa unità.",
        "La prima causa è la rivalità tra le grandi potenze: la Germania di Guglielmo II sfida la Gran Bretagna sui mari, e la Francia vuole riprendere l’Alsazia e la Lorena. La seconda è il nazionalismo. L’Impero austro-ungarico è scosso dalle sue nazionalità, e nei Balcani la Serbia, protetta dalla Russia, si scontra con l’Austria. La terza è il sistema delle alleanze, Triplice alleanza contro Triplice intesa, che può trasformare un conflitto locale in una guerra generale. Si aggiungono la corsa agli armamenti e le crisi coloniali, come quelle del Marocco, che aumentano la tensione. In questa situazione basta una scintilla nei Balcani per far scoppiare la guerra.",
        [
          [
            "rivalita",
            "Indica la rivalità tra le potenze: Germania contro Gran Bretagna o Francia contro Germania",
          ],
          [
            "alleanze",
            "Dice che i due blocchi di alleanze rendono generale un conflitto locale",
          ],
        ],
        [
          [
            "balcani",
            "Indica i Balcani e lo scontro tra Austria-Ungheria e Serbia o Russia",
          ],
          [
            "nazionalismi",
            "Parla dei nazionalismi o della questione delle nazionalità",
          ],
          ["riarmo", "Nomina la corsa agli armamenti"],
          ["colonie", "Nomina le rivalità coloniali o le crisi marocchine"],
        ]
      ),
    ],
    lesson: [
      "All’inizio del Novecento l’Europa è in pace, ma le tensioni crescono. La prima è la rivalità tra Francia e Germania. La Francia non ha dimenticato la sconfitta del 1870 contro la Prussia. Vuole riprendere l’Alsazia e la Lorena, le due regioni passate alla Germania.",
      "La seconda è la rivalità tra Germania e Gran Bretagna. La Germania è una grande potenza industriale e vuole colonie e mercati. La sua flotta da guerra sfida il dominio britannico sui mari, e la Gran Bretagna risponde con nuove navi. Inizia una corsa agli armamenti: ogni potenza aumenta soldati, cannoni e navi per non restare indietro.",
      "Le potenze si legano in due blocchi. Il primo è la Triplice alleanza del 1882, voluta da Bismarck per isolare la Francia: Germania, Austria-Ungheria e Italia. Per paura della Germania, la Francia si allea con la Russia tra il 1891 e il 1894. Nel 1904 Francia e Gran Bretagna firmano l’Intesa cordiale e chiudono le loro liti coloniali. Nel 1907 si accordano anche Gran Bretagna e Russia: nasce la Triplice intesa.",
      "Le potenze si scontrano anche per le colonie. Nel 1905 e nel 1911 la Germania cerca di fermare la Francia in Marocco: sono le due crisi marocchine. Ogni volta si sfiora la guerra. Alla fine il Marocco va alla Francia e la Germania resta isolata. L’intesa tra Francia e Gran Bretagna ne esce più forte.",
      "Il punto più pericoloso sono i Balcani. Qui l’Austria-Ungheria si scontra con la Serbia, protetta dalla Russia. Dietro l’Austria c’è la Germania, dietro la Russia ci sono Francia e Gran Bretagna. Con le alleanze, una guerra locale può diventare una guerra europea.",
      "In tutti i paesi cresce il nazionalismo, e molti pensano che la guerra sia inevitabile, o perfino utile. Gli imperi più fragili, come quello russo e quello asburgico, sperano che una vittoria li rafforzi. L’Europa del 1914 è pronta a esplodere: manca solo la scintilla.",
    ],
    title: "Le cause politiche della Prima guerra mondiale",
    unit,
  }),
];
