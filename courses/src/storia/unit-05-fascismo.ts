import { explain, recall, topic } from "./build.ts";

const unit = "Il fascismo";

/**
 * Unit 5 of the programme: Italy from the post-war crisis and the Biennio
 * rosso to the fascist seizure of power, the dictatorship, the search for
 * consent, the economic policy and the conquest of Ethiopia (1919-1936).
 */
export const fascismo = [
  topic({
    id: "s05.biennio",
    items: [
      recall(
        "s05.biennio.sturzo",
        "Quale sacerdote fonda nel gennaio 1919 il Partito popolare italiano?",
        "Luigi Sturzo",
        ["Sturzo", "don Luigi Sturzo", "don Sturzo"]
      ),
      recall(
        "s05.biennio.nome",
        "Come si chiamano i due anni di scioperi e occupazioni, il 1919 e il 1920?",
        "Biennio rosso",
        ["il Biennio rosso"]
      ),
      recall(
        "s05.biennio.serrata",
        "Come si chiama la chiusura della fabbrica decisa dal padrone per impedire agli operai di lavorare?",
        "Serrata",
        ["la serrata"]
      ),
      recall(
        "s05.biennio.giolitti",
        "Chi era il capo del governo durante l’occupazione delle fabbriche del settembre 1920?",
        "Giovanni Giolitti",
        ["Giolitti"]
      ),
      recall(
        "s05.biennio.livorno",
        "In quale città si tiene il congresso socialista da cui nasce il Partito comunista d’Italia?",
        "Livorno",
        ["a Livorno"]
      ),
      recall(
        "s05.biennio.anno",
        "In che anno nasce il Partito comunista d’Italia?",
        "1921"
      ),
      explain(
        "s05.biennio.cosa",
        "Che cosa fu il Biennio rosso e quali conseguenze ebbe?",
        "Il Biennio rosso è l’ondata di scioperi e occupazioni che attraversa l’Italia nel 1919 e nel 1920. Nasce dalla crisi del dopoguerra: prezzi alti, disoccupazione, promesse di terra non mantenute, e l’esempio della rivoluzione russa. Gli operai chiedono salari più alti e ottengono le otto ore, i braccianti occupano le terre. Nel settembre 1920 gli operai occupano le fabbriche; Giolitti non usa la forza e media, e gli operai ottengono aumenti di salario. La rivoluzione non avviene, ma industriali, agrari e ceto medio si spaventano e cominciano ad appoggiare il fascismo.",
        [
          [
            "lotte",
            "Dice che fu un periodo di scioperi e di occupazioni di fabbriche e terre nel 1919-1920",
          ],
          [
            "paura",
            "Dice che la paura della rivoluzione spinse industriali, agrari o ceto medio verso il fascismo",
          ],
        ],
        [
          [
            "cause",
            "Indica le cause: crisi economica del dopoguerra o esempio della Russia",
          ],
          [
            "giolitti",
            "Ricorda che Giolitti chiuse l’occupazione delle fabbriche con la mediazione",
          ],
          [
            "risultati",
            "Ricorda i risultati per i lavoratori: aumenti di salario o otto ore",
          ],
        ]
      ),
      explain(
        "s05.biennio.pcdi",
        "Come e perché nasce il Partito comunista d’Italia?",
        "Dopo il Biennio rosso il Partito socialista è diviso tra i riformisti di Turati, che vogliono riforme graduali, e i massimalisti, che vogliono la rivoluzione. Lenin chiede ai partiti della Terza Internazionale di espellere i riformisti e di prendere il nome di comunisti. Al congresso di Livorno, nel gennaio 1921, la maggioranza rifiuta. La minoranza esce dal partito e fonda il Partito comunista d’Italia, con Bordiga, Gramsci e Togliatti. La sinistra si divide proprio mentre il fascismo cresce.",
        [
          [
            "scissione",
            "Dice che il partito nasce da una scissione del Partito socialista a Livorno nel 1921",
          ],
          [
            "motivo",
            "Spiega il motivo: seguire il modello russo e le condizioni poste da Lenin",
          ],
        ],
        [
          ["nomi", "Nomina almeno un fondatore: Gramsci, Bordiga o Togliatti"],
          [
            "correnti",
            "Distingue riformisti e massimalisti nel Partito socialista",
          ],
          [
            "debolezza",
            "Dice che la divisione indebolisce la sinistra davanti al fascismo",
          ],
        ]
      ),
    ],
    lesson: [
      "L’Italia esce vincitrice dalla Prima guerra mondiale, ma è in crisi. Le fabbriche devono tornare a produrre per il tempo di pace. Lo Stato è pieno di debiti e i prezzi salgono in fretta: è l’inflazione. I reduci faticano a trovare lavoro. Ai contadini soldati era stata promessa la terra, ma la riforma agraria non arriva.",
      "Cambia anche la politica. Nel gennaio 1919 don Luigi Sturzo fonda il Partito popolare italiano (PPI), il partito dei cattolici. Nel novembre 1919 si vota con il sistema proporzionale: ogni partito ha seggi in proporzione ai voti. Vincono i due partiti di massa, socialisti e popolari. I liberali perdono la maggioranza. I governi diventano deboli e durano poco.",
      "Tra il 1919 e il 1920 scioperi e proteste attraversano il paese: è il Biennio rosso. Rosso è il colore del socialismo. Gli operai chiedono salari più alti e la giornata di otto ore, che ottengono già nel 1919. I braccianti occupano le terre non coltivate, soprattutto al Sud. Molti guardano alla Russia dei soviet e sperano nella rivoluzione.",
      "Il momento più teso è il settembre 1920. Alcuni industriali chiudono gli stabilimenti: è la serrata. Gli operai metalmeccanici rispondono occupando le fabbriche, che difendono con le armi. Il capo del governo è di nuovo Giolitti. Non manda l’esercito e fa da mediatore. Gli operai ottengono aumenti di salario e lasciano le fabbriche.",
      "La rivoluzione non c’è stata, ma la paura resta. Industriali e grandi proprietari terrieri, detti agrari, non si fidano più dello Stato liberale. Anche il ceto medio, impoverito dall’inflazione, teme il «pericolo rosso». Molti di loro cominceranno ad appoggiare il fascismo.",
      "Il Partito socialista intanto si divide. I riformisti di Filippo Turati vogliono riforme graduali, i massimalisti vogliono la rivoluzione. Lenin guida la Terza Internazionale, l’organizzazione che riunisce i partiti rivoluzionari. Chiede ai partiti che ne fanno parte di espellere i riformisti e di chiamarsi comunisti. Al congresso di Livorno, nel gennaio 1921, la maggioranza dei socialisti rifiuta. La minoranza esce e fonda il Partito comunista d’Italia, con Amadeo Bordiga, Antonio Gramsci e Palmiro Togliatti. La sinistra è più debole proprio mentre cresce il fascismo.",
    ],
    title: "Il Biennio rosso e la nascita del Partito comunista",
    unit,
  }),
  topic({
    after: ["s05.biennio"],
    id: "s05.fiume",
    items: [
      recall(
        "s05.fiume.espressione",
        "Con quale espressione D’Annunzio e i nazionalisti chiamano la vittoria italiana del 1918, giudicata incompleta?",
        "Vittoria mutilata",
        ["la vittoria mutilata"]
      ),
      recall(
        "s05.fiume.capo",
        "Quale poeta guida l’occupazione di Fiume?",
        "Gabriele D’Annunzio",
        ["D’Annunzio", "Dannunzio", "Gabriele Dannunzio", "il poeta D’Annunzio"]
      ),
      recall("s05.fiume.anno", "In che anno D’Annunzio occupa Fiume?", "1919"),
      recall(
        "s05.fiume.rapallo",
        "Con quale trattato del novembre 1920 Italia e Regno dei Serbi, Croati e Sloveni fanno di Fiume una città libera?",
        "Trattato di Rapallo",
        ["il trattato di Rapallo", "Rapallo", "trattato di Rapallo del 1920"]
      ),
      recall(
        "s05.fiume.natale",
        "Come viene chiamato lo sgombero armato di Fiume da parte dell’esercito italiano, nel dicembre 1920?",
        "Natale di sangue",
        ["il Natale di sangue"]
      ),
      explain(
        "s05.fiume.mutilata",
        "Che cosa si intende per «vittoria mutilata» e che cosa volevano le destre nel dopoguerra?",
        "L’Italia ha vinto la guerra e ha ottenuto Trento, Trieste e l’Alto Adige. I nazionalisti però vogliono anche la Dalmazia, promessa dal patto di Londra del 1915, e la città di Fiume, abitata in maggioranza da italiani. Alla conferenza di Parigi il presidente americano Wilson si oppone, e la delegazione italiana non ottiene nulla. D’Annunzio parla allora di «vittoria mutilata». Le destre, cioè nazionalisti, reduci e parte dell’esercito, vogliono un’Italia grande potenza e uno Stato forte, e disprezzano il Parlamento e i socialisti.",
        [
          [
            "terre",
            "Dice che l’Italia non ottiene la Dalmazia o Fiume e che per questo la vittoria è detta mutilata",
          ],
          [
            "destre",
            "Dice che le destre vogliono un’Italia potente e uno Stato forte, contro il Parlamento liberale o i socialisti",
          ],
        ],
        [
          [
            "wilson",
            "Ricorda l’opposizione di Wilson alla conferenza di Parigi",
          ],
          ["dannunzio", "Attribuisce l’espressione a D’Annunzio"],
          ["londra", "Ricorda il patto di Londra del 1915"],
        ]
      ),
      explain(
        "s05.fiume.impresa",
        "Come si svolge l’occupazione di Fiume e perché è importante?",
        "Il 12 settembre 1919 D’Annunzio, alla testa di soldati ribelli e volontari, occupa Fiume e la dichiara annessa all’Italia. Il governo Nitti non usa la forza e l’occupazione dura più di un anno. Nel novembre 1920 il trattato di Rapallo fa di Fiume una città libera; D’Annunzio non lo accetta e a Natale Giolitti lo fa cacciare dall’esercito: è il «Natale di sangue». L’impresa è importante perché mostra la debolezza dello Stato liberale: una parte dell’esercito disobbedisce e resta impunita. Inoltre a Fiume nascono riti politici, come i discorsi alla folla, che il fascismo riprenderà.",
        [
          [
            "fatti",
            "Racconta che D’Annunzio occupa Fiume nel 1919 con militari ribelli e volontari",
          ],
          [
            "debolezza",
            "Dice che l’impresa mostra la debolezza dello Stato liberale davanti a un atto illegale",
          ],
        ],
        [
          ["rapallo", "Ricorda il trattato di Rapallo e Fiume città libera"],
          [
            "fine",
            "Ricorda lo sgombero del dicembre 1920, il Natale di sangue",
          ],
          [
            "modello",
            "Dice che il fascismo riprende lo stile e i riti di Fiume",
          ],
        ]
      ),
    ],
    lesson: [
      "Nel dopoguerra non protestano solo operai e contadini. Protestano anche i nazionalisti e molti reduci. L’Italia ha ottenuto Trento, Trieste e l’Alto Adige. Ma i nazionalisti vogliono di più: la Dalmazia, promessa dal patto di Londra del 1915, e la città di Fiume. Fiume non era stata promessa, ma è abitata in maggioranza da italiani.",
      "Alla conferenza di pace di Parigi il presidente americano Wilson si oppone. La Dalmazia è abitata soprattutto da slavi ed è chiesta dal nuovo Regno dei Serbi, Croati e Sloveni, la futura Jugoslavia. I delegati italiani Orlando e Sonnino lasciano la conferenza per protesta, senza risultati. Il poeta Gabriele D’Annunzio parla di «vittoria mutilata»: una vittoria a cui è stato tolto un pezzo.",
      "Questo è il terreno delle destre: nazionalisti, ex combattenti, una parte degli ufficiali. Vogliono un’Italia grande potenza e uno Stato forte. Disprezzano il Parlamento e i governi liberali, che giudicano deboli. Odiano i socialisti, che erano stati contrari alla guerra.",
      "Il 12 settembre 1919 D’Annunzio passa all’azione. Con circa mille uomini, soldati ribelli e volontari, parte da Ronchi, vicino a Trieste. Occupa Fiume e la dichiara annessa all’Italia. Il governo di Francesco Saverio Nitti non usa la forza. L’occupazione dura più di un anno.",
      "Nel novembre 1920 Giolitti firma con il Regno dei Serbi, Croati e Sloveni il trattato di Rapallo. L’Istria va all’Italia, la Dalmazia al regno slavo, Fiume diventa una città libera. D’Annunzio non accetta. A Natale del 1920 l’esercito italiano lo costringe a lasciare la città: è il «Natale di sangue».",
      "L’impresa fallisce, ma lascia il segno. Dimostra che lo Stato è debole e che una parte dell’esercito può disobbedire senza essere punita. A Fiume nascono anche riti politici nuovi, come i discorsi del capo alla folla. Mussolini li riprenderà.",
    ],
    title: "La vittoria mutilata e l’occupazione di Fiume",
    unit,
  }),
  topic({
    after: ["s05.biennio"],
    id: "s05.fasci",
    items: [
      recall(
        "s05.fasci.anno",
        "In che anno Mussolini fonda i Fasci di combattimento?",
        "1919"
      ),
      recall(
        "s05.fasci.citta",
        "In quale città nascono i Fasci di combattimento?",
        "Milano",
        ["a Milano"]
      ),
      recall(
        "s05.fasci.piazza",
        "Da quale piazza di Milano prende il nome il primo programma dei Fasci?",
        "Piazza San Sepolcro",
        [
          "San Sepolcro",
          "piazza S. Sepolcro",
          "Sansepolcro",
          "piazza Sansepolcro",
        ]
      ),
      recall(
        "s05.fasci.giornale",
        "Quale giornale fonda Mussolini nel novembre 1914, dopo aver lasciato l’«Avanti!»?",
        "Il Popolo d’Italia",
        ["Popolo d’Italia", "Il Popolo dItalia", "Popolo dItalia"]
      ),
      recall(
        "s05.fasci.camicie",
        "Come sono chiamati gli squadristi fascisti, dal colore della loro divisa?",
        "Camicie nere",
        ["le camicie nere"]
      ),
      recall(
        "s05.fasci.pnf",
        "Come si chiama il partito in cui si trasforma il movimento fascista nel novembre 1921?",
        "Partito nazionale fascista",
        [
          "il Partito nazionale fascista",
          "PNF",
          "il PNF",
          "Partito nazionale fascista (PNF)",
        ]
      ),
      explain(
        "s05.fasci.svolta",
        "Come cambia il fascismo tra il 1919 e il 1921?",
        "Nel marzo 1919 Mussolini fonda a Milano i Fasci di combattimento, un piccolo movimento di reduci, Arditi e nazionalisti. Il programma di San Sepolcro mescola richieste di sinistra, come le otto ore e la repubblica, e idee nazionaliste. Alle elezioni del 1919 i Fasci non eleggono nessuno. Dalla fine del 1920 Mussolini abbandona le idee di sinistra e si presenta come difensore della proprietà e della nazione contro i socialisti. Con le squadre d’azione e i soldi degli agrari il movimento cresce: nel 1921 entra in Parlamento con 35 deputati, eletti nei blocchi nazionali di Giolitti, e diventa il Partito nazionale fascista.",
        [
          [
            "origini",
            "Dice che nel 1919 il fascismo è un piccolo movimento con un programma confuso, in parte di sinistra",
          ],
          [
            "destra",
            "Dice che dal 1920-1921 diventa una forza di destra, contro i socialisti e a difesa della proprietà",
          ],
        ],
        [
          ["elezioni", "Ricorda il fallimento alle elezioni del 1919"],
          [
            "parlamento",
            "Ricorda l’ingresso in Parlamento nel 1921 con i blocchi nazionali",
          ],
          ["pnf", "Ricorda la nascita del Partito nazionale fascista nel 1921"],
        ]
      ),
      explain(
        "s05.fasci.squadrismo",
        "Che cos’è lo squadrismo e perché ha successo?",
        "Lo squadrismo è la violenza organizzata delle squadre d’azione fasciste, le camicie nere. Con le spedizioni punitive assaltano e bruciano Camere del lavoro, leghe contadine, cooperative e sedi socialiste, e picchiano o uccidono gli avversari. Agiscono soprattutto nella Pianura Padana, guidate da capi locali detti ras. Hanno successo perché gli agrari e alcuni industriali le finanziano, perché polizia e magistratura spesso lasciano fare, e perché i socialisti sono divisi. I liberali, inoltre, pensano di usare i fascisti contro la sinistra e di controllarli in seguito.",
        [
          [
            "violenza",
            "Dice che le squadre fasciste colpiscono con la violenza le organizzazioni socialiste e sindacali",
          ],
          [
            "appoggi",
            "Indica almeno un motivo del successo: soldi degli agrari, tolleranza delle autorità o divisione dei socialisti",
          ],
        ],
        [
          [
            "agrario",
            "Usa l’espressione fascismo agrario o nomina la Pianura Padana",
          ],
          ["ras", "Nomina i ras o uno di loro: Balbo, Grandi, Farinacci"],
          [
            "liberali",
            "Dice che i liberali pensano di servirsi dei fascisti e poi controllarli",
          ],
        ]
      ),
    ],
    lesson: [
      "Benito Mussolini viene dal socialismo. Nel 1912 dirige l’«Avanti!», il giornale del partito. Nel 1914 vuole l’entrata in guerra dell’Italia e lascia l’«Avanti!». Fonda allora un suo giornale, «Il Popolo d’Italia», e il partito lo espelle.",
      "Il 23 marzo 1919, a Milano, Mussolini fonda i Fasci di combattimento. La riunione si tiene in piazza San Sepolcro. Aderiscono reduci, nazionalisti e Arditi, gli ex soldati dei reparti d’assalto. Il programma di San Sepolcro è confuso: chiede le otto ore e la repubblica, come la sinistra, ma è anche nazionalista. Alle elezioni del 1919 i Fasci non eleggono nessun deputato.",
      "Dalla fine del 1920 Mussolini cambia strada. Lascia cadere le idee di sinistra. Si presenta come il difensore della proprietà privata e della nazione contro i socialisti. Trova così l’appoggio di chi ha avuto paura durante il Biennio rosso.",
      "Lo strumento sono le squadre d’azione, formate da uomini armati in camicia nera. Fanno «spedizioni punitive»: bruciano Camere del lavoro, cooperative, sedi di leghe contadine e di giornali. Picchiano con il manganello e uccidono. Colpiscono i socialisti e anche le leghe cattoliche. È lo squadrismo. Nasce nella Pianura Padana, dove gli agrari lo finanziano: per questo si parla di fascismo agrario. I capi locali sono detti ras: Italo Balbo a Ferrara, Dino Grandi a Bologna, Roberto Farinacci a Cremona.",
      "Lo squadrismo ha successo per più motivi. Polizia e magistratura spesso lasciano fare. I socialisti sono divisi e non organizzano una difesa. I liberali pensano di usare i fascisti contro la sinistra e di controllarli dopo. Nelle elezioni del maggio 1921 Giolitti li accoglie nelle sue liste, i «blocchi nazionali». Entrano alla Camera 35 fascisti, tra cui Mussolini.",
      "Nel novembre 1921 il movimento diventa un partito: il Partito nazionale fascista (PNF). Mussolini ne è il capo. Mussolini mette da parte l’idea della repubblica, per non avere contro il re. Non rinuncia però alle squadre.",
    ],
    title: "I Fasci di combattimento e lo squadrismo",
    unit,
  }),
  topic({
    after: ["s05.fasci"],
    id: "s05.marcia",
    items: [
      recall(
        "s05.marcia.anno",
        "In che anno avviene la marcia su Roma?",
        "1922"
      ),
      recall(
        "s05.marcia.facta",
        "Chi era il presidente del Consiglio al momento della marcia su Roma?",
        "Luigi Facta",
        ["Facta"]
      ),
      recall(
        "s05.marcia.re",
        "Quale re rifiuta di firmare lo stato d’assedio e dà a Mussolini l’incarico di formare il governo?",
        "Vittorio Emanuele III",
        [
          "Vittorio Emanuele terzo",
          "Vittorio Emanuele 3",
          "re Vittorio Emanuele III",
          "il re Vittorio Emanuele III",
          "Vittorio Emanuele III di Savoia",
          "re Vittorio Emanuele terzo",
          "Vittorio Emanuele",
          "re Vittorio Emanuele",
        ]
      ),
      recall(
        "s05.marcia.assedio",
        "Come si chiama il provvedimento di emergenza, chiesto da Facta, che dà i poteri all’esercito?",
        "Stato d’assedio",
        [
          "lo stato d’assedio",
          "stato di assedio",
          "lo stato di assedio",
          "stato dassedio",
        ]
      ),
      recall(
        "s05.marcia.quadrumviri",
        "Come sono chiamati i quattro capi fascisti che guidano la marcia su Roma?",
        "Quadrumviri",
        ["i quadrumviri", "quadrumvirato", "il quadrumvirato"]
      ),
      recall(
        "s05.marcia.bivacco",
        "Con quale nome è noto il discorso con cui Mussolini presenta il suo governo alla Camera, il 16 novembre 1922?",
        "Discorso del bivacco",
        ["il discorso del bivacco", "bivacco"]
      ),
      recall(
        "s05.marcia.granconsiglio",
        "Come si chiama l’organo del partito fascista, creato nel dicembre 1922, che decide la linea del governo?",
        "Gran Consiglio del fascismo",
        [
          "il Gran Consiglio del fascismo",
          "Gran Consiglio",
          "il Gran Consiglio",
          "Gran Consiglio fascista",
        ]
      ),
      explain(
        "s05.marcia.come",
        "Come arriva Mussolini al governo nell’ottobre 1922?",
        "Alla fine di ottobre del 1922 Mussolini organizza la marcia su Roma: le camicie nere, guidate dai quadrumviri, occupano edifici pubblici in molte città e si dirigono verso la capitale. È una prova di forza per costringere il governo a cedere, perché l’esercito potrebbe fermarle facilmente. Il presidente del Consiglio Facta chiede al re lo stato d’assedio, ma Vittorio Emanuele III rifiuta di firmarlo. Facta si dimette e il 30 ottobre il re dà a Mussolini l’incarico di formare il governo. Il fascismo arriva al potere con la minaccia della violenza, ma rispettando in apparenza le regole.",
        [
          [
            "marcia",
            "Dice che le camicie nere marciano su Roma per fare pressione sul governo",
          ],
          [
            "re",
            "Dice che il re rifiuta lo stato d’assedio e incarica Mussolini di formare il governo",
          ],
        ],
        [
          ["facta", "Nomina Facta e le sue dimissioni"],
          [
            "esercito",
            "Dice che l’esercito avrebbe potuto fermare facilmente i fascisti",
          ],
          ["data", "Colloca i fatti alla fine di ottobre del 1922"],
        ]
      ),
      explain(
        "s05.marcia.governo",
        "Che cosa fa Mussolini nei primi mesi da presidente del Consiglio?",
        "Mussolini guida un governo di coalizione: i ministri fascisti sono pochi, accanto a liberali, popolari e nazionalisti. Nel discorso del bivacco minaccia però il Parlamento, che gli dà comunque la fiducia e i pieni poteri. Poi crea due organi nuovi. Il Gran Consiglio del fascismo, organo del partito, decide la linea del governo al posto del Parlamento. La Milizia volontaria per la sicurezza nazionale trasforma le squadre in un corpo armato dello Stato, agli ordini di Mussolini. È la politica del «doppio binario»: accordo con i liberali e, insieme, minaccia della violenza.",
        [
          [
            "coalizione",
            "Dice che all’inizio Mussolini governa insieme a liberali e popolari",
          ],
          [
            "organi",
            "Nomina almeno uno dei nuovi organi: Gran Consiglio del fascismo o Milizia",
          ],
        ],
        [
          [
            "bivacco",
            "Ricorda il discorso del bivacco e la minaccia al Parlamento",
          ],
          [
            "binario",
            "Spiega il doppio binario: legalità apparente e minaccia della violenza",
          ],
          ["poteri", "Ricorda che il Parlamento vota fiducia e pieni poteri"],
        ]
      ),
    ],
    lesson: [
      "Nel 1922 lo Stato liberale è molto debole. I governi cambiano in fretta. Da febbraio il presidente del Consiglio è Luigi Facta, un uomo vicino a Giolitti con poca autorità. In estate uno sciopero generale contro le violenze fasciste fallisce. Mussolini segue due strade insieme: tratta con i politici liberali e minaccia con le squadre.",
      "Alla fine di ottobre organizza la marcia su Roma. La guidano quattro capi, i quadrumviri: Italo Balbo, Emilio De Bono, Cesare Maria De Vecchi e Michele Bianchi. Tra il 27 e il 28 ottobre le camicie nere occupano poste, stazioni e prefetture in molte città. Poi si dirigono verso la capitale. Per questo la marcia su Roma si ricorda con la data del 28 ottobre 1922. Mussolini resta a Milano.",
      "La marcia è una pressione, non una vera battaglia. L’esercito potrebbe fermare le squadre senza difficoltà. Facta chiede al re di firmare lo stato d’assedio, che dà i poteri all’esercito. Il re Vittorio Emanuele III rifiuta. Facta si dimette. Il 30 ottobre 1922 il re dà a Mussolini l’incarico di formare il governo.",
      "Il primo governo Mussolini è una coalizione. I ministri fascisti sono pochi. Ci sono anche liberali, popolari e nazionalisti. Il 16 novembre Mussolini si presenta alla Camera con il «discorso del bivacco». Dice che avrebbe potuto trasformare l’aula in un accampamento per le sue squadre. La Camera gli dà lo stesso la fiducia e poi i pieni poteri.",
      "Nei mesi seguenti Mussolini crea due organi nuovi. Il Gran Consiglio del fascismo (dicembre 1922) è un organo del partito, ma decide la linea del governo. La Milizia volontaria per la sicurezza nazionale (1923) trasforma le squadre in un corpo armato dello Stato, agli ordini di Mussolini. Gli storici parlano di «doppio binario»: rispetto apparente delle regole e minaccia continua della violenza.",
    ],
    title: "La marcia su Roma e Mussolini presidente del Consiglio",
    unit,
  }),
  topic({
    after: ["s05.marcia"],
    id: "s05.matteotti",
    items: [
      recall(
        "s05.matteotti.acerbo",
        "Come si chiama la legge elettorale del 1923 che dà due terzi dei seggi alla lista più votata?",
        "Legge Acerbo",
        ["la legge Acerbo", "Acerbo"]
      ),
      recall(
        "s05.matteotti.listone",
        "Con quale nome popolare è nota la lista guidata dai fascisti alle elezioni del 1924?",
        "Listone",
        ["il listone", "Lista nazionale", "la Lista nazionale"]
      ),
      recall(
        "s05.matteotti.chi",
        "Quale deputato socialista denuncia alla Camera, il 30 maggio 1924, le violenze e i brogli delle elezioni?",
        "Giacomo Matteotti",
        ["Matteotti"]
      ),
      recall(
        "s05.matteotti.anno",
        "In che anno viene ucciso Giacomo Matteotti?",
        "1924"
      ),
      recall(
        "s05.matteotti.aventino",
        "Come si chiama la protesta dei deputati dell’opposizione che abbandonano il Parlamento dopo il delitto Matteotti?",
        "Secessione dell’Aventino",
        [
          "la secessione dell’Aventino",
          "Aventino",
          "l’Aventino",
          "secessione aventiniana",
          "la secessione aventiniana",
          "secessione sull’Aventino",
        ]
      ),
      recall(
        "s05.matteotti.discorso",
        "In che anno Mussolini pronuncia il discorso del 3 gennaio, con cui si assume la responsabilità delle violenze fasciste?",
        "1925"
      ),
      explain(
        "s05.matteotti.delitto",
        "Perché viene ucciso Matteotti e come reagiscono le opposizioni?",
        "Alle elezioni dell’aprile 1924, tenute con la legge Acerbo, il listone fascista vince tra violenze e brogli. Il 30 maggio Giacomo Matteotti, segretario del Partito socialista unitario, denuncia tutto alla Camera e chiede di annullare il voto. Il 10 giugno viene rapito e ucciso da una squadra fascista. Il paese è indignato e Mussolini è in difficoltà. I deputati dell’opposizione lasciano il Parlamento: è la secessione dell’Aventino. Sperano che il re tolga l’incarico a Mussolini, ma il re non interviene e la protesta, senza altre azioni, fallisce.",
        [
          [
            "denuncia",
            "Dice che Matteotti è ucciso dai fascisti dopo aver denunciato violenze e brogli elettorali",
          ],
          [
            "aventino",
            "Dice che le opposizioni abbandonano il Parlamento con la secessione dell’Aventino",
          ],
        ],
        [
          ["acerbo", "Ricorda la legge Acerbo o le elezioni del 1924"],
          [
            "re",
            "Dice che gli aventiniani contano sul re, che però non interviene",
          ],
          ["crisi", "Dice che il delitto mette in difficoltà Mussolini"],
        ]
      ),
      explain(
        "s05.matteotti.gennaio",
        "Che cosa dice Mussolini nel discorso del 3 gennaio 1925 e perché è una svolta?",
        "Il 3 gennaio 1925 Mussolini parla alla Camera, dopo mesi di crisi per il delitto Matteotti. Dichiara di assumersi da solo la responsabilità politica, morale e storica di quanto è avvenuto. Sfida le opposizioni e minaccia di usare la forza. Nessuno lo ferma: il re tace e gli aventiniani sono fuori dall’aula. È una svolta perché finisce la fase del compromesso con lo Stato liberale e comincia la dittatura aperta, costruita subito dopo con le leggi fascistissime.",
        [
          [
            "responsabilita",
            "Dice che Mussolini si assume la responsabilità delle violenze fasciste",
          ],
          ["dittatura", "Dice che il discorso segna l’inizio della dittatura"],
        ],
        [
          [
            "minaccia",
            "Ricorda la minaccia di usare la forza contro gli avversari",
          ],
          [
            "crisi",
            "Collega il discorso alla crisi seguita al delitto Matteotti",
          ],
          ["leggi", "Annuncia le leggi fascistissime come passo successivo"],
        ]
      ),
    ],
    lesson: [
      "Mussolini vuole una maggioranza sicura in Parlamento. Nel novembre 1923 fa approvare una nuova legge elettorale, la legge Acerbo. La lista più votata, se supera il 25% dei voti, ottiene due terzi dei seggi. Nell’aprile 1924 si vota. I fascisti si presentano con liberali e altri alleati in una lista unica, il «listone». Il listone vince con circa il 65% dei voti, tra violenze e brogli. I brogli sono imbrogli nel voto e nel conteggio.",
      "Il 30 maggio 1924 il deputato Giacomo Matteotti parla alla Camera. È il segretario del Partito socialista unitario, il partito dei riformisti usciti dal Partito socialista nel 1922. Denuncia le violenze e i brogli e chiede di annullare le elezioni. Il 10 giugno viene rapito a Roma da una squadra fascista e ucciso. Il suo corpo è ritrovato in agosto.",
      "Il paese è scosso. I grandi giornali accusano il governo. Anche molti alleati liberali prendono le distanze. Per la prima volta Mussolini rischia di cadere.",
      "I deputati dell’opposizione decidono di non partecipare più ai lavori del Parlamento. È la secessione dell’Aventino. Il nome ricorda il colle su cui la plebe dell’antica Roma si ritirava per protesta. Sperano che il re tolga l’incarico a Mussolini. Ma la protesta resta solo morale. Le opposizioni sono divise e non chiamano il paese alla lotta. Il re non interviene.",
      "I fascisti più duri chiedono a Mussolini di farla finita con le opposizioni. Il 3 gennaio 1925 Mussolini parla alla Camera. Dichiara di assumersi da solo «la responsabilità politica, morale, storica» di quanto è avvenuto. Minaccia di usare la forza. Nessuno reagisce. Da questo discorso comincia la dittatura.",
    ],
    title: "Il delitto Matteotti, l’Aventino e il discorso del 3 gennaio 1925",
    unit,
  }),
  topic({
    after: ["s05.matteotti"],
    id: "s05.fascistissime",
    items: [
      recall(
        "s05.fascistissime.rocco",
        "Quale giurista prepara le leggi fascistissime?",
        "Alfredo Rocco",
        ["Rocco"]
      ),
      recall(
        "s05.fascistissime.podesta",
        "Come si chiama il capo del Comune nominato dal governo, che sostituisce il sindaco eletto?",
        "Podestà",
        ["il podestà"]
      ),
      recall(
        "s05.fascistissime.ovra",
        "Con quale sigla è nota la polizia politica del regime fascista?",
        "OVRA",
        ["l’OVRA", "lOVRA", "O.V.R.A."]
      ),
      recall(
        "s05.fascistissime.tribunale",
        "Come si chiama il tribunale creato nel 1926 per giudicare gli oppositori politici?",
        "Tribunale speciale",
        [
          "il Tribunale speciale",
          "Tribunale speciale per la difesa dello Stato",
          "il Tribunale speciale per la difesa dello Stato",
        ]
      ),
      recall(
        "s05.fascistissime.confino",
        "Come si chiama la pena che obbliga gli oppositori a vivere sorvegliati in un’isola o in un paese sperduto?",
        "Confino",
        ["il confino", "confino di polizia"]
      ),
      recall(
        "s05.fascistissime.gramsci",
        "Quale capo comunista è arrestato nel 1926 e muore nel 1937, dopo anni di carcere?",
        "Antonio Gramsci",
        ["Gramsci"]
      ),
      explain(
        "s05.fascistissime.cosa",
        "Che cosa sono le leggi fascistissime e che cosa stabiliscono?",
        "Sono le leggi approvate tra il 1925 e il 1926, preparate dal giurista Alfredo Rocco, che trasformano l’Italia in una dittatura. Il capo del governo risponde solo al re e non più al Parlamento, e il governo può fare le leggi. Nei Comuni il podestà nominato sostituisce il sindaco eletto. Sono sciolti tutti i partiti tranne quello fascista, sono chiusi i giornali di opposizione e sono vietati lo sciopero e i sindacati non fascisti. Lo Statuto albertino non è abolito, ma è svuotato.",
        [
          [
            "poteri",
            "Dice che i poteri si concentrano nel capo del governo, che non risponde più al Parlamento",
          ],
          [
            "liberta",
            "Dice che sono eliminati i partiti di opposizione o le libertà di stampa, associazione e sciopero",
          ],
        ],
        [
          ["anni", "Colloca le leggi nel 1925-1926"],
          ["rocco", "Nomina Alfredo Rocco"],
          ["podesta", "Ricorda il podestà al posto del sindaco"],
          ["statuto", "Dice che lo Statuto albertino resta ma è svuotato"],
        ]
      ),
      explain(
        "s05.fascistissime.repressione",
        "Con quali strumenti il regime fascista reprime gli oppositori?",
        "Il regime crea una polizia politica, l’OVRA, che sorveglia e arresta gli antifascisti. Il Tribunale speciale per la difesa dello Stato li condanna a lunghe pene di carcere: è il caso di Antonio Gramsci. Torna la pena di morte per i reati contro lo Stato. Molti oppositori sono mandati al confino, cioè obbligati a vivere sorvegliati in isole o paesi lontani. Altri fuggono all’estero, soprattutto in Francia, e da lì continuano la lotta: sono i fuoriusciti.",
        [
          [
            "organi",
            "Nomina almeno due strumenti tra OVRA, Tribunale speciale, confino e pena di morte",
          ],
          [
            "sorte",
            "Dice che gli oppositori finiscono in carcere, al confino o in esilio",
          ],
        ],
        [
          ["gramsci", "Porta l’esempio di Gramsci"],
          ["esilio", "Parla dei fuoriusciti o dell’antifascismo all’estero"],
        ]
      ),
    ],
    lesson: [
      "Dopo il discorso del 3 gennaio 1925 Mussolini costruisce la dittatura. Lo fa con una serie di leggi approvate tra il 1925 e il 1926: le leggi fascistissime. Le prepara il giurista Alfredo Rocco. Lo Statuto albertino, la costituzione del regno, non viene abolito. Resta però una forma vuota.",
      "Cambiano i poteri dello Stato. Il capo del governo risponde solo al re, non più al Parlamento. Il governo può fare le leggi da solo. Nei Comuni il sindaco eletto è sostituito dal podestà, nominato dal governo.",
      "Scompaiono le libertà. Sono ammessi solo i sindacati fascisti e lo sciopero è vietato. Nell’autunno 1926, dopo un attentato a Mussolini, vengono sciolti tutti i partiti tranne il Partito nazionale fascista. I giornali di opposizione sono chiusi. I deputati dell’Aventino perdono il seggio.",
      "Dal 1926 nasce anche un apparato di repressione. Il Tribunale speciale per la difesa dello Stato giudica gli oppositori. Torna la pena di morte per i reati contro lo Stato. Dal 1927 la polizia politica, l’OVRA, sorveglia e arresta gli antifascisti.",
      "Molti antifascisti sono mandati al confino: devono vivere sorvegliati in isole o paesi sperduti. Antonio Gramsci, capo dei comunisti, è arrestato nel 1926 e muore nel 1937 dopo anni di carcere. Altri fuggono all’estero, soprattutto in Francia: sono i fuoriusciti.",
      "Nel 1928 il Gran Consiglio del fascismo diventa un organo dello Stato. Una nuova legge elettorale prevede una sola lista: si può votare solo «sì» o «no». Nel 1929 il «sì» vince con quasi tutti i voti. L’Italia è uno Stato a partito unico. Restano però il re e la Chiesa, due poteri che Mussolini non può eliminare.",
    ],
    title: "Le leggi fascistissime e la dittatura",
    unit,
  }),
  topic({
    after: ["s05.fascistissime"],
    id: "s05.consenso",
    items: [
      recall(
        "s05.consenso.anno",
        "In che anno vengono firmati i Patti lateranensi?",
        "1929"
      ),
      recall(
        "s05.consenso.papa",
        "Quale papa regna quando vengono firmati i Patti lateranensi?",
        "Pio XI",
        [
          "papa Pio XI",
          "Pio undicesimo",
          "Pio 11",
          "papa Pio undicesimo",
          "papa Pio 11",
        ]
      ),
      recall(
        "s05.consenso.vaticano",
        "Quale piccolo Stato indipendente nasce con i Patti lateranensi?",
        "Città del Vaticano",
        [
          "la Città del Vaticano",
          "Stato della Città del Vaticano",
          "lo Stato della Città del Vaticano",
          "Vaticano",
          "il Vaticano",
          "Stato del Vaticano",
          "lo Stato del Vaticano",
        ]
      ),
      recall(
        "s05.consenso.concordato",
        "Come si chiama la parte dei Patti lateranensi che regola i rapporti tra Stato e Chiesa in Italia, come il matrimonio e l’insegnamento della religione?",
        "Concordato",
        ["il Concordato"]
      ),
      explain(
        "s05.consenso.patti",
        "Che cosa stabiliscono i Patti lateranensi e perché convengono a Mussolini?",
        "I Patti lateranensi sono firmati l’11 febbraio 1929 da Mussolini e dal cardinale Gasparri, per conto di papa Pio XI. Chiudono il conflitto tra Stato e Chiesa aperto dalla presa di Roma del 1870. Con il trattato la Chiesa riconosce il Regno d’Italia con Roma capitale e l’Italia riconosce lo Stato della Città del Vaticano. Una convenzione finanziaria risarcisce la Chiesa. Il concordato regola i rapporti tra Stato e Chiesa in Italia: il cattolicesimo è la sola religione dello Stato, il matrimonio in chiesa vale anche per lo Stato e la religione si insegna nelle scuole. Mussolini ottiene così l’appoggio della Chiesa e il consenso dei cattolici.",
        [
          [
            "riconoscimento",
            "Dice che Chiesa e Stato italiano si riconoscono a vicenda e che nasce la Città del Vaticano",
          ],
          [
            "consenso",
            "Dice che Mussolini guadagna l’appoggio della Chiesa e il consenso dei cattolici",
          ],
        ],
        [
          ["anno", "Colloca i Patti nel 1929"],
          [
            "concordato",
            "Indica un contenuto che riguarda la religione: cattolicesimo religione di Stato, matrimonio in chiesa valido per lo Stato o religione a scuola",
          ],
          ["conflitto", "Ricorda che il conflitto durava dal 1870"],
          ["denaro", "Ricorda il risarcimento in denaro alla Chiesa"],
        ]
      ),
    ],
    lesson: [
      "Il fascismo non governa solo con la paura: cerca anche il consenso, cioè l’approvazione della gente. Un passo decisivo è la pace con la Chiesa. Stato e Chiesa sono in conflitto dalla presa di Roma del 1870.",
      "L’11 febbraio 1929 Mussolini e il cardinale Pietro Gasparri, per conto di papa Pio XI, firmano i Patti lateranensi. Il nome viene dal palazzo del Laterano.",
      "I Patti hanno tre parti. Con il trattato la Chiesa riconosce il Regno d’Italia con Roma capitale, e l’Italia riconosce lo Stato della Città del Vaticano. Con la convenzione finanziaria l’Italia paga un risarcimento per la perdita dello Stato pontificio.",
      "La terza parte è il concordato, che regola i rapporti tra Stato e Chiesa in Italia. Il cattolicesimo è confermato come sola religione dello Stato. Il matrimonio in chiesa vale anche per lo Stato e la religione si insegna nelle scuole. Mussolini ottiene così l’appoggio della Chiesa e di milioni di cattolici.",
    ],
    title: "I Patti lateranensi",
    unit,
  }),
  topic({
    after: ["s05.consenso"],
    id: "s05.propaganda",
    items: [
      recall(
        "s05.consenso.balilla",
        "Come si chiamavano i ragazzi tra gli otto e i quattordici anni inquadrati nell’organizzazione giovanile fascista?",
        "Balilla",
        ["i Balilla"]
      ),
      recall(
        "s05.consenso.luce",
        "Quale istituto produceva i cinegiornali proiettati nei cinema prima dei film?",
        "Istituto Luce",
        ["l’Istituto Luce", "Luce", "Istituto nazionale Luce"]
      ),
      recall(
        "s05.consenso.dopolavoro",
        "Quale organizzazione fascista si occupa del tempo libero dei lavoratori, con gite, sport e spettacoli?",
        "Opera nazionale Dopolavoro",
        [
          "l’Opera nazionale Dopolavoro",
          "Dopolavoro",
          "il Dopolavoro",
          "OND",
          "Opera nazionale del Dopolavoro",
          "l’Opera nazionale del Dopolavoro",
        ]
      ),
      explain(
        "s05.consenso.strumenti",
        "Con quali strumenti il fascismo costruisce il consenso?",
        "Il fascismo non si regge solo sulla repressione: vuole l’approvazione delle masse. Usa la propaganda e il culto del duce, con le adunate, i discorsi alla radio e i cinegiornali dell’Istituto Luce, mentre la stampa è controllata. Educa i giovani con la scuola, il libro unico e le organizzazioni giovanili come i Balilla. Organizza il tempo libero dei lavoratori con il Dopolavoro. Si accorda con la Chiesa con i Patti lateranensi. Esalta la Roma antica e spinge le donne al ruolo di madri con la battaglia demografica.",
        [
          [
            "propaganda",
            "Nomina la propaganda attraverso radio, cinema, stampa o culto del duce",
          ],
          [
            "giovani",
            "Nomina il controllo della scuola o le organizzazioni giovanili fasciste",
          ],
        ],
        [
          [
            "dopolavoro",
            "Nomina il Dopolavoro o il controllo del tempo libero",
          ],
          ["chiesa", "Nomina l’accordo con la Chiesa"],
          [
            "donne",
            "Nomina la battaglia demografica o il ruolo assegnato alle donne",
          ],
        ]
      ),
    ],
    lesson: [
      "Il fascismo non governa solo con la paura. Cerca il consenso, cioè l’approvazione della gente. Con i Patti lateranensi del 1929, l’accordo con la Chiesa, ha ottenuto l’appoggio dei cattolici. Ma vuole conquistare tutta la società.",
      "Mussolini si fa chiamare duce, che significa capo e guida. Parla alla folla dal balcone di Palazzo Venezia, a Roma. Il suo ritratto e le sue frasi sono dappertutto. Il regime si richiama alla Roma antica: da lì vengono il fascio littorio e il saluto romano.",
      "Il regime vuole formare i giovani. La scuola è controllata e dal 1930 le elementari usano un libro unico di Stato. Bambini e ragazzi entrano nell’Opera nazionale Balilla, nata nel 1926. Tra gli otto e i quattordici anni i maschi sono Balilla, poi Avanguardisti. Le bambine sono Piccole italiane. Portano la divisa, fanno ginnastica ed esercizi militari. Imparano il motto fascista «credere, obbedire, combattere». Nel 1931 i professori universitari devono giurare fedeltà al regime: su più di mille, solo una dozzina rifiuta.",
      "Il regime usa i nuovi mezzi di comunicazione di massa. La radio di Stato trasmette i discorsi del duce. Nei cinema, prima del film, passano i cinegiornali dell’Istituto Luce. I giornali ricevono ordini su che cosa scrivere. L’Opera nazionale Dopolavoro organizza il tempo libero dei lavoratori: gite, sport, spettacoli.",
      "Anche la famiglia è coinvolta. Mussolini vuole più nascite: è la battaglia demografica. Le famiglie numerose ricevono premi. La donna deve essere soprattutto moglie e madre. Negli anni Trenta il consenso è largo. Ma è un consenso costruito senza libertà: chi non è d’accordo non può dirlo.",
    ],
    title: "La costruzione del consenso",
    unit,
  }),
  topic({
    after: ["s05.fascistissime"],
    id: "s05.economia",
    items: [
      recall(
        "s05.economia.quota",
        "Con quale espressione è nota la rivalutazione della lira a 90 lire per una sterlina?",
        "Quota novanta",
        ["Quota 90", "la Quota novanta", "la Quota 90"]
      ),
      recall(
        "s05.economia.grano",
        "Come si chiama la campagna lanciata nel 1925 per produrre in Italia tutto il grano necessario?",
        "Battaglia del grano",
        ["la battaglia del grano"]
      ),
      recall(
        "s05.economia.littoria",
        "Con quale nome viene fondata, nelle paludi pontine bonificate, la città oggi chiamata Latina?",
        "Littoria"
      ),
      recall(
        "s05.economia.corporativismo",
        "Come si chiama il sistema fascista che riunisce padroni e lavoratori di ogni settore in organi controllati dallo Stato?",
        "Corporativismo",
        [
          "il corporativismo",
          "sistema corporativo",
          "il sistema corporativo",
          "corporazioni",
          "le corporazioni",
        ]
      ),
      recall(
        "s05.economia.iri",
        "Con quale sigla è noto l’istituto creato nel 1933 con cui lo Stato prende il controllo di grandi industrie in crisi?",
        "IRI",
        [
          "l’IRI",
          "Istituto per la Ricostruzione Industriale",
          "Istituto per la Ricostruzione Industriale (IRI)",
        ]
      ),
      recall(
        "s05.economia.autarchia",
        "Come si chiama la politica che punta a produrre tutto in Italia, senza importare dall’estero?",
        "Autarchia",
        ["l’autarchia", "autarchia economica"]
      ),
      recall(
        "s05.economia.carta",
        "Come si chiama il documento del 1927 che fissa i principi del corporativismo fascista?",
        "Carta del lavoro",
        ["la Carta del lavoro"]
      ),
      explain(
        "s05.economia.fasi",
        "Quali sono le fasi della politica economica di Mussolini?",
        "Dal 1922 al 1925 il governo segue una linea liberista: poca spesa pubblica e libertà alle imprese. Dal 1925 lo Stato interviene sempre di più. Mussolini rivaluta la lira con la Quota novanta, alza i dazi, lancia la battaglia del grano e la bonifica delle paludi. Dopo la crisi del 1929 lo Stato salva banche e industrie con l’IMI e l’IRI e diventa proprietario di grandi imprese. Dal 1935-1936, dopo le sanzioni per la guerra d’Etiopia, il regime sceglie l’autarchia. I costi ricadono soprattutto su operai e contadini, e il Sud resta arretrato.",
        [
          [
            "intervento",
            "Dice che dopo una prima fase liberista lo Stato interviene sempre di più nell’economia",
          ],
          [
            "misure",
            "Nomina almeno due misure tra Quota novanta, battaglia del grano, bonifiche, IRI e autarchia",
          ],
        ],
        [
          ["crisi", "Collega IMI e IRI alla crisi del 1929"],
          ["sanzioni", "Collega l’autarchia alle sanzioni per l’Etiopia"],
          [
            "limiti",
            "Indica un limite: salari bassi, sacrifici per i lavoratori o Sud arretrato",
          ],
        ]
      ),
      explain(
        "s05.economia.corporazioni",
        "Che cos’è il corporativismo fascista?",
        "È il modo in cui il fascismo organizza il lavoro. Parte dall’idea che padroni e lavoratori non devono lottare tra loro, ma collaborare per l’interesse della nazione. Lo sciopero e la serrata sono vietati ed esistono solo i sindacati fascisti. La Carta del lavoro del 1927 fissa questi principi, e nel 1934 nascono le corporazioni: organi dello Stato che riuniscono, settore per settore, datori di lavoro e lavoratori. Il regime lo presenta come una terza via tra capitalismo e socialismo. In pratica favorisce gli industriali, perché i lavoratori non possono più difendere i salari.",
        [
          [
            "collaborazione",
            "Dice che padroni e lavoratori devono collaborare nelle corporazioni, sotto il controllo dello Stato",
          ],
          [
            "sciopero",
            "Dice che lo sciopero è vietato o che i lavoratori perdono la possibilità di difendersi",
          ],
        ],
        [
          ["terza", "Parla di terza via tra capitalismo e socialismo"],
          ["carta", "Nomina la Carta del lavoro del 1927"],
          [
            "industriali",
            "Dice che il sistema favorisce in pratica gli industriali",
          ],
        ]
      ),
    ],
    lesson: [
      "Nei primi anni, dal 1922 al 1925, il governo Mussolini lascia libertà alle imprese. Riduce la spesa pubblica e le tasse sulle aziende. È una politica liberista. La produzione cresce, ma crescono anche i prezzi e la lira perde valore.",
      "Dal 1925 lo Stato interviene sempre di più. Nel 1926 Mussolini annuncia la «Quota novanta»: la lira deve salire fino a 90 lire per una sterlina. L’obiettivo è raggiunto nel 1927. I prezzi scendono e comprare all’estero costa meno. Ma vendere all’estero diventa più difficile e i salari vengono ridotti. Il regime alza i dazi per proteggere i prodotti italiani.",
      "Nel 1925 parte la «battaglia del grano». L’Italia deve produrre tutto il grano che consuma. La produzione aumenta, ma a danno di altre colture come la vite e l’olivo. Il regime avvia anche la bonifica delle terre paludose. Il risultato più noto sono le paludi pontine, a sud di Roma, dove nascono città nuove come Littoria, oggi Latina. I risultati complessivi restano sotto le promesse.",
      "Il fascismo vuole eliminare la lotta di classe. Sciopero e serrata sono vietati. La Carta del lavoro del 1927 afferma che padroni e lavoratori devono collaborare per la nazione. Nel 1934 nascono le corporazioni: organi dello Stato che riuniscono, per ogni settore, datori di lavoro e lavoratori. È il corporativismo, presentato come una «terza via» tra capitalismo e socialismo. In pratica favorisce gli industriali, e i salari restano bassi.",
      "La crisi del 1929 colpisce anche l’Italia. Lo Stato salva banche e industrie con due enti: l’IMI (1931), che presta denaro alle imprese, e l’IRI (1933), che prende il controllo di grandi aziende. Lo Stato diventa così proprietario di una parte importante dell’industria. Avvia anche molti lavori pubblici: strade, ferrovie, edifici.",
      "Dal 1935-1936, dopo le sanzioni per la guerra d’Etiopia, la parola d’ordine è autarchia. L’Italia deve bastare a se stessa e produrre tutto senza importare. Questo costa sacrifici soprattutto a operai e contadini. Il divario tra Nord e Sud resta.",
    ],
    title: "La politica economica di Mussolini",
    unit,
  }),
  topic({
    after: ["s05.propaganda", "s05.economia"],
    id: "s05.etiopia",
    items: [
      recall(
        "s05.etiopia.anno",
        "In che anno l’Italia attacca l’Etiopia?",
        "1935"
      ),
      recall(
        "s05.etiopia.negus",
        "Come si chiamava il negus, cioè l’imperatore d’Etiopia, al momento dell’attacco italiano?",
        "Hailé Selassié",
        [
          "Hailè Selassiè",
          "Haile Selassie I",
          "Selassié",
          "il negus Hailé Selassié",
          "negus Hailé Selassié",
          "Hailé Selassié I",
          "Ailé Selassié",
          "Hailé Sellassié",
          "Haile Sellassie I",
        ]
      ),
      recall(
        "s05.etiopia.capitale",
        "In quale capitale entrano le truppe italiane il 5 maggio 1936?",
        "Addis Abeba",
        ["ad Addis Abeba", "Addis Ababa"]
      ),
      recall(
        "s05.etiopia.impero",
        "In che anno Mussolini proclama la nascita dell’Impero?",
        "1936"
      ),
      recall(
        "s05.etiopia.societa",
        "Quale organizzazione internazionale condanna l’Italia per l’aggressione all’Etiopia?",
        "Società delle Nazioni",
        [
          "la Società delle Nazioni",
          "SdN",
          "Lega delle Nazioni",
          "la Lega delle Nazioni",
        ]
      ),
      recall(
        "s05.etiopia.sanzioni",
        "Come si chiamano le misure economiche punitive decise contro l’Italia per la guerra d’Etiopia?",
        "Sanzioni",
        ["le sanzioni", "sanzioni economiche", "le sanzioni economiche"]
      ),
      explain(
        "s05.etiopia.guerra",
        "Perché Mussolini decide di conquistare l’Etiopia e come si svolge la guerra?",
        "Mussolini vuole un impero per dare prestigio al regime, vendicare la sconfitta di Adua del 1896 e promettere terra ai contadini italiani. Il 3 ottobre 1935 l’Italia attacca l’Etiopia, uno Stato africano indipendente e membro della Società delle Nazioni. L’esercito, guidato da Badoglio e Graziani, è molto superiore e usa anche i gas, vietati dagli accordi internazionali. Il 5 maggio 1936 gli italiani entrano ad Addis Abeba e il negus Hailé Selassié va in esilio. Il 9 maggio Mussolini proclama l’Impero e il re diventa imperatore d’Etiopia.",
        [
          [
            "motivi",
            "Indica almeno un motivo: prestigio del regime, rivincita di Adua o terra per i contadini",
          ],
          [
            "esito",
            "Dice che la guerra si chiude nel 1936 con la presa di Addis Abeba e la proclamazione dell’Impero",
          ],
        ],
        [
          ["gas", "Ricorda l’uso dei gas contro gli etiopi"],
          ["capi", "Nomina Badoglio, Graziani o il negus Hailé Selassié"],
          ["anno", "Colloca l’attacco nell’ottobre 1935"],
        ]
      ),
      explain(
        "s05.etiopia.conseguenze",
        "Quali conseguenze ha la guerra d’Etiopia per l’Italia?",
        "La Società delle Nazioni condanna l’aggressione e decide sanzioni economiche contro l’Italia. Le sanzioni sono poco efficaci, perché non riguardano il petrolio e paesi come la Germania e gli Stati Uniti non le applicano. La propaganda le usa per unire il paese attorno al duce: è il momento di massimo consenso. In economia il regime risponde con l’autarchia. In politica estera l’Italia si allontana da Francia e Gran Bretagna e si avvicina alla Germania di Hitler, che non aveva applicato le sanzioni.",
        [
          [
            "sanzioni",
            "Dice che la Società delle Nazioni impone sanzioni economiche all’Italia",
          ],
          [
            "germania",
            "Dice che l’Italia si allontana da Francia e Gran Bretagna e si avvicina alla Germania di Hitler",
          ],
        ],
        [
          [
            "consenso",
            "Dice che il consenso al regime tocca il punto più alto",
          ],
          ["autarchia", "Collega le sanzioni alla politica dell’autarchia"],
          ["inefficaci", "Dice che le sanzioni sono poco efficaci"],
        ]
      ),
      explain(
        "s05.etiopia.bilancio",
        "Ripercorri le tappe con cui il fascismo conquista il potere e trasforma l’Italia liberale in una dittatura. Perché lo Stato liberale non riesce a fermarlo?",
        "Il fascismo nasce nel 1919 nella crisi del dopoguerra, tra il Biennio rosso e il mito della vittoria mutilata. Con lo squadrismo ottiene l’appoggio di agrari, industriali e ceto medio, spaventati dal socialismo. Nel 1922, con la marcia su Roma, il re affida il governo a Mussolini. Dopo il delitto Matteotti e il discorso del 3 gennaio 1925, le leggi fascistissime cancellano partiti e libertà. Il regime cerca poi il consenso con la propaganda, i Patti lateranensi e la conquista dell’Etiopia. Lo Stato liberale non lo ferma perché i governi sono deboli, i liberali credono di poterlo usare, la sinistra è divisa e il re sceglie di non opporsi.",
        [
          [
            "tappe",
            "Indica in ordine almeno tre tappe tra nascita dei Fasci, marcia su Roma, delitto Matteotti, discorso del 3 gennaio e leggi fascistissime",
          ],
          [
            "cause",
            "Indica almeno due cause della sconfitta dello Stato liberale: governi deboli, illusione dei liberali, divisione della sinistra, scelte del re, paura del socialismo",
          ],
        ],
        [
          [
            "dopoguerra",
            "Collega la nascita del fascismo alla crisi del dopoguerra",
          ],
          ["violenza", "Ricorda il ruolo della violenza squadrista"],
          [
            "consenso",
            "Dice che il regime unisce repressione e ricerca del consenso",
          ],
          ["re", "Ricorda le responsabilità del re nel 1922 o nel 1924"],
        ]
      ),
    ],
    lesson: [
      "Negli anni Venti la politica estera di Mussolini è prudente. Negli anni Trenta cambia. Mussolini vuole un impero. Cerca prestigio per il regime e la rivincita della sconfitta di Adua del 1896. Promette terra ai contadini italiani. Una guerra vittoriosa serve anche a far dimenticare le difficoltà economiche.",
      "L’obiettivo è l’Etiopia, uno Stato africano indipendente e membro della Società delle Nazioni. Il suo imperatore, detto negus, è Hailé Selassié. Il 3 ottobre 1935 l’Italia attacca partendo dalle sue colonie, Eritrea e Somalia. I comandanti principali sono Pietro Badoglio, a nord, e Rodolfo Graziani, a sud. L’esercito italiano è molto più forte. Usa gli aerei e anche i gas, vietati dagli accordi internazionali. Colpisce anche la popolazione civile.",
      "Il 5 maggio 1936 le truppe italiane entrano nella capitale, Addis Abeba. Il negus va in esilio. Il 9 maggio Mussolini proclama l’Impero. Il re Vittorio Emanuele III prende il titolo di imperatore d’Etiopia. La resistenza etiope però continua, e gli italiani la reprimono con durezza.",
      "La Società delle Nazioni condanna l’aggressione. Decide contro l’Italia le sanzioni economiche: gli Stati membri non devono venderle alcune merci. Le sanzioni non riguardano però il petrolio. Inoltre la Germania e gli Stati Uniti non fanno parte della Società e continuano a commerciare con l’Italia. Le sanzioni hanno quindi poco effetto. La propaganda le usa per unire gli italiani attorno al duce. È il momento di massimo consenso. Il regime risponde con l’autarchia.",
      "La guerra cambia le alleanze. L’Italia si allontana da Francia e Gran Bretagna e si avvicina alla Germania di Hitler. Da questa strada verranno l’alleanza con il nazismo, le leggi razziali del 1938 e la guerra.",
    ],
    title: "La conquista dell’Etiopia",
    unit,
  }),
];
