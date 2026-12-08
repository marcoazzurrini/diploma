import { explain, recall, topic } from "./build.ts";

const unit = "La Prima guerra mondiale";

/**
 * Unit 3 of the programme: the First World War from Sarajevo to the armistices
 * of 1918, Italy's path from neutrality to victory, the home front, the human
 * cost, and the Paris peace conference with its treaties.
 */
export const primaGuerraMondiale = [
  topic({
    id: "s03.sarajevo",
    items: [
      recall(
        "s03.sarajevo.citta",
        "In quale città fu ucciso l’arciduca Francesco Ferdinando il 28 giugno 1914?",
        "Sarajevo",
        ["a Sarajevo", "Serajevo", "a Serajevo"]
      ),
      recall(
        "s03.sarajevo.giorno",
        "In quale giorno, mese e anno avvenne l’attentato di Sarajevo?",
        "28 giugno 1914",
        ["il 28 giugno 1914", "28 giugno del 1914", "28/6/1914", "28/06/1914"]
      ),
      recall(
        "s03.sarajevo.princip",
        "Come si chiamava lo studente serbo-bosniaco che uccise l’arciduca Francesco Ferdinando?",
        "Gavrilo Princip",
        ["Princip"]
      ),
      recall(
        "s03.sarajevo.serbia",
        "A quale Stato l’Austria-Ungheria dichiarò guerra il 28 luglio 1914?",
        "Serbia",
        ["la Serbia", "alla Serbia", "Regno di Serbia"]
      ),
      recall(
        "s03.sarajevo.belgio",
        "Quale paese neutrale fu invaso dalla Germania nell’agosto 1914, spingendo la Gran Bretagna a entrare in guerra?",
        "Belgio",
        ["il Belgio"]
      ),
      recall(
        "s03.sarajevo.imperi",
        "Con quale nome si indica lo schieramento formato da Germania e Austria-Ungheria?",
        "Imperi centrali",
        ["gli Imperi centrali", "Potenze centrali", "le Potenze centrali"]
      ),
      recall(
        "s03.sarajevo.intesa",
        "Con quale nome si indica lo schieramento formato da Francia, Gran Bretagna e Russia?",
        "Intesa",
        [
          "l’Intesa",
          "Triplice Intesa",
          "la Triplice Intesa",
          "Alleati",
          "gli Alleati",
        ]
      ),
      explain(
        "s03.sarajevo.scoppio",
        "Come si passa dall’attentato di Sarajevo a una guerra mondiale?",
        "Il 28 giugno 1914 a Sarajevo lo studente serbo-bosniaco Gavrilo Princip uccide l’arciduca Francesco Ferdinando, erede al trono d’Austria. L’Austria-Ungheria accusa la Serbia e le manda un ultimatum durissimo. La Serbia non lo accetta per intero e il 28 luglio l’Austria le dichiara guerra. A questo punto scattano le alleanze: la Russia difende la Serbia, la Germania dichiara guerra alla Russia e alla Francia, e la Gran Bretagna entra in guerra quando i tedeschi invadono il Belgio neutrale. In pochi giorni un conflitto locale diventa una guerra tra le grandi potenze.",
        [
          [
            "attentato",
            "Dice che l’attentato di Sarajevo porta l’Austria-Ungheria a dichiarare guerra alla Serbia",
          ],
          [
            "alleanze",
            "Dice che il sistema delle alleanze trascina in guerra le altre potenze",
          ],
        ],
        [
          [
            "ultimatum",
            "Ricorda l’ultimatum austriaco, che la Serbia non accetta per intero (va bene anche «respinto»)",
          ],
          [
            "belgio",
            "Ricorda che la Gran Bretagna entra in guerra per l’invasione del Belgio",
          ],
          [
            "schieramenti",
            "Nomina i due schieramenti: Intesa e Imperi centrali",
          ],
        ]
      ),
      explain(
        "s03.sarajevo.pretesto",
        "Perché si dice che l’attentato di Sarajevo fu la scintilla e non la vera causa della guerra?",
        "L’attentato fu solo l’occasione. Le cause vere erano più vecchie: la rivalità tra le potenze, la corsa agli armamenti, il nazionalismo e le tensioni nei Balcani. L’Austria-Ungheria vedeva nella Serbia l’ostacolo alla sua espansione nei Balcani e usò l’uccisione dell’arciduca per colpirla. Per questo scrisse un ultimatum che la Serbia non poteva accettare senza rinunciare alla propria indipendenza.",
        [
          [
            "occasione",
            "Dice che l’attentato fu l’occasione o il pretesto, non la causa profonda",
          ],
          [
            "austria",
            "Dice che l’Austria-Ungheria voleva colpire la Serbia, suo ostacolo nei Balcani",
          ],
        ],
        [
          [
            "cause",
            "Nomina almeno una causa profonda: rivalità tra potenze, armamenti, nazionalismo, Balcani",
          ],
          [
            "ultimatum",
            "Dice che l’ultimatum era scritto per essere inaccettabile",
          ],
        ]
      ),
    ],
    lesson: [
      "Il 28 giugno 1914 l’arciduca Francesco Ferdinando è in visita a Sarajevo, capitale della Bosnia. È l’erede al trono dell’Impero austro-ungarico. Uno studente serbo-bosniaco di diciannove anni, Gavrilo Princip, lo uccide insieme alla moglie. Princip è un nazionalista: vuole unire gli slavi del sud in un solo Stato.",
      "L’Austria-Ungheria accusa la Serbia di proteggere i terroristi. Da tempo la considera l’ostacolo alla propria espansione nei Balcani. Le manda un ultimatum, cioè una serie di richieste da accettare subito. Le condizioni sono così dure che accettarle tutte vorrebbe dire rinunciare all’indipendenza. La Serbia ne accetta molte, ma non tutte. Per l’Austria l’ultimatum è respinto.",
      "Il 28 luglio 1914 l’Austria-Ungheria dichiara guerra alla Serbia. A questo punto scattano le alleanze. La Russia, protettrice della Serbia, mobilita l’esercito. La Germania, alleata dell’Austria, dichiara guerra alla Russia il 1° agosto e alla Francia il 3 agosto.",
      "La Gran Bretagna entra in guerra il 4 agosto, quando i tedeschi invadono il Belgio, un paese neutrale. Si formano due schieramenti. Da una parte c’è l’Intesa: Francia, Gran Bretagna e Russia. Dall’altra ci sono gli Imperi centrali: Germania e Austria-Ungheria. Con l’Intesa si schiera il Giappone, con gli Imperi centrali l’Impero ottomano.",
      "L’attentato è quindi solo la scintilla. Le cause profonde sono la rivalità tra le potenze, la corsa agli armamenti, il nazionalismo e le tensioni nei Balcani. In poche settimane un conflitto locale diventa una guerra mondiale.",
    ],
    title: "L’attentato di Sarajevo e lo scoppio della guerra",
    unit,
  }),
  topic({
    after: ["s03.sarajevo"],
    id: "s03.trincea",
    items: [
      recall(
        "s03.trincea.piano",
        "Come si chiama il piano tedesco che prevedeva di battere in fretta la Francia passando dal Belgio?",
        "Piano Schlieffen",
        ["il piano Schlieffen", "Schlieffen"]
      ),
      recall(
        "s03.trincea.marna",
        "In quale battaglia del settembre 1914 i francesi fermarono l’avanzata tedesca verso Parigi?",
        "Battaglia della Marna",
        ["la battaglia della Marna", "Marna", "la Marna", "sulla Marna"]
      ),
      recall(
        "s03.trincea.posizione",
        "Come si chiama la guerra in cui gli eserciti restano fermi, protetti da linee di difesa?",
        "Guerra di posizione",
        ["la guerra di posizione", "guerra di trincea", "la guerra di trincea"]
      ),
      recall(
        "s03.trincea.verdun",
        "Quale battaglia del 1916 sul fronte occidentale divenne il simbolo della resistenza francese?",
        "Verdun",
        ["la battaglia di Verdun", "battaglia di Verdun", "a Verdun"]
      ),
      recall(
        "s03.trincea.ypres",
        "In quale località del Belgio i tedeschi usarono per la prima volta i gas, nel 1915?",
        "Ypres",
        ["a Ypres", "Ipres", "a Ipres"]
      ),
      recall(
        "s03.trincea.somme",
        "Lungo quale fiume francese i britannici attaccarono nel 1916, in una battaglia durata mesi e senza risultati decisivi?",
        "Somme",
        ["la Somme", "sulla Somme", "fiume Somme", "battaglia della Somme"]
      ),
      explain(
        "s03.trincea.lampo",
        "Perché l’idea di una guerra lampo si rivelò un’illusione?",
        "Nel 1914 tutti pensavano a una guerra breve, vinta con poche grandi battaglie. La Germania puntava sul piano Schlieffen: battere la Francia in poche settimane passando dal Belgio, e poi rivolgersi contro la Russia. Ma la resistenza belga rallentò l’avanzata e a settembre i francesi, aiutati dai britannici, fermarono i tedeschi sulla Marna. Il fronte si bloccò. La guerra di movimento diventò guerra di posizione: gli eserciti si chiusero nelle trincee e vi restarono per anni.",
        [
          [
            "piano",
            "Dice che il piano tedesco di una vittoria rapida sulla Francia fallì",
          ],
          [
            "posizione",
            "Dice che la guerra di movimento si trasformò in guerra di posizione o di trincea",
          ],
        ],
        [
          ["marna", "Nomina la battaglia della Marna"],
          [
            "schlieffen",
            "Nomina il piano Schlieffen o il passaggio dal Belgio",
          ],
          ["attese", "Dice che tutti si aspettavano una guerra breve"],
        ]
      ),
      explain(
        "s03.trincea.vita",
        "Che cos’è la guerra di trincea e come vivevano i soldati?",
        "La trincea è un fossato scavato nel terreno, protetto da filo spinato, dove i soldati si riparano dal fuoco nemico. Le armi nuove, soprattutto mitragliatrici e artiglieria, rendevano quasi impossibile avanzare allo scoperto. Gli assalti costavano migliaia di morti per conquistare pochi chilometri. In trincea si viveva tra fango, freddo, topi, pidocchi e cadaveri, sotto i bombardamenti. Si diffusero malattie e molti soldati ebbero gravi disturbi nervosi.",
        [
          [
            "difesa",
            "Dice che i soldati stanno fermi in fossati scavati nel terreno per ripararsi dal fuoco",
          ],
          [
            "condizioni",
            "Descrive le condizioni di vita: fango, sporcizia, parassiti, malattie o bombardamenti",
          ],
        ],
        [
          [
            "armi",
            "Collega la trincea alla potenza di mitragliatrici e artiglieria",
          ],
          [
            "assalti",
            "Dice che gli assalti costavano moltissimi morti per pochi chilometri",
          ],
          ["traumi", "Ricorda i disturbi nervosi dei soldati"],
        ]
      ),
    ],
    lesson: [
      "Nell’estate del 1914 quasi tutti pensano a una guerra breve. Molti giovani partono volontari, con entusiasmo. Anche gran parte dei partiti socialisti europei sostiene il proprio governo. È l’illusione della guerra lampo, cioè di una guerra vinta in poche settimane.",
      "La Germania non vuole combattere su due fronti insieme. Segue il piano Schlieffen: battere subito la Francia passando dal Belgio, poi rivolgersi contro la Russia. Ma i belgi resistono e rallentano l’avanzata. I tedeschi arrivano vicino a Parigi. Nel settembre 1914 francesi e britannici li fermano nella battaglia della Marna.",
      "Il piano è fallito. Sul fronte occidentale la guerra di movimento diventa guerra di posizione. I due eserciti scavano trincee, cioè lunghi fossati protetti da filo spinato. Il fronte resta quasi fermo per anni. Le mitragliatrici e l’artiglieria uccidono chi esce allo scoperto.",
      "La vita in trincea è durissima: fango, freddo, topi, pidocchi, cadaveri vicini. Si diffondono malattie come il tifo. I bombardamenti continui provocano in molti soldati gravi disturbi nervosi. Gli assalti costano migliaia di morti per pochi chilometri di terreno.",
      "È una guerra nuova, di massa e industriale. In tutto vengono chiamati alle armi più di 60 milioni di uomini. Compaiono armi nuove: i gas, usati per la prima volta dai tedeschi a Ypres, in Belgio, nel 1915, poi i carri armati, gli aerei, i sommergibili.",
      "Nel 1916 due battaglie durano mesi. A Verdun i tedeschi attaccano e i francesi resistono: Verdun diventa il simbolo della resistenza francese. Sul fiume Somme attaccano i britannici. Le due battaglie fanno centinaia di migliaia di vittime e non cambiano il fronte.",
    ],
    title: "L’illusione della guerra lampo e la guerra di trincea",
    unit,
  }),
  topic({
    after: ["s03.sarajevo"],
    id: "s03.intervento",
    items: [
      recall(
        "s03.intervento.salandra",
        "Chi guidava il governo italiano che nel 1914 dichiarò la neutralità?",
        "Antonio Salandra",
        ["Salandra"]
      ),
      recall(
        "s03.intervento.triplice",
        "Come si chiamava l’alleanza difensiva che legava l’Italia a Germania e Austria-Ungheria?",
        "Triplice alleanza",
        ["la Triplice alleanza", "Triplice", "la Triplice"]
      ),
      recall(
        "s03.intervento.patto",
        "Come si chiama l’accordo segreto firmato dall’Italia con l’Intesa il 26 aprile 1915?",
        "Patto di Londra",
        [
          "il patto di Londra",
          "patto segreto di Londra",
          "il patto segreto di Londra",
          "trattato di Londra",
          "il trattato di Londra",
        ]
      ),
      recall(
        "s03.intervento.data",
        "In quale giorno l’Italia entrò in guerra?",
        "24 maggio 1915",
        [
          "il 24 maggio 1915",
          "24 maggio del 1915",
          "24 maggio",
          "il 24 maggio",
          "24/5/1915",
          "24/05/1915",
        ]
      ),
      recall(
        "s03.intervento.dannunzio",
        "Quale poeta guidò le manifestazioni interventiste delle «radiose giornate di maggio»?",
        "Gabriele D’Annunzio",
        ["D’Annunzio", "Gabriele Dannunzio", "Dannunzio"]
      ),
      recall(
        "s03.intervento.popolo",
        "Quale giornale interventista fondò Mussolini nel novembre 1914, dopo aver lasciato la direzione dell’«Avanti!»?",
        "Il Popolo d’Italia",
        ["Popolo d’Italia", "«Il Popolo d’Italia»"]
      ),
      explain(
        "s03.intervento.schieramenti",
        "Chi erano gli interventisti e chi i neutralisti in Italia?",
        "Gli interventisti volevano la guerra contro l’Austria. Erano i nazionalisti, che sognavano un’Italia grande potenza, gli interventisti democratici come Bissolati e Salvemini, che volevano liberare Trento e Trieste, e i liberali conservatori di Salandra e Sonnino. I neutralisti volevano restare fuori. Erano i liberali di Giolitti, convinti che l’Italia fosse impreparata e potesse ottenere molto trattando, i cattolici e i socialisti. I neutralisti erano la maggioranza in Parlamento, ma gli interventisti dominavano le piazze e i giornali.",
        [
          [
            "interventisti",
            "Nomina almeno due gruppi interventisti: nazionalisti, democratici, liberali conservatori",
          ],
          [
            "neutralisti",
            "Nomina almeno due gruppi neutralisti: giolittiani, cattolici, socialisti",
          ],
        ],
        [
          [
            "irredente",
            "Ricorda l’obiettivo delle terre irredente, Trento e Trieste",
          ],
          [
            "giolitti",
            "Spiega la posizione di Giolitti: Italia impreparata, meglio trattare",
          ],
          [
            "maggioranza",
            "Dice che i neutralisti erano maggioranza in Parlamento",
          ],
        ]
      ),
      explain(
        "s03.intervento.londra",
        "Che cosa prevedeva il patto di Londra e come l’Italia arrivò alla guerra?",
        "Il patto di Londra fu firmato il 26 aprile 1915 dal governo Salandra con Francia, Gran Bretagna e Russia. L’Italia si impegnava a entrare in guerra con l’Intesa. In cambio, in caso di vittoria, avrebbe avuto il Trentino, l’Alto Adige, Trieste, l’Istria senza Fiume e la Dalmazia settentrionale. Il patto era segreto: il Parlamento, in maggioranza neutralista, non ne sapeva nulla. A maggio le piazze interventiste e il re Vittorio Emanuele III, che respinse le dimissioni di Salandra, spinsero la Camera a cedere. Il 24 maggio 1915 l’Italia entrò in guerra.",
        [
          [
            "impegno",
            "Dice che l’Italia si impegna a entrare in guerra a fianco dell’Intesa in cambio di territori",
          ],
          [
            "segreto",
            "Dice che il patto fu firmato in segreto, senza il Parlamento",
          ],
        ],
        [
          [
            "territori",
            "Nomina almeno due territori promessi: Trentino, Alto Adige, Trieste, Istria, Dalmazia",
          ],
          [
            "re",
            "Ricorda il ruolo del re, che respinse le dimissioni di Salandra",
          ],
          ["piazze", "Ricorda le «radiose giornate di maggio»"],
        ]
      ),
    ],
    lesson: [
      "Nell’agosto 1914 il governo di Antonio Salandra dichiara l’Italia neutrale. L’Italia fa parte della Triplice alleanza con Germania e Austria-Ungheria. Ma l’alleanza è difensiva, e l’Austria non è stata attaccata. Inoltre Vienna ha dichiarato guerra senza consultare Roma.",
      "Presto il paese si divide. Gli interventisti vogliono la guerra contro l’Austria. Sono i nazionalisti, alcuni grandi industriali, gli interventisti democratici come Bissolati e Salvemini, e i liberali conservatori. Molti vogliono Trento e Trieste, le terre irredente: terre abitate da italiani ma ancora sotto l’Austria.",
      "I neutralisti vogliono restare fuori. Giolitti e i suoi liberali pensano che l’Italia sia impreparata. Credono di ottenere parte di quelle terre trattando con l’Austria. Sono contrari anche i cattolici, con papa Benedetto XV, e i socialisti. Fa eccezione Benito Mussolini, direttore del giornale socialista «Avanti!». Nell’autunno 1914 passa all’interventismo e deve lasciare il giornale. Fonda allora un suo quotidiano, «Il Popolo d’Italia», e il partito lo espelle.",
      "I neutralisti sono la maggioranza in Parlamento. Ma il governo tratta di nascosto. Il 26 aprile 1915 Salandra e il ministro degli Esteri Sonnino firmano il patto di Londra con l’Intesa. È un patto segreto. L’Italia entrerà in guerra. In cambio avrà Trentino, Alto Adige, Trieste, Istria senza Fiume e Dalmazia settentrionale.",
      "A maggio gli interventisti riempiono le piazze. Li guida con i suoi discorsi il poeta Gabriele D’Annunzio, che chiama quei giorni le «radiose giornate di maggio». Salandra si dimette, ma il re Vittorio Emanuele III respinge le dimissioni. Il Parlamento cede: il 20 maggio dà al governo i poteri per la guerra, e i socialisti votano contro. Il 24 maggio 1915 l’Italia entra in guerra contro l’Austria-Ungheria.",
    ],
    title: "L’Italia dalla neutralità al patto di Londra",
    unit,
  }),
  topic({
    after: ["s03.intervento", "s03.trincea"],
    id: "s03.fronte-italiano",
    items: [
      recall(
        "s03.fronte-italiano.cadorna",
        "Quale generale comandò l’esercito italiano dal 1915 all’autunno del 1917?",
        "Luigi Cadorna",
        ["Cadorna", "il generale Cadorna", "generale Cadorna"]
      ),
      recall(
        "s03.fronte-italiano.isonzo",
        "Lungo quale fiume Cadorna lanciò undici offensive tra il 1915 e il 1917?",
        "Isonzo",
        ["l’Isonzo", "fiume Isonzo", "sull’Isonzo"]
      ),
      recall(
        "s03.fronte-italiano.strafexpedition",
        "Come si chiama, in tedesco, la «spedizione punitiva» lanciata dagli austriaci nel maggio 1916?",
        "Strafexpedition",
        ["la Strafexpedition"]
      ),
      explain(
        "s03.fronte-italiano.stallo",
        "Come si combatté sul fronte italiano tra il 1915 e il 1916 e con quali risultati?",
        "L’Italia entrò in guerra con un esercito numeroso ma male armato. Il fronte correva sulle Alpi, sul Carso e lungo l’Isonzo, e anche qui si combatté una guerra di trincea. Il generale Cadorna lanciò una serie di offensive sull’Isonzo per arrivare a Trieste: furono undici tra il 1915 e il 1917. Costarono centinaia di migliaia di morti e feriti senza risultati decisivi. Nel maggio 1916 gli austriaci attaccarono in Trentino con la Strafexpedition, ma furono fermati sull’altopiano di Asiago. Il fronte restò quindi quasi fermo.",
        [
          [
            "offensive",
            "Dice che Cadorna lanciò ripetute offensive sull’Isonzo",
          ],
          [
            "risultati",
            "Dice che costarono perdite enormi senza risultati decisivi: il fronte restò quasi fermo",
          ],
        ],
        [
          ["trincea", "Dice che anche in Italia fu guerra di trincea"],
          [
            "strafexpedition",
            "Ricorda la Strafexpedition austriaca del 1916, fermata dagli italiani",
          ],
          ["esercito", "Dice che l’esercito italiano era male armato"],
          ["trieste", "Indica Trieste come obiettivo delle offensive"],
        ]
      ),
    ],
    lesson: [
      "L’Italia entra in guerra con un esercito numeroso ma male armato: mancano cannoni e mitragliatrici. Il fronte corre sulle Alpi, sul Carso e lungo il fiume Isonzo. Anche qui è guerra di trincea, spesso in alta montagna.",
      "Il comandante è il generale Luigi Cadorna. Tra il 1915 e il 1917 lancia undici offensive sull’Isonzo per arrivare a Trieste. Costano centinaia di migliaia di morti e feriti e non danno risultati decisivi.",
      "Nel maggio 1916 gli austriaci attaccano in Trentino con la Strafexpedition, la «spedizione punitiva» contro l’ex alleato. Gli italiani la fermano sull’altopiano di Asiago.",
      "Dopo due anni il fronte italiano è quasi fermo, come quello occidentale. La svolta arriva nell’autunno del 1917, con la battaglia di Caporetto.",
    ],
    title: "Il fronte italiano: l’Isonzo e la Strafexpedition",
    unit,
  }),
  topic({
    after: ["s03.trincea"],
    id: "s03.soldati",
    items: [
      recall(
        "s03.soldati.decimazione",
        "Come si chiama la punizione che consiste nel fucilare un soldato estratto a sorte ogni dieci?",
        "Decimazione",
        ["la decimazione"]
      ),
      recall(
        "s03.soldati.ammutinamento",
        "Come si chiama la ribellione collettiva dei soldati agli ordini dei superiori?",
        "Ammutinamento",
        ["l’ammutinamento", "ammutinamenti", "gli ammutinamenti"]
      ),
      recall(
        "s03.soldati.diserzione",
        "Come si chiama il reato del soldato che abbandona il proprio reparto?",
        "Diserzione",
        ["la diserzione", "diserzioni", "le diserzioni"]
      ),
      recall(
        "s03.soldati.anno",
        "In quale anno ci furono gli ammutinamenti più gravi, negli eserciti russo e francese?",
        "1917",
        ["nel 1917"]
      ),
      recall(
        "s03.soldati.stato-maggiore",
        "Come si chiama l’insieme degli ufficiali di vertice che comandano le forze armate di un paese?",
        "Stato maggiore",
        ["lo Stato maggiore", "Stati maggiori", "gli Stati maggiori"]
      ),
      recall(
        "s03.soldati.cadorna",
        "Quale generale italiano applicò la decimazione ai reparti che avevano disobbedito?",
        "Luigi Cadorna",
        ["Cadorna", "il generale Cadorna", "generale Cadorna"]
      ),
      explain(
        "s03.soldati.reazione",
        "Come reagirono i soldati alla guerra di trincea e come risposero gli Stati maggiori?",
        "Dopo anni di trincea e di assalti inutili molti soldati non volevano più combattere. Alcuni disertavano o si ferivano da soli per lasciare il fronte. Nel 1917 ci furono veri ammutinamenti: i soldati russi rifiutarono in massa di combattere e in Francia interi reparti non andarono all’attacco. Gli Stati maggiori temevano una rivoluzione e risposero con una repressione durissima: tribunali militari e fucilazioni. In Italia Cadorna usò la decimazione, cioè la fucilazione di un soldato su dieci estratto a sorte nei reparti ribelli. Solo più tardi alcuni comandanti, come Pétain in Francia e Diaz in Italia, migliorarono anche le condizioni dei soldati.",
        [
          [
            "rifiuto",
            "Dice che i soldati reagiscono con diserzioni, ribellioni o ammutinamenti",
          ],
          [
            "repressione",
            "Dice che gli Stati maggiori rispondono con fucilazioni o con la decimazione",
          ],
        ],
        [
          ["anno", "Colloca gli ammutinamenti più gravi nel 1917"],
          ["esempi", "Cita l’esercito russo o quello francese"],
          ["cadorna", "Collega la decimazione a Cadorna"],
          [
            "paura",
            "Spiega che i comandi temevano che le rivolte portassero alla rivoluzione",
          ],
          [
            "concessioni",
            "Ricorda che Pétain o Diaz migliorarono anche le condizioni dei soldati",
          ],
        ]
      ),
      explain(
        "s03.soldati.cause",
        "Perché nel 1917 molti soldati smisero di obbedire agli ordini?",
        "I soldati erano sfiniti da quasi tre anni di trincea, tra fango, freddo, malattie e bombardamenti. Gli Stati maggiori continuavano a ordinare grandi offensive, convinti che un attacco in forze dovesse riuscire. Volevano logorare il nemico, cioè consumarlo fino a farlo crollare, e davano poco peso alle perdite dei propri uomini. Ma gli assalti costavano migliaia di morti e non spostavano il fronte. I soldati capirono di morire senza risultato e in molti rifiutarono di attaccare ancora.",
        [
          [
            "offensive",
            "Dice che i comandi continuavano a ordinare offensive con perdite enormi e senza risultati",
          ],
          [
            "sfinimento",
            "Dice che i soldati erano sfiniti dagli anni di vita in trincea",
          ],
        ],
        [
          [
            "logoramento",
            "Spiega la strategia del logoramento: consumare il nemico fino a farlo crollare",
          ],
          [
            "perdite",
            "Dice che per gli Stati maggiori le perdite dei propri uomini contavano poco",
          ],
        ]
      ),
    ],
    lesson: [
      "Gli Stati maggiori sono gli ufficiali di vertice che comandano gli eserciti. Per anni ordinano grandi offensive, convinti che un attacco in forze debba riuscire. Lo scopo è logorare il nemico, cioè consumarlo fino a farlo crollare. Le perdite dei propri uomini contano poco.",
      "Ma gli assalti costano migliaia di morti e non spostano il fronte. I soldati, sfiniti da anni di trincea, reagiscono. Alcuni scelgono la diserzione, cioè abbandonano il reparto. Altri si feriscono da soli per essere mandati via dal fronte. Poi arrivano gli ammutinamenti, le ribellioni collettive agli ordini.",
      "L’anno più grave è il 1917. I soldati russi rifiutano in massa di combattere. Nell’esercito francese interi reparti non eseguono l’ordine di attaccare.",
      "I comandi temono che la ribellione diventi rivoluzione. Il primo provvedimento è una repressione durissima: tribunali militari e fucilazioni. In Italia il generale Luigi Cadorna accusa i soldati di codardia e applica la decimazione. Nei reparti che hanno disobbedito si fucila un uomo ogni dieci, estratto a sorte.",
      "La paura però non basta a far combattere. Per questo alcuni comandanti cambiano metodo. In Francia il generale Pétain punisce i ribelli, ma concede anche più licenze e cibo migliore. In Italia lo stesso farà il generale Diaz, che sostituisce Cadorna alla fine del 1917. In Russia invece la ribellione dei soldati si unisce alla rivoluzione.",
    ],
    title: "La reazione dei soldati e i provvedimenti degli Stati maggiori",
    unit,
  }),
  topic({
    after: ["s03.trincea"],
    id: "s03.fronte-interno",
    items: [
      recall(
        "s03.fronte-interno.termine",
        "Con quale espressione si indica lo sforzo dei civili e dell’economia per sostenere la guerra?",
        "Fronte interno",
        ["il fronte interno"]
      ),
      recall(
        "s03.fronte-interno.donne",
        "Chi sostituì nelle fabbriche gli uomini partiti per il fronte?",
        "Le donne",
        ["donne", "dalle donne", "le lavoratrici"]
      ),
      recall(
        "s03.fronte-interno.razionamento",
        "Come si chiama la distribuzione limitata e controllata di cibo e beni necessari in tempo di guerra?",
        "Razionamento",
        ["il razionamento"]
      ),
      recall(
        "s03.fronte-interno.torino",
        "In quale città italiana scoppiò nell’agosto 1917 una rivolta per il pane e contro la guerra?",
        "Torino",
        ["a Torino"]
      ),
      recall(
        "s03.fronte-interno.propaganda",
        "Come si chiama l’insieme di manifesti, giornali e discorsi usati dai governi per convincere la popolazione a sostenere la guerra?",
        "Propaganda",
        ["la propaganda", "propaganda di guerra"]
      ),
      explain(
        "s03.fronte-interno.cosa",
        "Che cos’è il fronte interno e come cambia la vita dei civili?",
        "Il fronte interno è la parte del paese che non combatte ma lavora per la guerra. Lo Stato dirige l’economia: decide che cosa produrre, controlla i prezzi, compra armi e munizioni dalle grandi industrie. Nelle fabbriche vale una disciplina quasi militare e le donne prendono il posto degli uomini. I civili comprano prestiti di guerra, subiscono il razionamento del cibo e le requisizioni. La propaganda e la censura servono a tenere alto il morale e a far tacere chi protesta.",
        [
          [
            "definizione",
            "Dice che anche i civili e l’economia sono mobilitati per sostenere la guerra",
          ],
          [
            "stato",
            "Dice che lo Stato interviene nell’economia o controlla la società con propaganda e censura",
          ],
        ],
        [
          ["donne", "Ricorda il lavoro delle donne al posto degli uomini"],
          ["razionamento", "Ricorda il razionamento o i prestiti di guerra"],
          ["industria", "Dice che la grande industria cresce con le commesse"],
        ]
      ),
      explain(
        "s03.fronte-interno.proteste",
        "Perché nel 1917 crescono le proteste sul fronte interno?",
        "Dopo tre anni di guerra la popolazione è stremata. Quasi ogni famiglia ha un morto o un ferito. Nelle fabbriche gli orari sono pesantissimi. I prezzi salgono e il cibo scarseggia, soprattutto in Germania, Austria-Ungheria e Russia, isolate dal blocco navale o dalla geografia. Nel 1917 scoppiano scioperi e rivolte in tutta Europa. In Italia la più grave è a Torino, in agosto: operai e donne protestano per il pane e contro la guerra. I governi rispondono con la polizia e l’esercito.",
        [
          [
            "cause",
            "Indica almeno una causa: lutti, fame, prezzi alti, orari di lavoro pesanti",
          ],
          [
            "rivolte",
            "Dice che nel 1917 ci sono scioperi e rivolte, repressi dai governi",
          ],
        ],
        [
          ["torino", "Cita la rivolta di Torino dell’agosto 1917"],
          ["blocco", "Ricorda il blocco navale contro gli Imperi centrali"],
        ]
      ),
    ],
    lesson: [
      "La guerra non si combatte solo in trincea. Dietro i soldati c’è il fronte interno: l’economia e i civili che lavorano per la guerra. Vince chi produce più armi e resiste più a lungo.",
      "Lo Stato prende il controllo dell’economia. Decide che cosa devono produrre le fabbriche, fissa i prezzi delle materie prime e diventa il primo cliente delle grandi industrie. Crescono la siderurgia, la meccanica e la chimica. Gli operai lavorano con una disciplina quasi militare.",
      "Milioni di uomini sono al fronte. Li sostituiscono le donne: nelle fabbriche di munizioni, sui tram, negli uffici, negli ospedali. È un passo importante verso l’emancipazione femminile, anche se sono pagate meno degli uomini.",
      "Ai civili si chiedono sacrifici. Devono comprare i prestiti di guerra, cioè titoli con cui lo Stato si finanzia. Arrivano il razionamento, cioè la distribuzione limitata del cibo, e le requisizioni dei prodotti agricoli. La propaganda descrive il nemico come un mostro. La censura controlla i giornali e le lettere dei soldati. Chi critica la guerra è trattato da traditore.",
      "Nel 1917 la stanchezza esplode. I prezzi salgono e il pane manca. Il blocco navale britannico affama la Germania e l’Austria-Ungheria. In molti paesi ci sono scioperi e rivolte. In Italia la più grave scoppia a Torino nell’agosto 1917. Operai e donne protestano per il pane e contro la guerra. L’esercito reprime la rivolta e i morti sono decine.",
    ],
    title: "Il fronte interno",
    unit,
  }),
  topic({
    after: ["s03.trincea"],
    id: "s03.svolta",
    items: [
      recall(
        "s03.svolta.anno",
        "In quale anno gli Stati Uniti entrarono in guerra?",
        "1917",
        ["nel 1917"]
      ),
      recall(
        "s03.svolta.wilson",
        "Chi era il presidente degli Stati Uniti che decise l’intervento in guerra?",
        "Woodrow Wilson",
        ["Wilson", "Thomas Woodrow Wilson"]
      ),
      recall(
        "s03.svolta.sottomarina",
        "Quale tipo di guerra, condotta dai tedeschi contro tutte le navi, spinse gli Stati Uniti a intervenire?",
        "Guerra sottomarina",
        [
          "la guerra sottomarina",
          "guerra sottomarina indiscriminata",
          "la guerra sottomarina indiscriminata",
          "guerra sottomarina illimitata",
          "la guerra sottomarina illimitata",
          "guerra sottomarina totale",
          "guerra dei sommergibili",
          "la guerra dei sommergibili",
        ]
      ),
      recall(
        "s03.svolta.lusitania",
        "Come si chiamava il transatlantico britannico affondato da un sommergibile tedesco nel 1915, con più di mille morti?",
        "Lusitania",
        ["il Lusitania", "la Lusitania", "RMS Lusitania"]
      ),
      recall(
        "s03.svolta.lenin",
        "Chi guidava i bolscevichi, che presero il potere in Russia nel 1917 e vollero subito la pace?",
        "Lenin",
        ["Vladimir Lenin", "Vladimir Il’ič Lenin", "Vladimir Ilic Lenin"]
      ),
      recall(
        "s03.svolta.brest",
        "Con quale trattato la Russia uscì dalla guerra nel marzo 1918?",
        "Trattato di Brest-Litovsk",
        [
          "il trattato di Brest-Litovsk",
          "Brest-Litovsk",
          "pace di Brest-Litovsk",
          "la pace di Brest-Litovsk",
          "Brest Litovsk",
          "trattato di Brest Litovsk",
        ]
      ),
      recall(
        "s03.svolta.brest-anno",
        "In quale anno fu firmato il trattato di Brest-Litovsk?",
        "1918",
        ["nel 1918"]
      ),
      explain(
        "s03.svolta.usa",
        "Perché gli Stati Uniti entrarono in guerra e che peso ebbe il loro intervento?",
        "Gli Stati Uniti entrarono in guerra contro la Germania il 6 aprile 1917, con il presidente Wilson. La causa immediata fu la guerra sottomarina tedesca, che affondava anche le navi mercantili americane dirette in Gran Bretagna. C’era anche un interesse economico: gli americani vendevano armi e merci all’Intesa e le avevano fatto grandi prestiti. L’intervento fu decisivo. Portò soldati freschi, industria e denaro, e compensò l’uscita della Russia.",
        [
          [
            "sottomarini",
            "Dice che la causa fu la guerra sottomarina tedesca contro le navi americane",
          ],
          [
            "decisivo",
            "Dice che l’intervento fu decisivo per la vittoria dell’Intesa",
          ],
        ],
        [
          ["data", "Colloca l’intervento nell’aprile 1917"],
          ["economia", "Ricorda gli interessi economici: commerci e prestiti"],
          ["russia", "Dice che compensò l’uscita della Russia"],
        ]
      ),
      explain(
        "s03.svolta.russia",
        "Come e con quali conseguenze la Russia uscì dalla guerra?",
        "Nel 1917 in Russia scoppiarono due rivoluzioni. La prima fece cadere lo zar, la seconda portò al potere i bolscevichi di Lenin, che volevano subito la pace. Il 3 marzo 1918 la Russia firmò con gli Imperi centrali il trattato di Brest-Litovsk. Fu una pace molto dura: perse territori enormi, tra cui Polonia, Ucraina, paesi baltici e Finlandia. Già dall’autunno 1917 Germania e Austria poterono spostare truppe sugli altri fronti. Ne vennero Caporetto, nell’ottobre 1917, e le ultime offensive tedesche in Francia, nel 1918.",
        [
          [
            "pace",
            "Dice che la Russia esce dalla guerra con la pace di Brest-Litovsk, nel 1918",
          ],
          [
            "truppe",
            "Dice che gli Imperi centrali possono spostare le truppe sugli altri fronti",
          ],
        ],
        [
          ["rivoluzione", "Collega l’uscita alla rivoluzione e a Lenin"],
          ["perdite", "Ricorda le grandi perdite di territorio"],
          ["caporetto", "Collega il fatto a Caporetto"],
        ]
      ),
    ],
    lesson: [
      "Il 1917 è l’anno della svolta. Gli eserciti sono logorati e i civili protestano. Due fatti cambiano l’equilibrio: entrano in guerra gli Stati Uniti ed esce la Russia.",
      "Sul mare la flotta britannica blocca i rifornimenti alla Germania. I tedeschi rispondono con i sommergibili. Già nel 1915 ne affonda uno il transatlantico britannico Lusitania: muoiono più di mille persone, tra cui molti americani. Dal 1917 la Germania fa la guerra sottomarina contro tutte le navi, anche mercantili e di paesi neutrali. Vengono colpite anche navi americane che commerciano con la Gran Bretagna.",
      "Il 6 aprile 1917 gli Stati Uniti dichiarano guerra alla Germania. Il presidente è Woodrow Wilson. Contano anche gli interessi economici: gli americani vendono armi e merci all’Intesa e le hanno prestato molto denaro. Gli Stati Uniti sono la prima potenza industriale del mondo. Portano soldati freschi, materiali e denaro.",
      "In Russia la guerra provoca due rivoluzioni nel 1917. La prima fa cadere lo zar. La seconda porta al potere i bolscevichi di Lenin, che vogliono subito la pace. Il 3 marzo 1918 la Russia firma con gli Imperi centrali il trattato di Brest-Litovsk. Perde territori enormi: Polonia, Ucraina, paesi baltici, Finlandia.",
      "Già dall’autunno 1917 il fronte orientale è quasi fermo. Germania e Austria-Ungheria spostano truppe in Italia, dove nell’ottobre 1917 sfondano a Caporetto. Nel 1918, dopo la pace, i tedeschi le portano in Francia. Ma l’arrivo degli americani pesa di più. Il tempo ora lavora per l’Intesa.",
    ],
    title: "1917: l’intervento degli Stati Uniti e l’uscita della Russia",
    unit,
  }),
  topic({
    after: ["s03.fronte-italiano", "s03.svolta"],
    id: "s03.caporetto",
    items: [
      recall(
        "s03.fronte-italiano.caporetto",
        "In quale battaglia dell’ottobre 1917 l’esercito italiano subì la sua sconfitta più grave?",
        "Caporetto",
        ["la battaglia di Caporetto", "battaglia di Caporetto", "a Caporetto"]
      ),
      recall(
        "s03.fronte-italiano.diaz",
        "Quale generale sostituì Cadorna dopo Caporetto?",
        "Armando Diaz",
        ["Diaz", "il generale Diaz", "generale Diaz"]
      ),
      recall(
        "s03.fronte-italiano.piave",
        "Su quale fiume si fermò la ritirata italiana dopo Caporetto?",
        "Piave",
        ["il Piave", "fiume Piave", "sul Piave"]
      ),
      recall(
        "s03.fronte-italiano.vittorio-veneto",
        "Con quale battaglia, tra ottobre e novembre 1918, l’Italia sconfisse l’Austria-Ungheria?",
        "Vittorio Veneto",
        [
          "battaglia di Vittorio Veneto",
          "la battaglia di Vittorio Veneto",
          "a Vittorio Veneto",
        ]
      ),
      recall(
        "s03.fronte-italiano.villa-giusti",
        "Come si chiama la villa vicino a Padova dove il 3 novembre 1918 fu firmato l’armistizio tra Italia e Austria-Ungheria?",
        "Villa Giusti",
        ["a Villa Giusti", "Giusti", "armistizio di Villa Giusti"]
      ),
      explain(
        "s03.fronte-italiano.caporetto-perche",
        "Che cosa accadde a Caporetto e quali conseguenze ebbe?",
        "Il 24 ottobre 1917 austriaci e tedeschi sfondarono il fronte italiano a Caporetto, sull’Isonzo. Poterono farlo anche perché la Russia, in piena rivoluzione, stava uscendo dalla guerra e sul fronte russo servivano meno truppe. L’esercito italiano si ritirò nel caos per oltre cento chilometri e circa 300 000 soldati furono fatti prigionieri. Il nemico occupò il Friuli e parte del Veneto, fino al Piave. Cadorna diede la colpa ai soldati e fu sostituito da Diaz. Il governo passò a Orlando. Da quel momento la guerra diventò difesa del territorio nazionale e il paese si unì.",
        [
          [
            "sfondamento",
            "Dice che austriaci e tedeschi sfondano il fronte e gli italiani si ritirano fino al Piave",
          ],
          [
            "cambio",
            "Dice che Cadorna è sostituito da Diaz o che la guerra diventa difesa del territorio nazionale",
          ],
        ],
        [
          ["data", "Colloca la battaglia nell’ottobre 1917"],
          [
            "russia",
            "Collega l’offensiva alle truppe liberate dal fronte russo",
          ],
          ["prigionieri", "Ricorda i circa 300 000 prigionieri"],
          ["orlando", "Ricorda il nuovo governo di Orlando"],
        ]
      ),
      explain(
        "s03.fronte-italiano.vittoria",
        "Come l’Italia passò dalla sconfitta di Caporetto alla vittoria?",
        "Dopo Caporetto l’esercito si fermò sul Piave. Il nuovo comandante Diaz trattò i soldati in modo più umano. Il governo promise la terra ai contadini alla fine della guerra. L’industria fornì più cannoni e furono chiamati i ragazzi del ’99, cioè i diciottenni. Nell’estate del 1918 l’attacco austriaco sul Piave fu respinto. A fine ottobre gli italiani attaccarono e vinsero a Vittorio Veneto. L’Impero austro-ungarico si stava sfasciando. Il 3 novembre firmò l’armistizio di Villa Giusti e il 4 novembre 1918 la guerra sul fronte italiano finì.",
        [
          [
            "piave",
            "Dice che l’esercito resiste sul Piave e respinge l’attacco austriaco",
          ],
          [
            "veneto",
            "Dice che la vittoria arriva con la battaglia di Vittorio Veneto, nell’autunno 1918",
          ],
        ],
        [
          ["diaz", "Ricorda i metodi più umani di Diaz"],
          ["terra", "Ricorda la promessa della terra ai contadini"],
          ["novantanove", "Ricorda i ragazzi del ’99"],
          [
            "armistizio",
            "Ricorda l’armistizio di Villa Giusti o la data del 4 novembre 1918",
          ],
        ]
      ),
    ],
    lesson: [
      "Per due anni il fronte italiano resta quasi fermo: gli attacchi italiani sull’Isonzo non sfondano. Nell’autunno del 1917 tutto cambia.",
      "Nel 1917 in Russia scoppia la rivoluzione e l’esercito russo smette quasi di combattere. Austriaci e tedeschi possono così spostare truppe sul fronte italiano. Il 24 ottobre 1917 sfondano a Caporetto, sul fiume Isonzo. È un disastro: circa 300 000 soldati italiani sono fatti prigionieri. Gli altri si ritirano nel caos per oltre cento chilometri. Il nemico occupa il Friuli e parte del Veneto.",
      "La ritirata si ferma sul fiume Piave. Il comandante italiano, il generale Luigi Cadorna, dà la colpa alla viltà dei soldati e viene sostituito da Armando Diaz, più attento alle condizioni delle truppe. Capo del governo diventa Vittorio Emanuele Orlando. Ora si combatte per liberare il territorio nazionale, e anche chi era contrario alla guerra sostiene l’esercito.",
      "Il governo promette la terra ai contadini a guerra finita. Arrivano più cannoni e i «ragazzi del ’99», i diciottenni appena chiamati.",
      "Nell’estate del 1918 l’attacco austriaco sul Piave fallisce. A fine ottobre gli italiani attaccano e vincono a Vittorio Veneto. Entrano a Trento e a Trieste. Il 3 novembre l’Austria-Ungheria firma l’armistizio a Villa Giusti, vicino a Padova. Entra in vigore il 4 novembre 1918: la guerra contro l’Austria è finita.",
    ],
    title: "Da Caporetto a Vittorio Veneto",
    unit,
  }),
  topic({
    after: ["s03.svolta", "s03.caporetto"],
    id: "s03.fine",
    items: [
      recall(
        "s03.fine.armistizio",
        "In quale giorno la Germania firmò l’armistizio che chiuse la guerra?",
        "11 novembre 1918",
        [
          "l’11 novembre 1918",
          "11 novembre del 1918",
          "11 novembre",
          "l’11 novembre",
          "11/11/1918",
        ]
      ),
      recall(
        "s03.fine.kaiser",
        "Quale imperatore tedesco fuggì in Olanda nel novembre 1918?",
        "Guglielmo II",
        [
          "Guglielmo secondo",
          "Guglielmo 2",
          "il Kaiser Guglielmo II",
          "Kaiser Guglielmo II",
          "l’imperatore Guglielmo II",
          "imperatore Guglielmo II",
          "Guglielmo II di Germania",
        ]
      ),
      recall(
        "s03.fine.papa",
        "Quale papa definì la guerra una «inutile strage»?",
        "Benedetto XV",
        [
          "papa Benedetto XV",
          "Benedetto quindicesimo",
          "papa Benedetto quindicesimo",
          "Benedetto 15",
        ]
      ),
      recall(
        "s03.fine.spagnola",
        "Come fu chiamata l’epidemia di influenza che colpì il mondo tra il 1918 e il 1920?",
        "Spagnola",
        [
          "la Spagnola",
          "influenza spagnola",
          "l’influenza spagnola",
          "febbre spagnola",
        ]
      ),
      recall(
        "s03.fine.compiegne",
        "In quale località francese fu firmato, in un vagone ferroviario, l’armistizio dell’11 novembre 1918?",
        "Compiègne",
        ["a Compiègne", "Rethondes", "a Rethondes", "foresta di Compiègne"]
      ),
      recall(
        "s03.fine.pandemia",
        "Come si chiama un’epidemia che si diffonde rapidamente in gran parte del mondo?",
        "Pandemia",
        ["una pandemia", "la pandemia"]
      ),
      explain(
        "s03.fine.crollo",
        "Come finì la guerra nel 1918?",
        "Nella primavera del 1918 la Germania tentò le ultime grandi offensive in Francia, con le truppe arrivate dal fronte russo. All’inizio avanzò, poi fu fermata. Gli Alleati, rafforzati dagli americani, contrattaccarono in estate e i tedeschi dovettero ritirarsi. In autunno gli alleati della Germania cedettero: l’Impero ottomano si arrese e l’Austria-Ungheria, sconfitta a Vittorio Veneto, firmò l’armistizio di Villa Giusti, in vigore dal 4 novembre. In Germania scoppiò la rivolta, Guglielmo II fuggì e nacque la repubblica. L’11 novembre 1918 il nuovo governo firmò l’armistizio a Compiègne.",
        [
          [
            "offensive",
            "Dice che le ultime offensive tedesche falliscono e gli Alleati contrattaccano con l’aiuto americano",
          ],
          [
            "armistizio",
            "Dice che la Germania firma l’armistizio nel novembre 1918",
          ],
        ],
        [
          [
            "austria",
            "Ricorda la resa dell’Austria-Ungheria all’inizio di novembre (armistizio di Villa Giusti, in vigore dal 4)",
          ],
          [
            "repubblica",
            "Ricorda la fuga di Guglielmo II e la nascita della repubblica",
          ],
          ["data", "Dà la data esatta: 11 novembre 1918"],
        ]
      ),
      explain(
        "s03.fine.strage",
        "Perché la Prima guerra mondiale è ricordata come una «inutile strage»? Quali sono le sue cifre?",
        "L’espressione è di papa Benedetto XV, che nel 1917 chiese ai governi di fermare la guerra. Le cifre gli danno ragione. Furono mobilitati più di 60 milioni di uomini. I soldati morti furono circa 10 milioni; contando anche i civili, alcuni libri arrivano a circa 13 milioni di morti. A questi si aggiungono oltre 20 milioni di feriti e mutilati. Per anni si morì in assalti che spostavano il fronte di pochi chilometri. Alla fine arrivò anche la Spagnola, un’influenza che secondo molte stime uccise circa 50 milioni di persone nel mondo.",
        [
          ["papa", "Attribuisce l’espressione a papa Benedetto XV"],
          [
            "cifre",
            "Dà un ordine di grandezza dei morti: circa 10 milioni di soldati, o 10-13 milioni in tutto",
          ],
        ],
        [
          ["mobilitati", "Ricorda gli oltre 60 milioni di mobilitati"],
          ["mutilati", "Ricorda feriti e mutilati"],
          ["spagnola", "Collega alla guerra l’epidemia di Spagnola"],
          [
            "inutile",
            "Spiega perché inutile: enormi perdite per risultati minimi",
          ],
        ]
      ),
      explain(
        "s03.fine.epidemia",
        "Che cosa fu la Spagnola e perché si diffuse così in fretta?",
        "Fu una pandemia di influenza molto aggressiva, scoppiata nel 1918 e durata fino al 1920. Provocava gravi malattie dei polmoni e colpiva soprattutto i giovani. Il nome viene dalla Spagna, paese neutrale: lì i giornali non erano censurati e ne parlarono per primi, ma il virus non nacque in Spagna. La guerra ne favorì la diffusione: soldati deboli e malnutriti, ammassati in trincee sporche, e grandi spostamenti di uomini su treni e navi. Secondo molte stime i morti furono circa 50 milioni, più di quelli della guerra.",
        [
          [
            "cosa",
            "Dice che fu una pandemia di influenza scoppiata alla fine della guerra",
          ],
          [
            "guerra",
            "Collega la diffusione alla guerra: soldati debilitati, affollamento o spostamenti di massa",
          ],
        ],
        [
          ["nome", "Spiega il nome: la stampa spagnola non era censurata"],
          [
            "morti",
            "Ricorda le decine di milioni di morti (circa 50 secondo molte stime)",
          ],
          ["giovani", "Dice che colpì soprattutto i giovani"],
        ]
      ),
    ],
    lesson: [
      "Nella primavera del 1918 la Germania gioca l’ultima carta. Con le truppe arrivate dal fronte russo lancia grandi offensive in Francia. All’inizio avanza, poi viene fermata. In estate gli Alleati, rafforzati dagli americani, contrattaccano. L’esercito tedesco, affamato e sfiduciato, si ritira.",
      "In autunno gli Imperi centrali crollano uno dopo l’altro. L’Impero ottomano si arrende a fine ottobre. L’Austria-Ungheria, battuta a Vittorio Veneto, firma l’armistizio di Villa Giusti ed esce dalla guerra il 4 novembre. In Germania marinai, soldati e operai si ribellano. Il 9 novembre l’imperatore Guglielmo II fugge in Olanda e nasce la repubblica. L’11 novembre 1918 il nuovo governo firma l’armistizio a Compiègne, in Francia, in un vagone ferroviario. La guerra è finita e l’Intesa ha vinto.",
      "Il bilancio è terribile. Sono stati mobilitati più di 60 milioni di uomini. I soldati morti sono circa 10 milioni. Le cifre non sono sicure: contando anche i civili, alcuni libri arrivano a circa 13 milioni di morti. I feriti e i mutilati sono oltre 20 milioni. L’Italia ha più di 600 000 soldati morti. La sola battaglia di Verdun ha fatto più di 600 000 vittime tra morti, feriti e dispersi.",
      "Già nel 1917 papa Benedetto XV aveva chiesto ai governi di fermarsi. Aveva chiamato la guerra una «inutile strage». L’espressione è rimasta, perché per anni si è morti in massa per spostare il fronte di pochi chilometri.",
      "Negli ultimi mesi arriva un altro flagello: la Spagnola. È una pandemia di influenza, cioè un’epidemia che raggiunge tutto il mondo. Dura dal 1918 al 1920 e colpisce soprattutto i giovani. Si chiama così perché ne parlano per primi i giornali della Spagna, neutrale e senza censura. Non è nata lì. La favoriscono i soldati indeboliti, le trincee affollate e i viaggi di massa su treni e navi. Secondo le stime uccide circa 50 milioni di persone, più della guerra.",
    ],
    title: "La fine della guerra, le cifre dell’«inutile strage» e la Spagnola",
    unit,
  }),
  topic({
    after: ["s03.fine"],
    id: "s03.terrore",
    items: [
      recall(
        "s03.terrore.nome",
        "Con quale espressione si indica l’uso della violenza contro i civili, da parte dei tedeschi, per spingere i paesi nemici alla resa?",
        "Teoria del terrore",
        [
          "la teoria del terrore",
          "«teoria del terrore»",
          "strategia del terrore",
          "la strategia del terrore",
        ]
      ),
      recall(
        "s03.terrore.belgio",
        "In quale paese neutrale, invaso nell’agosto 1914, l’esercito tedesco cominciò a fucilare i civili?",
        "Belgio",
        ["il Belgio", "in Belgio"]
      ),
      recall(
        "s03.terrore.rappresaglia",
        "Come si chiama la punizione che un esercito infligge alla popolazione per vendicare un attacco subito?",
        "Rappresaglia",
        ["la rappresaglia", "rappresaglie", "le rappresaglie"]
      ),
      recall(
        "s03.terrore.parigi",
        "Quale grande città francese fu bombardata più volte da dirigibili e aerei tedeschi?",
        "Parigi",
        ["a Parigi"]
      ),
      recall(
        "s03.terrore.francia",
        "In quale paese vincitore la «teoria del terrore» fece nascere il più forte desiderio di vendetta contro i tedeschi?",
        "Francia",
        ["la Francia", "in Francia"]
      ),
      explain(
        "s03.terrore.effetti",
        "Che cosa fu la «teoria del terrore» e quali effetti ebbe?",
        "Durante la guerra i tedeschi usarono la violenza anche contro i civili dei paesi nemici. Volevano spaventare la popolazione e costringere quei paesi ad arrendersi: è la «teoria del terrore». In Belgio e nel nord della Francia fucilarono per rappresaglia migliaia di civili. Deportarono molti abitanti delle zone occupate e li costrinsero a lavorare per l’industria di guerra tedesca. Bombardarono dal cielo città lontane dal fronte, come Parigi. L’effetto fu l’opposto di quello voluto: nessun paese si arrese, e nei francesi nacque un desiderio di vendetta contro tutto il popolo tedesco. Questo aiuta a capire la pace punitiva imposta alla Germania a Versailles.",
        [
          [
            "cosa",
            "Dice che fu l’uso della violenza contro i civili per spaventare il nemico e costringerlo alla resa",
          ],
          [
            "effetto",
            "Dice che non portò alla resa ma fece nascere, soprattutto nei francesi, il desiderio di vendetta contro i tedeschi",
          ],
        ],
        [
          [
            "forme",
            "Nomina almeno due forme: fucilazioni per rappresaglia, deportazioni al lavoro forzato, bombardamenti delle città",
          ],
          ["luoghi", "Cita il Belgio, il nord della Francia o Parigi"],
          [
            "versailles",
            "Collega il desiderio di vendetta alla pace punitiva di Versailles",
          ],
        ]
      ),
      explain(
        "s03.terrore.pace",
        "Perché la «teoria del terrore» aiuta a capire la durezza della pace imposta alla Germania?",
        "Le violenze sui civili non piegarono i paesi dell’Intesa, ma lasciarono un odio profondo. I francesi avevano subito fucilazioni, deportazioni e bombardamenti, e quattro anni di occupazione nel nord del paese. Per questo non distinguevano più tra l’esercito tedesco e il popolo tedesco: volevano punire tutta la Germania. Alla conferenza di pace la Francia chiese quindi una pace punitiva, che facesse pagare i danni ai tedeschi e li lasciasse deboli. Da lì nacque il duro trattato di Versailles.",
        [
          [
            "odio",
            "Dice che le violenze sui civili fecero nascere nei francesi odio e desiderio di vendetta contro tutto il popolo tedesco",
          ],
          [
            "punitiva",
            "Dice che per questo la Francia volle una pace punitiva per la Germania",
          ],
        ],
        [
          [
            "fallimento",
            "Dice che il terrore non ottenne la resa dei paesi colpiti",
          ],
          ["versailles", "Nomina il trattato di Versailles"],
        ]
      ),
    ],
    lesson: [
      "La guerra non colpisce solo i soldati. Fin dal 1914 i tedeschi usano la violenza anche contro i civili dei paesi nemici. Lo scopo è spaventare la popolazione e costringere quei paesi ad arrendersi. Questo modo di fare la guerra è chiamato «teoria del terrore», o «strategia del terrore».",
      "Comincia nell’agosto 1914, con l’invasione del Belgio neutrale e del nord della Francia. I comandi tedeschi temono attacchi di civili armati. Rispondono con la rappresaglia, cioè una punizione che colpisce la popolazione per vendicare un attacco. In poche settimane migliaia di civili belgi e francesi sono fucilati.",
      "Poi vengono le deportazioni. Il Belgio e il nord della Francia restano occupati per quattro anni. Molti abitanti sono portati via con la forza e costretti al lavoro forzato per l’industria di guerra tedesca, anche in Germania. Le condizioni di lavoro sono molto dure.",
      "Il terrore arriva anche dal cielo. Dirigibili e aerei tedeschi bombardano più volte Parigi, lontana dal fronte. Sono bombardate anche città italiane: il libro di scuola ricorda Milano, Padova, Ancona e Taranto. In Italia a colpire sono soprattutto gli aerei e le navi dell’Austria-Ungheria, alleata della Germania.",
      "Gli effetti sono l’opposto di quelli voluti. Nessun paese si arrende per paura. La propaganda dell’Intesa racconta queste violenze e presenta i tedeschi come barbari. Soprattutto nei francesi nasce un forte desiderio di vendetta contro tutto il popolo tedesco, non solo contro il suo esercito.",
      "Questo odio pesa sulla pace. Alla conferenza di Parigi la Francia vorrà punire la Germania e farle pagare i danni. La «teoria del terrore» aiuta quindi a capire la durezza del trattato di Versailles.",
    ],
    title: "Gli effetti della «teoria del terrore» contro i civili",
    unit,
  }),
  topic({
    after: ["s03.fine", "s03.terrore"],
    id: "s03.parigi",
    items: [
      recall(
        "s03.parigi.anno",
        "In quale anno si aprì la conferenza di pace di Parigi?",
        "1919",
        ["nel 1919"]
      ),
      recall(
        "s03.parigi.punti",
        "Quanti erano i punti del programma di pace presentato da Wilson nel gennaio 1918?",
        "14",
        ["quattordici", "14 punti", "quattordici punti"]
      ),
      recall(
        "s03.parigi.autodeterminazione",
        "Come si chiama il principio secondo cui ogni popolo ha il diritto di scegliere da chi essere governato?",
        "Autodeterminazione dei popoli",
        [
          "autodeterminazione",
          "principio di autodeterminazione",
          "il principio di autodeterminazione",
          "principio di autodeterminazione dei popoli",
          "l’autodeterminazione dei popoli",
          "l’autodeterminazione",
          "diritto di autodeterminazione dei popoli",
        ]
      ),
      recall(
        "s03.parigi.societa",
        "Quale organizzazione internazionale, proposta nell’ultimo dei Quattordici punti, doveva risolvere le controversie senza guerre?",
        "Società delle Nazioni",
        ["la Società delle Nazioni", "SdN"]
      ),
      recall(
        "s03.parigi.clemenceau",
        "Chi rappresentava la Francia alla conferenza di Parigi e voleva una pace punitiva per la Germania?",
        "Georges Clemenceau",
        ["Clemenceau"]
      ),
      recall(
        "s03.parigi.orlando",
        "Chi rappresentava l’Italia alla conferenza di Parigi?",
        "Vittorio Emanuele Orlando",
        ["Orlando", "Vittorio Orlando"]
      ),
      recall(
        "s03.parigi.lloyd-george",
        "Chi rappresentava la Gran Bretagna alla conferenza di Parigi?",
        "David Lloyd George",
        ["Lloyd George", "George", "David Lloyd-George"]
      ),
      explain(
        "s03.parigi.quattordici",
        "Che cosa sono i Quattordici punti di Wilson?",
        "Sono il programma di pace che il presidente americano Wilson presentò l’8 gennaio 1918, a guerra ancora in corso. Volevano un ordine internazionale nuovo, capace di evitare altre guerre. Chiedevano la libertà di commercio e di navigazione, la fine della diplomazia segreta e la riduzione degli armamenti. Il principio più importante era l’autodeterminazione dei popoli: ogni nazione deve poter scegliere il proprio governo. L’ultimo punto proponeva la Società delle Nazioni, un’organizzazione per risolvere i contrasti tra Stati con le trattative.",
        [
          [
            "programma",
            "Dice che sono il programma di pace di Wilson, del 1918, per evitare nuove guerre",
          ],
          [
            "principi",
            "Nomina l’autodeterminazione dei popoli o la Società delle Nazioni",
          ],
        ],
        [
          ["commercio", "Ricorda la libertà di commercio"],
          [
            "societa",
            "Spiega a che cosa doveva servire la Società delle Nazioni",
          ],
          [
            "diplomazia",
            "Ricorda la fine della diplomazia segreta o la riduzione degli armamenti",
          ],
        ]
      ),
      explain(
        "s03.parigi.autodeterminazione-limiti",
        "Che cos’è il principio di autodeterminazione dei popoli e perché fu difficile applicarlo?",
        "Il principio dice che ogni popolo ha il diritto di decidere da chi essere governato e di avere un proprio Stato. Su questa base nacquero o rinacquero Stati come la Polonia e la Cecoslovacchia. Ma in Europa centrale e orientale i popoli vivevano mescolati da secoli: non si potevano tracciare confini «puliti». Ogni nuovo Stato ebbe forti minoranze, come i tedeschi in Cecoslovacchia e in Polonia. Inoltre i vincitori applicarono il principio solo quando conveniva: non valse per i tedeschi né per le colonie. Ne vennero spostamenti forzati di popolazioni e nuovi rancori.",
        [
          [
            "definizione",
            "Dice che ogni popolo ha diritto a scegliere il proprio governo o ad avere un proprio Stato",
          ],
          [
            "difficolta",
            "Dice che i popoli erano mescolati, per cui i nuovi Stati ebbero minoranze",
          ],
        ],
        [
          [
            "esempi",
            "Porta un esempio: tedeschi in Cecoslovacchia o in Polonia",
          ],
          [
            "vincitori",
            "Dice che i vincitori lo applicarono in modo parziale, secondo i propri interessi",
          ],
          ["spostamenti", "Ricorda gli spostamenti forzati di popolazioni"],
        ]
      ),
      explain(
        "s03.parigi.conferenza",
        "Chi decise la pace a Parigi e quali posizioni si scontrarono?",
        "La conferenza si aprì a Parigi nel gennaio 1919. Parteciparono solo i vincitori: gli sconfitti dovettero accettare le decisioni senza trattare. Decisero soprattutto Wilson per gli Stati Uniti, Clemenceau per la Francia e Lloyd George per la Gran Bretagna. Orlando, per l’Italia, ebbe un ruolo minore. Wilson voleva una pace giusta, non troppo dura con i vinti. La Francia voleva invece una pace punitiva, che facesse pagare la guerra alla Germania e la rendesse debole. Prevalse la linea francese.",
        [
          ["vincitori", "Dice che decisero i vincitori, senza gli sconfitti"],
          [
            "scontro",
            "Dice che alla pace giusta di Wilson si oppose la pace punitiva voluta dalla Francia",
          ],
        ],
        [
          ["nomi", "Nomina Wilson, Clemenceau e Lloyd George"],
          ["italia", "Ricorda il ruolo secondario di Orlando e dell’Italia"],
          ["esito", "Dice che prevalse la pace punitiva"],
        ]
      ),
    ],
    lesson: [
      "Già l’8 gennaio 1918, a guerra in corso, il presidente americano Wilson presenta il suo programma di pace: i Quattordici punti. Vuole un ordine nuovo, che renda impossibili altre guerre.",
      "I punti chiedono la libertà di commercio e di navigazione, la fine dei trattati segreti e la riduzione degli armamenti. Il principio centrale è l’autodeterminazione dei popoli: ogni popolo ha il diritto di scegliere da chi essere governato. L’ultimo punto propone la Società delle Nazioni. È un’organizzazione di tutti gli Stati, che deve risolvere i contrasti con le trattative e non con le armi.",
      "Nel gennaio 1919 si apre la conferenza di pace di Parigi. Ci sono solo i vincitori. Gli sconfitti non partecipano alle trattative: devono solo firmare. Decidono in tre: Wilson, il francese Georges Clemenceau e il britannico David Lloyd George. L’italiano Vittorio Emanuele Orlando conta meno.",
      "Si scontrano due idee. Wilson vuole una pace giusta, non troppo pesante per i vinti. La Francia è stata invasa e devastata, e ricorda le violenze tedesche sui civili. Vuole una pace punitiva: la Germania deve pagare e restare debole. Vince la linea francese.",
      "Anche l’autodeterminazione si rivela difficile. In nome di questo principio nascono o rinascono Stati come la Polonia e la Cecoslovacchia. Ma in Europa centrale e orientale i popoli vivono mescolati da secoli. Ogni nuovo confine lascia minoranze dalla parte «sbagliata»: molti tedeschi, per esempio, si ritrovano in Polonia e in Cecoslovacchia.",
      "I vincitori poi applicano il principio solo dove conviene: non vale per i tedeschi e non vale per le colonie. Il risultato sono nuovi rancori e spostamenti forzati di popolazioni: molte persone devono lasciare la terra dove sono sempre vissute.",
    ],
    title: "La conferenza di Parigi e i Quattordici punti di Wilson",
    unit,
  }),
  topic({
    after: ["s03.parigi"],
    id: "s03.versailles",
    items: [
      recall(
        "s03.versailles.anno",
        "In quale anno fu firmato il trattato di Versailles?",
        "1919",
        ["nel 1919"]
      ),
      recall(
        "s03.versailles.alsazia",
        "Quali due regioni la Germania restituì alla Francia con il trattato di Versailles?",
        "Alsazia e Lorena",
        [
          "l’Alsazia e la Lorena",
          "Alsazia Lorena",
          "Alsazia-Lorena",
          "l’Alsazia-Lorena",
          "Lorena e Alsazia",
          "la Lorena e l’Alsazia",
        ]
      ),
      recall(
        "s03.versailles.riparazioni",
        "Come si chiamano le somme che la Germania fu obbligata a pagare ai vincitori per i danni di guerra?",
        "Riparazioni",
        ["le riparazioni", "riparazioni di guerra", "le riparazioni di guerra"]
      ),
      recall(
        "s03.versailles.saint-germain",
        "Con quale trattato del 1919 fu regolata la pace con l’Austria?",
        "Trattato di Saint-Germain",
        [
          "il trattato di Saint-Germain",
          "Saint-Germain",
          "Saint Germain",
          "trattato di Saint Germain",
          "trattato di Saint-Germain-en-Laye",
        ]
      ),
      recall(
        "s03.versailles.jugoslavia",
        "Quale nome prese nel 1929 il Regno dei Serbi, Croati e Sloveni?",
        "Jugoslavia",
        [
          "Iugoslavia",
          "Regno di Jugoslavia",
          "Regno di Iugoslavia",
          "la Jugoslavia",
          "la Iugoslavia",
        ]
      ),
      recall(
        "s03.versailles.fiume",
        "Quale città dell’Adriatico l’Italia chiese a Parigi, anche se il patto di Londra non la prevedeva?",
        "Fiume",
        ["la città di Fiume", "città di Fiume"]
      ),
      recall(
        "s03.versailles.mutilata",
        "Con quale espressione molti italiani indicarono la delusione per i risultati della pace?",
        "Vittoria mutilata",
        ["la vittoria mutilata", "«vittoria mutilata»"]
      ),
      explain(
        "s03.versailles.clausole",
        "Che cosa impose alla Germania il trattato di Versailles?",
        "Il trattato fu firmato il 28 giugno 1919. La Germania perse territori: restituì Alsazia e Lorena alla Francia e cedette alla Polonia un corridoio fino al mar Baltico, presso Danzica, che separava la Prussia orientale dal resto del paese. Perse tutte le colonie. Dovette ridurre l’esercito a 100 000 uomini, rinunciare ai sommergibili, all’aviazione militare e a quasi tutta la flotta, e smilitarizzare la Renania. Fu obbligata a dichiararsi responsabile della guerra e a pagare enormi riparazioni. I tedeschi non poterono trattare: per questo parlarono di pace imposta e ne trassero un forte desiderio di rivincita.",
        [
          [
            "territori",
            "Nomina almeno una perdita territoriale: Alsazia e Lorena, corridoio di Danzica o colonie",
          ],
          [
            "colpa",
            "Dice che la Germania dovette dichiararsi responsabile della guerra e pagare le riparazioni",
          ],
        ],
        [
          [
            "esercito",
            "Ricorda almeno un limite militare: esercito ridotto, flotta quasi eliminata, niente aviazione, Renania smilitarizzata",
          ],
          ["data", "Colloca il trattato nel 1919"],
          [
            "rivincita",
            "Dice che il trattato fu vissuto come un’imposizione e alimentò il desiderio di rivincita",
          ],
        ]
      ),
      explain(
        "s03.versailles.austria",
        "Come finì l’Impero austro-ungarico e come nacque la Jugoslavia?",
        "Nell’autunno 1918, con la sconfitta, i popoli dell’Impero proclamarono l’indipendenza e l’Impero si dissolse. I trattati di Saint-Germain (1919) con l’Austria e del Trianon (1920) con l’Ungheria confermarono la fine. Austria e Ungheria diventarono due piccoli Stati separati. Nacque la Cecoslovacchia. Gli slavi del sud dell’Impero si unirono alla Serbia nel Regno dei Serbi, Croati e Sloveni, che dal 1929 si chiamò Jugoslavia. L’Italia ebbe Trentino, Alto Adige, Trieste e Istria, ma non la Dalmazia né Fiume. Tutti i nuovi Stati contenevano popoli diversi e forti minoranze.",
        [
          [
            "fine",
            "Dice che l’Impero si dissolve e al suo posto nascono più Stati, tra cui Austria e Ungheria separate",
          ],
          [
            "jugoslavia",
            "Dice che gli slavi del sud si uniscono alla Serbia nel Regno dei Serbi, Croati e Sloveni, poi Jugoslavia",
          ],
        ],
        [
          ["trattati", "Nomina il trattato di Saint-Germain o del Trianon"],
          ["cecoslovacchia", "Nomina la Cecoslovacchia"],
          ["italia", "Ricorda che cosa ottenne e non ottenne l’Italia"],
          [
            "minoranze",
            "Dice che i nuovi Stati erano multinazionali, con forti minoranze",
          ],
        ]
      ),
      explain(
        "s03.versailles.fallimento",
        "Perché si parla di fallimento della conferenza di Parigi e di una pace instabile? Fai un bilancio della guerra e della pace.",
        "La guerra era costata milioni di morti e aveva distrutto quattro imperi: tedesco, austro-ungarico, russo e ottomano. La pace doveva impedire nuove guerre, ma non ci riuscì. La Germania fu umiliata dal trattato di Versailles e schiacciata dalle riparazioni: ne nacque il desiderio di rivincita. Il principio di autodeterminazione fu applicato a metà, e i nuovi Stati erano deboli e pieni di minoranze scontente. L’Italia si sentì tradita per Fiume e la Dalmazia e parlò di «vittoria mutilata». La Società delle Nazioni nacque debole: non aveva un esercito e gli Stati Uniti non vi entrarono. La pace di Parigi lasciò quindi aperti i problemi da cui, vent’anni dopo, nacque la Seconda guerra mondiale.",
        [
          [
            "germania",
            "Dice che la pace punitiva umiliò la Germania e alimentò il desiderio di rivincita",
          ],
          [
            "instabile",
            "Indica almeno un altro motivo di instabilità: minoranze, Stati deboli, Società delle Nazioni debole, scontento italiano",
          ],
        ],
        [
          ["imperi", "Ricorda la fine dei quattro imperi"],
          [
            "societa",
            "Spiega la debolezza della Società delle Nazioni: nessun esercito, assenza degli Stati Uniti",
          ],
          ["italia", "Ricorda la «vittoria mutilata»"],
          ["seconda", "Collega la pace fallita alla Seconda guerra mondiale"],
          ["costi", "Ricorda il costo umano della guerra"],
        ]
      ),
    ],
    lesson: [
      "La pace è fatta di più trattati, uno per ogni paese sconfitto. Il più importante è il trattato di Versailles con la Germania, firmato il 28 giugno 1919. I tedeschi non possono discuterlo.",
      "La Germania restituisce Alsazia e Lorena alla Francia. Cede alla Polonia, tornata indipendente, un corridoio fino al mar Baltico, presso la città di Danzica. Il «corridoio di Danzica» stacca la Prussia orientale dal resto del paese. La Germania perde tutte le colonie. Può tenere solo un esercito di 100 000 uomini e poche navi, senza sommergibili e senza aviazione militare. La Renania, al confine con la Francia, è smilitarizzata: non può ospitare truppe. Deve dichiararsi responsabile della guerra e pagare enormi riparazioni, cioè risarcimenti per i danni.",
      "L’Impero austro-ungarico non esiste più. Nell’autunno 1918 i suoi popoli hanno proclamato l’indipendenza. Lo confermano il trattato di Saint-Germain con l’Austria (1919) e quello del Trianon con l’Ungheria (1920). Austria e Ungheria diventano due piccoli Stati. Nasce la Cecoslovacchia. Gli slavi del sud si uniscono alla Serbia nel Regno dei Serbi, Croati e Sloveni, che dal 1929 si chiama Jugoslavia.",
      "L’Italia ottiene Trentino, Alto Adige, Trieste e Istria. Non ottiene la Dalmazia, promessa dal patto di Londra, né la città di Fiume, che il patto non prevedeva. Molti italiani parlano di «vittoria mutilata». Anche l’Impero ottomano viene smembrato; dalle sue rovine nasce nel 1923 la Turchia. In tutto scompaiono quattro imperi: tedesco, austro-ungarico, russo e ottomano.",
      "La pace è instabile. La Germania è umiliata e sogna la rivincita. I nuovi Stati sono deboli e pieni di minoranze. La Società delle Nazioni nasce senza un esercito, e gli Stati Uniti non vi entrano. Tornano all’isolazionismo, cioè a tenersi fuori dai problemi europei. Per questo si parla di fallimento della conferenza di Parigi. I problemi rimasti aperti porteranno, vent’anni dopo, alla Seconda guerra mondiale.",
    ],
    title: "Il trattato di Versailles e una pace instabile",
    unit,
  }),
];
