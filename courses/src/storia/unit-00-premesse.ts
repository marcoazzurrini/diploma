import { explain, recall, topic } from "./build.ts";

const unit = "Premesse: l’Europa e l’Italia di fine Ottocento";

/**
 * Introductory unit, before the Belle époque: bourgeois society and the
 * labour movement, Marx and the Internationals, and Italy from unification
 * (1861) to the governments of the Historical Right and Left.
 */
export const premesse = [
  topic({
    id: "s00.borghesia",
    items: [
      recall(
        "s00.borghesia.proletariato",
        "Come si chiama la classe degli operai salariati, che possiedono solo il proprio lavoro?",
        "Proletariato",
        ["il proletariato", "proletari", "i proletari", "classe operaia"]
      ),
      recall(
        "s00.borghesia.liberismo",
        "Come si chiama la dottrina economica secondo cui lo Stato non deve intervenire nell’economia e il commercio deve essere libero?",
        "Liberismo",
        ["il liberismo", "liberismo economico", "libero scambio"]
      ),
      recall(
        "s00.borghesia.positivismo",
        "Come si chiama la corrente di pensiero dell’Ottocento che ha piena fiducia nella scienza e nel progresso?",
        "Positivismo",
        ["il positivismo"]
      ),
      recall(
        "s00.borghesia.mutuo",
        "Come si chiamano le prime associazioni operaie, in cui i soci versano una quota per aiutarsi in caso di malattia o infortunio?",
        "Società di mutuo soccorso",
        [
          "le società di mutuo soccorso",
          "società operaie di mutuo soccorso",
          "mutuo soccorso",
        ]
      ),
      recall(
        "s00.borghesia.sciopero",
        "Come si chiama l’arma principale dei sindacati, cioè il rifiuto collettivo di lavorare?",
        "Sciopero",
        ["lo sciopero"]
      ),
      recall(
        "s00.borghesia.questione-sociale",
        "Come si chiama il problema delle dure condizioni di vita e di lavoro degli operai nell’Ottocento?",
        "Questione sociale",
        ["la questione sociale"]
      ),
      recall(
        "s00.borghesia.sindacati",
        "Come si chiamano le organizzazioni dei lavoratori che trattano con i padroni su salari e orari?",
        "Sindacati",
        ["i sindacati", "sindacato", "il sindacato"]
      ),
      explain(
        "s00.borghesia.societa",
        "Quale classe guidava la società industriale dell’Ottocento? Indica che cosa possedeva e un suo valore.",
        "È la società dell’Europa industriale del secondo Ottocento, guidata dalla borghesia. La borghesia è la classe di chi possiede fabbriche, banche e commerci o esercita le professioni. Ha il potere economico e, dove il voto dipende dalla ricchezza, anche quello politico. I suoi valori sono il lavoro, il risparmio, la famiglia, la proprietà privata e la fiducia nel progresso. In economia sostiene il liberismo. Di fronte ha il proletariato, che vive in condizioni molto dure.",
        [
          [
            "classe",
            "Dice che la borghesia è la classe che possiede fabbriche, banche o commerci e guida la società",
          ],
          [
            "valori",
            "Indica almeno un valore borghese: lavoro, risparmio, proprietà privata, famiglia o progresso",
          ],
        ],
        [
          ["liberismo", "Nomina il liberismo o il liberalismo"],
          ["voto", "Ricorda che il voto è legato alla ricchezza"],
          ["operai", "Contrappone alla borghesia il proletariato"],
        ]
      ),
      explain(
        "s00.borghesia.movimento",
        "Quali condizioni spingono gli operai a unirsi? Indica chi tratta con il padrone e quale azione possono intraprendere se la trattativa fallisce.",
        "Nasce dalle condizioni degli operai nelle fabbriche: giornate di lavoro lunghissime, salari bassi, lavoro di donne e bambini, nessuna tutela. È la questione sociale. Da solo l’operaio non può trattare con il padrone, così i lavoratori si uniscono. Prima nascono le società di mutuo soccorso, poi i sindacati, che usano lo sciopero per ottenere salari più alti e orari più brevi. Infine nascono i partiti socialisti, che portano le richieste degli operai in politica.",
        [
          [
            "condizioni",
            "Collega il movimento operaio alle dure condizioni di lavoro nelle fabbriche",
          ],
          [
            "sindacati",
            "Indica i sindacati come organizzazioni dei lavoratori",
          ],
          [
            "sciopero",
            "Nomina lo sciopero o descrive la sospensione collettiva del lavoro",
          ],
        ],
        [
          ["mutuo", "Nomina le società di mutuo soccorso"],
          ["partiti", "Nomina i partiti socialisti"],
          [
            "richieste",
            "Indica le richieste: salari più alti o orari più brevi",
          ],
        ]
      ),
    ],
    lesson: [
      "Nell’Europa del secondo Ottocento un industriale possiede la fabbrica. Un operaio riceve un salario per il suo lavoro. Il primo appartiene alla borghesia, il secondo al proletariato.",
      "Anche banchieri, commercianti e professionisti fanno parte della borghesia. Fra i suoi valori ci sono lavoro, risparmio, famiglia e proprietà privata. Dove il voto dipende dalla ricchezza, il potere economico diventa anche politico.",
      "Due parole simili indicano idee diverse. Il liberalismo difende le libertà individuali. Il liberismo sostiene il libero scambio e limita l’intervento dello Stato nell’economia. La fiducia nella scienza e nel progresso prende il nome di positivismo.",
      "In fabbrica lavorano anche donne e bambini. I turni possono superare le dodici ore. Salari bassi e mancanza di tutele per malattia, infortuni e vecchiaia alimentano la questione sociale.",
      "Per aiutarsi in caso di bisogno gli operai creano società di mutuo soccorso. Per cambiare salari e orari fondano sindacati. Se la trattativa fallisce possono scioperare, cioè rifiutarsi insieme di lavorare.",
      "La cassa comune protegge chi si ammala. Il sindacato tratta con il datore di lavoro. Per cambiare le leggi, il movimento operaio porta le proprie richieste in politica attraverso i partiti socialisti.",
    ],
    title: "La società borghese e il movimento operaio",
    unit,
  }),
  topic({
    after: ["s00.borghesia"],
    id: "s00.marx",
    items: [
      recall(
        "s00.marx.manifesto",
        "In che anno fu pubblicato il «Manifesto del Partito comunista»?",
        "1848"
      ),
      recall(
        "s00.marx.engels",
        "Chi scrisse il «Manifesto del Partito comunista» insieme a Karl Marx?",
        "Friedrich Engels",
        ["Engels", "Federico Engels"]
      ),
      recall(
        "s00.marx.capitale",
        "Qual è l’opera principale di Marx, il cui primo volume uscì nel 1867?",
        "Il Capitale",
        ["Capitale", "Das Kapital"]
      ),
      recall(
        "s00.marx.plusvalore",
        "Come chiama Marx la parte del valore prodotto dall’operaio che non gli viene pagata e resta al capitalista?",
        "Plusvalore",
        ["il plusvalore", "plus-valore", "plus valore"]
      ),
      recall(
        "s00.marx.internazionale",
        "In che anno nasce a Londra la Prima Internazionale?",
        "1864"
      ),
      recall(
        "s00.marx.bakunin",
        "Quale anarchico russo si scontrò con Marx nella Prima Internazionale?",
        "Michail Bakunin",
        ["Bakunin", "Mikhail Bakunin", "Michele Bakunin"]
      ),
      recall(
        "s00.marx.comunismo",
        "Come chiama Marx la società senza classi che nasce dopo la rivoluzione del proletariato?",
        "Comunismo",
        ["il comunismo", "società comunista", "la società comunista"]
      ),
      recall(
        "s00.marx.partiti-massa",
        "Come si chiamano i partiti con molti iscritti, sedi stabili, giornali e un programma, come i partiti socialisti di fine Ottocento?",
        "Partiti di massa",
        ["i partiti di massa", "partito di massa", "di massa"]
      ),
      explain(
        "s00.marx.pensiero",
        "Quali classi si scontrano secondo Marx? Quale rivoluzione propone e che cosa dovrebbe abolire?",
        "Marx espone le sue idee nel «Manifesto del Partito comunista» (1848) e nel «Capitale». Per lui la storia è storia di lotte di classe. Nella società industriale si scontrano la borghesia, che possiede i mezzi di produzione, e il proletariato, che possiede solo il proprio lavoro. Il capitalista sfrutta l’operaio: gli paga meno del valore che produce e tiene per sé la differenza, il plusvalore. I proletari devono unirsi e fare la rivoluzione, che abolirà la proprietà privata dei mezzi di produzione. Nascerà così il comunismo, una società senza classi.",
        [
          ["lotta", "Parla di lotta di classe tra borghesia e proletariato"],
          [
            "rivoluzione",
            "Dice che il proletariato deve fare la rivoluzione e abolire la proprietà privata dei mezzi di produzione",
          ],
        ],
        [
          ["plusvalore", "Spiega lo sfruttamento o nomina il plusvalore"],
          ["comunismo", "Nomina il comunismo come società senza classi"],
          ["opere", "Cita il Manifesto (1848) o Il Capitale"],
        ]
      ),
      explain(
        "s00.marx.internazionali",
        "Chi riuniva la Prima Internazionale, quando nacque e quale scontro interno portò al suo scioglimento?",
        "La Prima Internazionale è l’Associazione internazionale dei lavoratori, nata a Londra nel 1864. Riunisce le organizzazioni operaie di diversi paesi, perché gli operai hanno gli stessi interessi ovunque. Al suo interno lo scontro più forte è tra Marx e l’anarchico Bakunin. Marx vuole un partito operaio che conquisti il potere, Bakunin vuole abolire subito ogni Stato. Queste divisioni portano allo scioglimento nel 1876. Nel 1889 nasce la Seconda Internazionale, formata dai partiti socialisti.",
        [
          [
            "cosa",
            "Dice che è un’associazione internazionale di organizzazioni operaie, nata nel 1864",
          ],
          [
            "divisioni",
            "Spiega che si scioglie per le divisioni interne, soprattutto tra Marx e Bakunin",
          ],
        ],
        [
          ["anarchia", "Dice che gli anarchici vogliono abolire lo Stato"],
          ["seconda", "Ricorda la Seconda Internazionale del 1889"],
          ["londra", "Ricorda che nasce a Londra"],
        ]
      ),
    ],
    lesson: [
      "Il pensatore più importante del movimento operaio è il tedesco Karl Marx. Nel 1848 pubblica a Londra, con Friedrich Engels, il «Manifesto del Partito comunista». Il testo si chiude con un appello famoso: i proletari di tutti i paesi devono unirsi.",
      "Per Marx la storia è storia di lotte di classe. Nella società industriale si scontrano due classi. La borghesia possiede i mezzi di produzione, cioè fabbriche, macchine e capitali. Il proletariato possiede solo il proprio lavoro.",
      "Nella sua opera principale, «Il Capitale» (1867), Marx spiega lo sfruttamento. L’operaio produce un valore più alto del salario che riceve. La differenza resta al capitalista: è il plusvalore.",
      "Secondo Marx il proletariato deve unirsi e fare la rivoluzione. La proprietà privata dei mezzi di produzione sarà abolita. Nascerà così il comunismo, una società senza classi. Le idee di Marx prendono il nome di marxismo.",
      "Nel 1864 nasce a Londra la Prima Internazionale, cioè l’Associazione internazionale dei lavoratori. Riunisce organizzazioni operaie di molti paesi. Al suo interno Marx si scontra con l’anarchico russo Michail Bakunin. Gli anarchici rifiutano ogni partito e vogliono abolire subito ogni Stato. Marx invece vuole un partito operaio che conquisti il potere. Per queste divisioni l’Internazionale si scioglie nel 1876.",
      "Negli anni seguenti nascono i partiti socialisti nazionali. Il primo grande è quello tedesco (1875). In Italia il Partito socialista nasce nel 1892. Sono i primi partiti di massa: hanno molti iscritti, sedi stabili, giornali e un programma. Nel 1889 si collegano nella Seconda Internazionale.",
    ],
    title: "Marx, il socialismo e le Internazionali",
    unit,
  }),
  topic({
    id: "s00.destra",
    items: [
      recall(
        "s00.destra.unita",
        "In che anno fu proclamato il Regno d’Italia?",
        "1861"
      ),
      recall(
        "s00.destra.re",
        "Chi fu il primo re d’Italia?",
        "Vittorio Emanuele II",
        ["Vittorio Emanuele secondo", "Vittorio Emanuele 2"]
      ),
      recall(
        "s00.destra.statuto",
        "Come si chiama la costituzione del Regno di Sardegna, estesa nel 1861 a tutta l’Italia?",
        "Statuto albertino",
        ["lo Statuto albertino", "Statuto"]
      ),
      explain(
        "s00.destra.problemi",
        "Descrivi un problema economico o di istruzione e una divisione interna dell’Italia appena unita.",
        "L’Italia del 1861 è un paese povero e agricolo. Circa tre italiani su quattro sono analfabeti e quasi tutti parlano solo il dialetto. Gli antichi Stati avevano leggi, monete e dogane diverse, e le ferrovie sono poche. Lo Stato ha un forte debito, dovuto alle guerre d’indipendenza. Vota solo il 2% circa della popolazione. Inoltre l’unità non è completa: mancano il Veneto e Roma. C’è infine un grande divario tra Nord e Sud.",
        [
          [
            "arretratezza",
            "Indica l’arretratezza economica o l’analfabetismo molto diffuso",
          ],
          [
            "divisioni",
            "Indica le differenze tra gli antichi Stati o il divario tra Nord e Sud",
          ],
        ],
        [
          ["debito", "Ricorda il debito pubblico"],
          ["voto", "Ricorda che vota solo il 2% circa della popolazione"],
          ["incompleta", "Ricorda che mancano ancora il Veneto e Roma"],
        ]
      ),
    ],
    lesson: [
      "Il 17 marzo 1861 nasce il Regno d’Italia. Il re è Vittorio Emanuele II di Savoia e la prima capitale è Torino. La costituzione è lo Statuto albertino, già in vigore nel Regno di Sardegna. Pochi mesi dopo muore Cavour, che aveva guidato l’unificazione.",
      "Il nuovo Stato ha molti problemi. È povero e agricolo, e il Sud è molto più arretrato del Nord. Circa tre italiani su quattro sono analfabeti e quasi tutti parlano solo il dialetto. Gli antichi Stati avevano leggi, monete e dogane diverse, e le ferrovie sono poche. Le guerre d’indipendenza hanno lasciato un forte debito.",
      "La politica riguarda pochi. Vota solo il 2% circa della popolazione: uomini di almeno 25 anni che sanno leggere e pagano una certa somma di tasse. Inoltre l’unità non è completa: mancano ancora il Veneto e Roma.",
    ],
    title: "I problemi dell’Italia appena unita",
    unit,
  }),
  topic({
    after: ["s00.destra"],
    id: "s00.destra-governo",
    items: [
      recall(
        "s00.destra.prefetto",
        "Come si chiama il funzionario che rappresenta il governo in ogni provincia?",
        "Prefetto",
        ["il prefetto", "prefetti", "i prefetti"]
      ),
      recall(
        "s00.destra.macinato",
        "Quale tassa, introdotta dalla Destra storica, colpiva la macinazione del grano e faceva salire il prezzo del pane?",
        "Tassa sul macinato",
        ["la tassa sul macinato", "macinato", "imposta sul macinato"]
      ),
      recall(
        "s00.destra.sella",
        "Quale ministro delle Finanze è il simbolo della politica di rigore della Destra storica?",
        "Quintino Sella",
        ["Sella"]
      ),
      recall(
        "s00.destra.veneto",
        "In che anno il Veneto entra nel Regno d’Italia, dopo la terza guerra d’indipendenza?",
        "1866"
      ),
      recall(
        "s00.destra.fine",
        "In che anno cade l’ultimo governo della Destra storica?",
        "1876"
      ),
      explain(
        "s00.destra.politica",
        "Che cos’è la Destra storica e quali scelte fa al governo?",
        "La Destra storica è il gruppo di liberali moderati, eredi di Cavour, che governa l’Italia dal 1861 al 1876. Sceglie uno Stato accentrato: estende a tutto il paese le leggi piemontesi e mette un prefetto in ogni provincia. In economia è liberista. Per pagare il debito aumenta le tasse, soprattutto con la tassa sul macinato, che pesa sui più poveri. Nel 1876 annuncia il pareggio di bilancio. Completa quasi del tutto l’unità, con il Veneto nel 1866 e Roma nel 1870.",
        [
          [
            "accentramento",
            "Dice che la Destra sceglie uno Stato accentrato, con leggi piemontesi o prefetti",
          ],
          [
            "bilancio",
            "Dice che punta al pareggio di bilancio con forti tasse, come quella sul macinato",
          ],
        ],
        [
          ["periodo", "Colloca la Destra tra il 1861 e il 1876"],
          ["liberismo", "Dice che in economia la Destra è liberista"],
          ["unita", "Ricorda l’annessione del Veneto o di Roma"],
          ["costo", "Dice che le tasse pesano soprattutto sui più poveri"],
        ]
      ),
    ],
    lesson: [
      "Dal 1861 al 1876 governa la Destra storica. È formata da liberali moderati, eredi di Cavour, lo statista che aveva guidato l’unificazione. Sono in gran parte proprietari terrieri del Centro-Nord. Si chiama «storica» per distinguerla dalle destre del Novecento.",
      "La Destra sceglie uno Stato accentrato, cioè guidato dal centro. Le leggi piemontesi sono estese a tutta l’Italia. In ogni provincia il governo è rappresentato da un prefetto. La leva militare, cioè il servizio militare, diventa obbligatoria in tutto il paese.",
      "In economia la Destra è liberista: abolisce le dogane interne e tiene bassi i dazi, cioè le tasse sulle merci straniere. Costruisce ferrovie e strade. Per pagare il forte debito lasciato dalle guerre d’indipendenza aumenta le tasse.",
      "La più odiata è la tassa sul macinato, approvata nel 1868 e in vigore dal 1869. Si paga quando si macina il grano, quindi fa salire il prezzo del pane, pesa sui più poveri e provoca rivolte. Il ministro delle Finanze Quintino Sella è il simbolo di questo rigore. Nel 1876 il governo annuncia il pareggio di bilancio: le entrate dello Stato coprono le uscite.",
      "Nel 1861 mancavano ancora il Veneto e Roma. La Destra completa quasi del tutto l’unità. Il Veneto arriva nel 1866, dopo la terza guerra d’indipendenza contro l’Austria. Roma arriva nel 1870. Ma la Destra resta lontana dalla popolazione. Nel 1876 perde la maggioranza in Parlamento e lascia il governo alla Sinistra.",
    ],
    title: "La Destra storica al governo",
    unit,
  }),
  topic({
    after: ["s00.destra"],
    id: "s00.romana",
    items: [
      recall(
        "s00.romana.anno",
        "In che anno i soldati italiani entrano a Roma e mettono fine al potere del papa sulla città?",
        "1870"
      ),
      recall(
        "s00.romana.breccia",
        "I bersaglieri entrano a Roma attraverso una breccia aperta nelle mura vicino a quale porta?",
        "Porta Pia",
        ["a Porta Pia", "breccia di Porta Pia", "la breccia di Porta Pia"]
      ),
      recall(
        "s00.romana.papa",
        "Quale papa regnava quando Roma fu presa dall’Italia?",
        "Pio IX",
        ["papa Pio IX", "Pio nono", "Pio 9"]
      ),
      recall(
        "s00.romana.guarentigie",
        "Con quale legge del 1871 lo Stato italiano regolò i rapporti con il papa?",
        "Legge delle guarentigie",
        ["la legge delle guarentigie", "guarentigie", "le guarentigie"]
      ),
      recall(
        "s00.romana.napoleone",
        "Quale imperatore francese proteggeva il papa con le sue truppe fino al 1870?",
        "Napoleone III",
        ["Napoleone terzo", "Napoleone 3", "Luigi Napoleone"]
      ),
      recall(
        "s00.romana.patti",
        "Con quali accordi del 1929 si chiude la questione romana?",
        "Patti lateranensi",
        ["i Patti lateranensi", "Patti del Laterano", "i Patti del Laterano"]
      ),
      recall(
        "s00.romana.non-expedit",
        "Con quale formula latina, nel 1874, Pio IX vieta ai cattolici di partecipare alle elezioni politiche?",
        "Non expedit",
        ["il non expedit"]
      ),
      explain(
        "s00.romana.cosa",
        "Che cos’è la questione romana e come si arriva alla presa di Roma?",
        "La questione romana è il conflitto tra il Regno d’Italia e il papa per il possesso di Roma. Gli italiani vogliono Roma come capitale. Il papa Pio IX non vuole perdere il suo Stato ed è protetto dalle truppe francesi di Napoleone III. Nel 1870 Napoleone III è sconfitto dalla Prussia e le truppe francesi lasciano Roma. Il 20 settembre 1870 i bersaglieri entrano in città dalla breccia di Porta Pia. Nel 1871 Roma diventa capitale.",
        [
          [
            "conflitto",
            "Dice che è il conflitto tra lo Stato italiano e il papa per Roma",
          ],
          [
            "presa",
            "Dice che Roma è presa nel 1870, dopo la caduta di Napoleone III",
          ],
        ],
        [
          ["porta-pia", "Nomina la breccia di Porta Pia"],
          ["capitale", "Ricorda che Roma diventa capitale nel 1871"],
          ["francia", "Ricorda la protezione francese sul papa"],
        ]
      ),
      explain(
        "s00.romana.conseguenze",
        "Come reagisce il papa alla presa di Roma e quali conseguenze ha la sua scelta?",
        "Con la legge delle guarentigie (1871) lo Stato garantisce al papa l’inviolabilità della persona, i palazzi del Vaticano e una somma annua. Pio IX rifiuta la legge e si dichiara prigioniero in Vaticano. Nel 1874 con il non expedit vieta ai cattolici di partecipare alle elezioni politiche. Così una grande parte degli italiani resta fuori dalla vita politica e lo Stato liberale ha basi più deboli. La frattura si chiude solo con i Patti lateranensi del 1929.",
        [
          [
            "rifiuto",
            "Dice che il papa rifiuta la legge delle guarentigie o si dichiara prigioniero",
          ],
          [
            "non-expedit",
            "Dice che il papa vieta ai cattolici di partecipare alla vita politica (non expedit)",
          ],
        ],
        [
          [
            "garanzie",
            "Indica che cosa garantiva la legge: inviolabilità, palazzi o una somma annua",
          ],
          ["debolezza", "Dice che lo Stato liberale ne esce indebolito"],
          ["patti", "Ricorda i Patti lateranensi del 1929"],
        ]
      ),
    ],
    lesson: [
      "Nel 1861 Roma non fa parte dell’Italia. Appartiene ancora al papa, che governa quel che resta dello Stato pontificio. Gli italiani la vogliono come capitale. Il conflitto tra il Regno e il papa per Roma si chiama questione romana.",
      "Il papa Pio IX non vuole cedere. Lo protegge l’imperatore francese Napoleone III, che tiene soldati a Roma. Garibaldi tenta due volte di prendere la città con i volontari, nel 1862 e nel 1867, ma è fermato. Nel 1865 la capitale passa da Torino a Firenze.",
      "La svolta arriva nel 1870. La Francia è sconfitta dalla Prussia e Napoleone III cade. Il papa resta senza protezione. Il 20 settembre 1870 i bersaglieri entrano a Roma attraverso la breccia di Porta Pia, un’apertura fatta a cannonate nelle mura. Nel 1871 Roma diventa la capitale d’Italia.",
      "Nel 1871 il Parlamento approva la legge delle guarentigie, cioè delle garanzie. Il papa è considerato inviolabile come un sovrano. Conserva i palazzi del Vaticano e del Laterano. Riceve ogni anno una somma dallo Stato. Può esercitare liberamente il suo ruolo religioso.",
      "Pio IX rifiuta la legge e si dichiara prigioniero in Vaticano. Nel 1874 pronuncia il non expedit, che in latino significa «non conviene». I cattolici non devono votare né farsi eleggere nelle elezioni politiche.",
      "Così molti italiani, che sono cattolici, restano fuori dalla vita politica. Lo Stato liberale ha quindi basi più deboli. La frattura tra Stato e Chiesa si chiude solo nel 1929, con i Patti lateranensi.",
    ],
    title: "La questione romana",
    unit,
  }),
  topic({
    after: ["s00.destra-governo"],
    id: "s00.meridionale",
    items: [
      recall(
        "s00.meridionale.brigantaggio",
        "Come si chiama la rivolta armata di bande di contadini ed ex soldati che colpì il Sud dopo l’unità?",
        "Brigantaggio",
        ["il brigantaggio"]
      ),
      recall(
        "s00.meridionale.pica",
        "Quale legge del 1863 affidò ai tribunali militari la repressione del brigantaggio?",
        "Legge Pica",
        ["la legge Pica", "Pica"]
      ),
      recall(
        "s00.meridionale.borbone",
        "Quale dinastia regnava nel Sud Italia prima dell’unità?",
        "Borbone",
        [
          "i Borbone",
          "Borboni",
          "i Borboni",
          "Borbone di Napoli",
          "Borbone delle Due Sicilie",
        ]
      ),
      recall(
        "s00.meridionale.leva",
        "Quale obbligo imposto dal nuovo Stato toglieva per anni i giovani del Sud al lavoro dei campi?",
        "Leva obbligatoria",
        [
          "la leva obbligatoria",
          "leva",
          "la leva",
          "leva militare",
          "la leva militare",
          "servizio militare",
          "il servizio militare",
          "servizio militare obbligatorio",
          "leva militare obbligatoria",
        ]
      ),
      recall(
        "s00.meridionale.inchiesta",
        "Franchetti e Sonnino condussero nel 1876 un’inchiesta sulle condizioni di quale regione?",
        "Sicilia",
        ["la Sicilia", "della Sicilia"]
      ),
      recall(
        "s00.meridionale.latifondo",
        "Come si chiama la grande proprietà terriera coltivata male, tipica del Sud?",
        "Latifondo",
        ["il latifondo", "latifondi", "i latifondi"]
      ),
      explain(
        "s00.meridionale.briganti",
        "Che cosa fu il brigantaggio e come reagì lo Stato?",
        "Il brigantaggio è una rivolta armata che colpisce il Sud dal 1861 al 1865. Le bande sono formate da contadini poveri, ex soldati borbonici e renitenti alla leva. Le cause sono la delusione per la terra non distribuita, le nuove tasse e la leva obbligatoria. I Borbone in esilio e una parte del clero sostengono le bande. Lo Stato vede solo un problema di ordine pubblico. Manda circa centomila soldati e con la legge Pica del 1863 affida i processi ai tribunali militari: la repressione è durissima.",
        [
          [
            "cause",
            "Indica almeno una causa: terra non distribuita, tasse o leva obbligatoria",
          ],
          [
            "repressione",
            "Dice che lo Stato risponde con l’esercito e una dura repressione",
          ],
        ],
        [
          ["pica", "Nomina la legge Pica del 1863"],
          ["periodo", "Colloca il brigantaggio nei primi anni dopo l’unità"],
          ["borbone", "Ricorda il sostegno dei Borbone o del clero"],
        ]
      ),
      explain(
        "s00.meridionale.questione",
        "Che cos’è la questione meridionale e quali sono le sue cause?",
        "È il problema del divario economico e sociale tra il Nord e il Sud dell’Italia unita. Il Sud è agricolo e povero: la terra è concentrata nel latifondo, grandi proprietà coltivate male, e i contadini non possiedono nulla. Mancano strade, scuole e industrie, e l’analfabetismo è più alto che al Nord. Dopo l’unità il divario cresce: arrivano le tasse e la leva, e il libero scambio danneggia le poche manifatture meridionali. Lo Stato non fa la riforma agraria e si appoggia ai grandi proprietari. Molti meridionali emigrano.",
        [
          [
            "divario",
            "Definisce la questione meridionale come divario tra Nord e Sud",
          ],
          [
            "latifondo",
            "Indica tra le cause il latifondo o la mancata distribuzione della terra",
          ],
        ],
        [
          [
            "stato",
            "Dice che le scelte dello Stato unitario aggravano il divario",
          ],
          ["emigrazione", "Ricorda l’emigrazione"],
          ["analfabetismo", "Ricorda l’analfabetismo o la mancanza di strade"],
        ]
      ),
    ],
    lesson: [
      "Prima dell’unità il Sud era il Regno delle Due Sicilie, governato dai Borbone. Nel 1860 molti contadini avevano sperato che Garibaldi desse loro la terra. Ma la terra resta ai grandi proprietari. Dal nuovo Stato arrivano invece tasse più alte e una leva obbligatoria più dura. Il servizio militare dura anni e toglie i giovani al lavoro dei campi.",
      "La delusione si trasforma in rivolta. Tra il 1861 e il 1865 il Sud è scosso dal brigantaggio. Le bande sono formate da contadini poveri, ex soldati borbonici e giovani che fuggono la leva. Le sostengono i Borbone in esilio e una parte del clero.",
      "Il governo vede solo un problema di ordine pubblico. Manda nel Sud circa centomila soldati. Con la legge Pica (1863) i briganti e chi li aiuta sono giudicati da tribunali militari. La repressione è durissima.",
      "Il brigantaggio è sconfitto, ma le sue cause restano. Nasce così la questione meridionale: il divario economico e sociale tra Nord e Sud.",
      "Nel Sud la terra è concentrata nel latifondo, cioè in grandi proprietà coltivate male. I contadini sono braccianti senza terra. Mancano strade, scuole e industrie, e l’analfabetismo è più alto che al Nord. Le scelte dello Stato aggravano il divario. Il libero scambio voluto dalla Destra mette in crisi le poche manifatture meridionali. Lo Stato non distribuisce la terra e si appoggia ai grandi proprietari.",
      "Alcuni studiosi, detti meridionalisti, denunciano questa situazione. Nel 1876 Leopoldo Franchetti e Sidney Sonnino conducono un’inchiesta sulla Sicilia. Descrivono la miseria dei contadini, il potere dei proprietari e la mafia. Dagli ultimi decenni del secolo moltissimi meridionali emigrano, soprattutto verso le Americhe.",
    ],
    title: "Il brigantaggio e la questione meridionale",
    unit,
  }),
  topic({
    after: ["s00.destra-governo"],
    id: "s00.sinistra",
    items: [
      recall(
        "s00.sinistra.depretis",
        "Chi guida il primo governo della Sinistra storica, nel 1876?",
        "Agostino Depretis",
        ["Depretis"]
      ),
      recall(
        "s00.sinistra.coppino",
        "Quale legge del 1877 rende obbligatoria la scuola elementare, gratuita, fino a 9 anni?",
        "Legge Coppino",
        ["la legge Coppino", "Coppino"]
      ),
      recall(
        "s00.sinistra.riforma",
        "In che anno la Sinistra storica approva la riforma elettorale che allarga il diritto di voto?",
        "1882"
      ),
      recall(
        "s00.sinistra.elettori",
        "Con la riforma elettorale della Sinistra gli elettori passano da circa 600 000 a circa quanti milioni?",
        "2 milioni",
        [
          "2",
          "due milioni",
          "due",
          "circa 2 milioni",
          "circa due milioni",
          "2000000",
          "2 000 000",
        ]
      ),
      recall(
        "s00.sinistra.eta",
        "Con la riforma elettorale del 1882 l’età minima per votare scende da 25 a quanti anni?",
        "21",
        ["21 anni", "ventuno", "ventuno anni", "ventun anni", "a 21 anni"]
      ),
      recall(
        "s00.sinistra.trasformismo",
        "Come si chiama la pratica di formare la maggioranza con deputati di destra e di sinistra, caso per caso?",
        "Trasformismo",
        ["il trasformismo"]
      ),
      explain(
        "s00.sinistra.riforme",
        "Quali riforme realizza la Sinistra storica di Depretis?",
        "La Sinistra storica va al governo nel 1876 con Agostino Depretis. Nel 1877 la legge Coppino rende obbligatoria la scuola elementare, gratuita, fino a 9 anni. La tassa sul macinato è abolita per gradi. Nel 1882 la riforma elettorale abbassa l’età del voto da 25 a 21 anni e la somma di tasse richiesta, e fa votare anche chi ha fatto i primi anni di scuola elementare. Gli elettori passano da circa 600 000 a circa 2 milioni. Restano esclusi gli analfabeti, cioè gran parte dei contadini, e le donne.",
        [
          ["scuola", "Nomina la legge Coppino o l’obbligo scolastico"],
          [
            "voto",
            "Nomina la riforma elettorale del 1882 che allarga il diritto di voto",
          ],
        ],
        [
          ["macinato", "Ricorda l’abolizione della tassa sul macinato"],
          [
            "numeri",
            "Ricorda che gli elettori salgono a circa 2 milioni, o dal 2% al 7% circa",
          ],
          ["esclusi", "Ricorda che analfabeti e donne restano esclusi"],
        ]
      ),
      explain(
        "s00.sinistra.cosa-trasformismo",
        "Che cos’è il trasformismo e quali conseguenze ha?",
        "Il trasformismo è il modo di governare introdotto da Depretis intorno al 1882. Depretis non si appoggia a un partito con un programma: cerca i voti dei singoli deputati, di sinistra e di destra, in cambio di favori per loro e per i loro collegi. Così la differenza tra Destra e Sinistra si cancella e nasce un grande centro. Il governo è più stabile. Ma manca una vera opposizione che possa sostituirlo, e crescono il clientelismo e la corruzione.",
        [
          [
            "definizione",
            "Dice che la maggioranza si forma con deputati di destra e di sinistra, senza distinzione di schieramento",
          ],
          [
            "conseguenze",
            "Indica una conseguenza negativa: clientelismo, corruzione o assenza di una vera opposizione",
          ],
        ],
        [
          ["depretis", "Attribuisce il trasformismo a Depretis"],
          ["favori", "Dice che i voti si ottengono in cambio di favori"],
          ["stabilita", "Riconosce che dà stabilità ai governi"],
        ]
      ),
    ],
    lesson: [
      "Nel marzo 1876 la Destra perde la maggioranza. Il re affida il governo ad Agostino Depretis, capo della Sinistra storica. Anche la Sinistra è liberale, ma è più aperta alle riforme. Rappresenta la borghesia delle città e delle professioni. Depretis guida quasi tutti i governi fino alla sua morte, nel 1887.",
      "La prima riforma riguarda la scuola. La legge Coppino (1877) rende obbligatoria la scuola elementare, gratuita, fino a 9 anni. Molti Comuni però non hanno soldi per le scuole, e l’analfabetismo cala lentamente. La Sinistra abolisce anche la tassa sul macinato, per gradi: scompare del tutto nel 1884.",
      "Nel 1882 arriva la riforma elettorale. L’età per votare scende da 25 a 21 anni e si abbassa la somma di tasse richiesta. Può votare anche chi ha frequentato i primi anni di scuola elementare. Gli elettori passano da circa 600 000 a circa 2 milioni, cioè dal 2% al 7% circa della popolazione. Restano esclusi gli analfabeti e le donne.",
      "Intorno al 1882 Depretis cambia anche il modo di governare. Invita i deputati della Destra a sostenere il suo governo, cioè a «trasformarsi». Nasce il trasformismo: la maggioranza non si fonda su un partito e un programma, ma su accordi con i singoli deputati. In cambio del voto, i deputati ottengono favori per sé e per i propri collegi, cioè le zone che li eleggono.",
      "Il trasformismo dà governi stabili. Ma cancella la differenza tra Destra e Sinistra e lascia il Parlamento senza una vera opposizione. Favorisce il clientelismo, cioè lo scambio di favori in cambio di voti, e la corruzione.",
    ],
    title: "La Sinistra storica e il trasformismo",
    unit,
  }),
  topic({
    after: ["s00.sinistra", "s00.meridionale"],
    id: "s00.protezionismo",
    items: [
      recall(
        "s00.protezionismo.anno",
        "In che anno l’Italia adotta la tariffa doganale che segna la svolta protezionista?",
        "1887"
      ),
      recall(
        "s00.protezionismo.dazio",
        "Come si chiama la tassa che si paga sulle merci straniere quando entrano in un paese?",
        "Dazio",
        ["il dazio", "dazi", "i dazi", "dazio doganale", "dazi doganali"]
      ),
      recall(
        "s00.protezionismo.francia",
        "Con quale paese l’Italia entra in «guerra doganale» dopo la tariffa protezionista?",
        "Francia",
        ["la Francia", "con la Francia"]
      ),
      explain(
        "s00.protezionismo.cosa",
        "Che cos’è il protezionismo e quali effetti ha in Italia la tariffa del 1887?",
        "Il protezionismo è la politica che difende i prodotti nazionali con dazi alti sulle merci straniere. È il contrario del liberismo. L’Italia lo adotta con la tariffa del 1887, durante la crisi economica europea. I dazi proteggono l’industria del Nord, che cresce, e il grano dei grandi proprietari, ma fanno salire il prezzo del pane. La Francia risponde con dazi sui prodotti italiani: è la guerra doganale. Ne soffre l’agricoltura del Sud, che esportava vino, olio e agrumi, e il divario tra Nord e Sud aumenta.",
        [
          [
            "definizione",
            "Definisce il protezionismo: dazi sulle merci straniere per difendere la produzione nazionale",
          ],
          [
            "effetti",
            "Dice che favorisce l’industria del Nord e danneggia il Sud o i consumatori",
          ],
        ],
        [
          ["anno", "Colloca la tariffa nel 1887"],
          ["francia", "Nomina la guerra doganale con la Francia"],
          [
            "grano",
            "Ricorda il dazio sul grano o l’aumento del prezzo del pane",
          ],
          ["liberismo", "Contrappone il protezionismo al liberismo"],
        ]
      ),
    ],
    lesson: [
      "Dal 1873 l’Europa vive una lunga crisi economica. I prezzi scendono. Il grano americano e russo arriva a basso costo e rovina molti agricoltori. Quasi tutti gli Stati abbandonano il liberismo.",
      "Anche l’Italia cambia strada. Nel 1887 una nuova tariffa doganale introduce il protezionismo. Lo Stato mette dazi alti sulle merci straniere per difendere quelle nazionali. Il dazio è la tassa che una merce paga quando entra nel paese.",
      "I dazi proteggono l’industria del Nord, soprattutto siderurgica e tessile. Proteggono anche il grano dei grandi proprietari. Industriali del Nord e latifondisti del Sud si trovano così alleati. L’industria comincia a crescere, anche grazie agli acquisti dello Stato: rotaie, navi e armi.",
      "Ma ci sono costi. Il pane costa di più. La Francia risponde con dazi sui prodotti italiani: è la «guerra doganale». Ne soffre l’agricoltura del Sud, che esportava in Francia vino, olio e agrumi. Il divario tra Nord e Sud aumenta e cresce l’emigrazione.",
    ],
    title: "La svolta protezionista del 1887",
    unit,
  }),
  topic({
    after: ["s00.sinistra", "s00.protezionismo"],
    id: "s00.estera",
    items: [
      recall(
        "s00.protezionismo.triplice",
        "Come si chiama l’alleanza firmata nel 1882 dall’Italia con la Germania e l’Austria-Ungheria?",
        "Triplice alleanza",
        ["la Triplice alleanza", "Triplice", "la Triplice"]
      ),
      recall(
        "s00.protezionismo.tunisia",
        "Quale paese del Nord Africa fu occupato dalla Francia nel 1881, spingendo l’Italia verso la Germania e l’Austria?",
        "Tunisia",
        ["la Tunisia"]
      ),
      recall(
        "s00.protezionismo.crispi",
        "Quale politico siciliano, ex garibaldino, va alla guida del governo nel 1887, dopo la morte di Depretis?",
        "Francesco Crispi",
        ["Crispi"]
      ),
      explain(
        "s00.protezionismo.estera",
        "Quali scelte fa l’Italia in politica estera negli anni della Sinistra storica?",
        "Nel 1881 la Francia occupa la Tunisia, dove l’Italia aveva interessi. L’Italia si sente isolata e nel 1882 firma la Triplice alleanza con la Germania e l’Austria-Ungheria. È un’alleanza difensiva, ma ha un prezzo: l’Italia deve mettere da parte la richiesta di Trento e Trieste, ancora austriache. Negli stessi anni comincia l’espansione coloniale in Africa orientale, lungo il mar Rosso. Con Crispi nasce la colonia Eritrea. Il tentativo di conquistare l’Etiopia finisce con la sconfitta di Adua nel 1896.",
        [
          [
            "triplice",
            "Nomina la Triplice alleanza con Germania e Austria-Ungheria",
          ],
          [
            "colonie",
            "Parla dell’espansione coloniale in Africa orientale (Eritrea o Etiopia)",
          ],
        ],
        [
          [
            "tunisia",
            "Collega l’alleanza all’occupazione francese della Tunisia",
          ],
          ["trento", "Ricorda la rinuncia a Trento e Trieste"],
          ["adua", "Ricorda la sconfitta di Adua (1896)"],
        ]
      ),
      explain(
        "s00.protezionismo.bilancio",
        "Fai un bilancio dei primi decenni dell’Italia unita: quali risultati e quali problemi restano aperti a fine Ottocento?",
        "I risultati: l’unità è quasi completa, con il Veneto e Roma. Lo Stato ha leggi, moneta e mercato unici, ferrovie e il pareggio di bilancio. La scuola elementare è obbligatoria, il voto è più largo e con il protezionismo nasce una prima industria al Nord. I problemi: il divario tra Nord e Sud cresce, i contadini restano poveri e molti emigrano. I cattolici sono fuori dalla politica per il non expedit e vota ancora una minoranza. Il trasformismo porta clientelismo e corruzione. Così le masse restano lontane dallo Stato liberale, che alle proteste risponde spesso con la forza.",
        [
          [
            "risultati",
            "Indica almeno due risultati: unità completata, Stato e mercato unici, pareggio, scuola, voto allargato o prima industria",
          ],
          [
            "problemi",
            "Indica almeno due problemi: questione meridionale, frattura con i cattolici, voto ristretto, trasformismo o questione sociale",
          ],
        ],
        [
          ["divario", "Dice che il divario tra Nord e Sud aumenta"],
          ["masse", "Dice che le masse restano lontane dallo Stato liberale"],
          ["emigrazione", "Ricorda l’emigrazione"],
        ]
      ),
    ],
    lesson: [
      "Negli anni della Sinistra storica cambia anche la politica estera. Nel 1881 la Francia occupa la Tunisia, dove vivevano molti italiani. L’Italia si sente isolata. Nel 1882 firma la Triplice alleanza con la Germania e l’Austria-Ungheria. È un patto difensivo. L’Italia deve però mettere da parte Trento e Trieste, ancora austriache.",
      "Nel 1887 muore Depretis, il capo della Sinistra storica, e il governo passa a Francesco Crispi, siciliano ed ex garibaldino. Crispi governa, con una pausa, fino al 1896. Vuole uno Stato forte: reprime le proteste e punta sull’espansione coloniale.",
      "Già da alcuni anni l’Italia cerca colonie in Africa orientale, lungo il mar Rosso. Nel 1890 nasce la colonia Eritrea. Il tentativo di conquistare l’Etiopia finisce con la sconfitta di Adua (1896).",
    ],
    title: "La Triplice alleanza, Crispi e le colonie",
    unit,
  }),
];
