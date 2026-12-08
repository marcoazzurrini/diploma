import { explain, recall, topic } from "./build.ts";

const unit = "Verso la Seconda guerra mondiale";

/**
 * Unit 8 of the programme: the road to the Second World War, from the Spanish
 * civil war and the Rome-Berlin Axis to appeasement, Munich and the
 * Molotov-Ribbentrop pact, with Japan's expansion in Asia. It stops on the
 * eve of 1 September 1939.
 */
export const preparativiDiGuerra = [
  topic({
    id: "s08.spagna-crisi",
    items: [
      recall(
        "s08.spagna-crisi.repubblica",
        "In che anno la Spagna diventa una repubblica, dopo la caduta della dittatura di Primo de Rivera?",
        "1931"
      ),
      recall(
        "s08.spagna-crisi.re",
        "Quale re lascia la Spagna nel 1931?",
        "Alfonso XIII",
        [
          "re Alfonso XIII",
          "il re Alfonso XIII",
          "Alfonso tredicesimo",
          "Alfonso 13",
          "Alfonso XIII di Borbone",
          "Alfonso XIII di Spagna",
        ]
      ),
      recall(
        "s08.spagna-crisi.falange",
        "Come si chiama il movimento spagnolo ispirato al fascismo italiano, fondato da José Antonio Primo de Rivera?",
        "Falange",
        ["la Falange", "Falange spagnola", "la Falange spagnola"]
      ),
      recall(
        "s08.spagna-crisi.asturie",
        "In quale regione della Spagna insorgono i minatori nel 1934?",
        "Asturie",
        ["le Asturie", "nelle Asturie"]
      ),
      recall(
        "s08.spagna-crisi.fronte",
        "Come si chiama l’alleanza dei partiti di sinistra che vince le elezioni spagnole del febbraio 1936?",
        "Fronte popolare",
        ["il Fronte popolare"]
      ),
      recall(
        "s08.spagna-crisi.marocco",
        "Da quale territorio spagnolo in Africa parte la rivolta dei militari nel luglio 1936?",
        "Marocco",
        [
          "il Marocco",
          "dal Marocco",
          "Marocco spagnolo",
          "il Marocco spagnolo",
          "dal Marocco spagnolo",
        ]
      ),
      recall(
        "s08.spagna-crisi.inizio",
        "In che anno comincia la guerra civile spagnola?",
        "1936"
      ),
      explain(
        "s08.spagna-crisi.cause",
        "Quali sono le cause della guerra civile spagnola?",
        "La Spagna degli anni Trenta è un paese arretrato e diviso. La terra è in mano a pochi latifondisti e i contadini sono poveri. Nel 1931 nasce la repubblica, che tenta la riforma agraria e riduce il peso dell’esercito e della Chiesa. Proprietari terrieri, ufficiali e vescovi la combattono, e dal 1933 la destra cancella le riforme. Quando nel febbraio 1936 vince il Fronte popolare delle sinistre, la destra teme una rivoluzione comunista. Nel luglio 1936 un gruppo di generali tenta il colpo di Stato. Il loro capo diventa presto Francisco Franco.",
        [
          [
            "divisione",
            "Dice che la Spagna è divisa tra le sinistre e le forze conservatrici: latifondisti, esercito, Chiesa",
          ],
          [
            "colpo",
            "Dice che la guerra nasce dal colpo di Stato militare del luglio 1936 contro il governo del Fronte popolare",
          ],
        ],
        [
          ["repubblica", "Ricorda la nascita della repubblica nel 1931"],
          [
            "riforme",
            "Nomina le riforme repubblicane, per esempio la riforma agraria",
          ],
          ["paura", "Ricorda la paura di una rivoluzione comunista"],
        ]
      ),
      explain(
        "s08.spagna-crisi.bienni",
        "Che cosa succede in Spagna tra la nascita della repubblica e le elezioni del 1936?",
        "Dal 1931 al 1933 governano repubblicani e socialisti, con Manuel Azaña. Fanno la riforma agraria, aprono l’esercito a tutti i ceti e tolgono alla Chiesa parte del suo ruolo nella scuola. Sono gli anni detti «biennio rosso». Nel 1933 le elezioni le vince la destra, che cancella gran parte delle riforme: è il «biennio nero». Cresce la violenza, e nel 1934 la rivolta dei minatori delle Asturie è repressa nel sangue.",
        [
          [
            "rosso",
            "Dice che dal 1931 al 1933 la sinistra governa e fa riforme",
          ],
          ["nero", "Dice che dal 1933 la destra governa e cancella le riforme"],
        ],
        [
          ["asturie", "Ricorda la rivolta delle Asturie del 1934"],
          ["azana", "Nomina Manuel Azaña"],
          [
            "bersagli",
            "Indica che le riforme colpiscono latifondo, esercito o Chiesa",
          ],
        ]
      ),
    ],
    lesson: [
      "All’inizio degli anni Trenta la Spagna è un paese arretrato. L’industria c’è solo in Catalogna e nei Paesi Baschi. Nelle campagne la terra appartiene a pochi latifondisti, cioè grandi proprietari, e i contadini vivono in miseria. Tra operai e contadini si diffondono idee anarchiche, socialiste e comuniste.",
      "Nel 1930 cade la dittatura del generale Miguel Primo de Rivera, che durava dal 1923. Nel 1931 repubblicani e socialisti vincono le elezioni nelle grandi città. Il re Alfonso XIII lascia il paese e la Spagna diventa una repubblica.",
      "Il governo del repubblicano Manuel Azaña fa riforme coraggiose. Toglie terra ai latifondi per darla ai contadini: è la riforma agraria. Apre l’esercito a tutti i ceti. Riduce il ruolo della Chiesa nella scuola. Gli anni 1931-1933 sono detti «biennio rosso».",
      "Queste riforme colpiscono latifondisti, ufficiali e vescovi. Perciò essi diventano nemici della repubblica. Nel 1933 le elezioni le vince la destra, che cancella gran parte delle riforme: è il «biennio nero».",
      "Nello stesso 1933 nasce la Falange, movimento ispirato al fascismo italiano, fondato da José Antonio Primo de Rivera, figlio dell’ex dittatore. Le violenze crescono. Nel 1934 i minatori delle Asturie insorgono e l’esercito li reprime nel sangue.",
      "Nel febbraio 1936 repubblicani, socialisti e comunisti si presentano uniti nel Fronte popolare e vincono le elezioni. Il paese però non trova pace. La destra teme una rivoluzione comunista come quella russa.",
      "Nel luglio 1936 un gruppo di generali tenta un colpo di Stato, cioè la presa del potere con la forza. La rivolta parte dalle truppe del Marocco spagnolo. Il capo dei ribelli diventa presto il generale Francisco Franco. Il governo resiste con i reparti rimasti fedeli e con le milizie operaie. La Spagna è divisa in due: comincia la guerra civile.",
    ],
    title: "La crisi spagnola: dalla repubblica al colpo di Stato",
    unit,
  }),
  topic({
    after: ["s08.spagna-crisi"],
    id: "s08.spagna-guerra",
    items: [
      recall(
        "s08.spagna-guerra.franco",
        "Quale generale guida i nazionalisti nella guerra civile spagnola?",
        "Francisco Franco",
        [
          "Franco",
          "generale Franco",
          "il generale Franco",
          "generale Francisco Franco",
          "il generale Francisco Franco",
        ]
      ),
      recall(
        "s08.spagna-guerra.brigate",
        "Come si chiamano i reparti di volontari antifascisti venuti da molti paesi per difendere la repubblica spagnola?",
        "Brigate internazionali",
        ["le Brigate internazionali", "Brigata internazionale", "Brigate"]
      ),
      recall(
        "s08.spagna-guerra.guernica",
        "Quale città basca è distrutta da un bombardamento aereo nell’aprile 1937?",
        "Guernica",
        ["Gernika"]
      ),
      recall(
        "s08.spagna-guerra.condor",
        "Come si chiama l’unità dell’aviazione tedesca mandata da Hitler in aiuto di Franco?",
        "Legione Condor",
        ["la Legione Condor", "Condor", "la Condor", "Legion Condor"]
      ),
      recall(
        "s08.spagna-guerra.guadalajara",
        "In quale battaglia del marzo 1937 le truppe mandate da Mussolini sono sconfitte dai repubblicani?",
        "Guadalajara",
        [
          "la battaglia di Guadalajara",
          "battaglia di Guadalajara",
          "a Guadalajara",
        ]
      ),
      recall(
        "s08.spagna-guerra.fine",
        "In che anno finisce la guerra civile spagnola?",
        "1939"
      ),
      recall(
        "s08.spagna-guerra.non-intervento",
        "Con quale espressione si indica la scelta di Francia e Gran Bretagna di non aiutare la repubblica spagnola?",
        "Non intervento",
        [
          "il non intervento",
          "politica del non intervento",
          "la politica del non intervento",
          "politica di non intervento",
          "nonintervento",
        ]
      ),
      explain(
        "s08.spagna-guerra.internazionale",
        "Perché la guerra civile spagnola diventa un conflitto internazionale?",
        "Perché le potenze straniere si schierano. Italia fascista e Germania nazista aiutano Franco con soldati, armi e aerei: Mussolini manda decine di migliaia di uomini, Hitler la Legione Condor. La repubblica riceve aiuti solo dall’Unione Sovietica e dai volontari delle Brigate internazionali. Francia e Gran Bretagna scelgono il «non intervento». La Spagna diventa così il primo scontro armato tra fascismo e antifascismo. Inoltre avvicina ancora di più Mussolini e Hitler.",
        [
          [
            "asse",
            "Dice che Italia e Germania aiutano Franco con uomini e mezzi",
          ],
          [
            "democrazie",
            "Dice che Francia e Gran Bretagna non intervengono a difesa della repubblica",
          ],
        ],
        [
          ["urss", "Ricorda l’aiuto dell’Unione Sovietica alla repubblica"],
          ["brigate", "Nomina le Brigate internazionali"],
          [
            "scontro",
            "Definisce la guerra uno scontro tra fascismo e antifascismo",
          ],
        ]
      ),
      explain(
        "s08.spagna-guerra.esito",
        "Perché vincono i nazionalisti e quali conseguenze ha la loro vittoria?",
        "I nazionalisti vincono per due ragioni. La prima è la superiorità di uomini e mezzi, grazie agli aiuti italiani e tedeschi. La seconda sono le divisioni dei repubblicani: comunisti legati a Mosca da una parte, anarchici e comunisti del POUM dall’altra arrivano a combattersi tra loro. Nel 1939 cadono la Catalogna e poi Madrid. Franco instaura una dittatura che dura fino al 1975 e fa fucilare migliaia di avversari. In Europa la sua vittoria appare come un successo di fascismo e nazismo sulle democrazie.",
        [
          [
            "aiuti",
            "Indica gli aiuti di Italia e Germania come causa della vittoria",
          ],
          [
            "dittatura",
            "Dice che Franco instaura una dittatura, durata fino al 1975",
          ],
        ],
        [
          ["divisioni", "Ricorda le divisioni interne al fronte repubblicano"],
          ["repressione", "Ricorda la repressione degli avversari"],
          [
            "europa",
            "Dice che la vittoria è vista come un successo di fascismo e nazismo",
          ],
        ]
      ),
    ],
    lesson: [
      "Dal luglio 1936 in Spagna ci sono due schieramenti. I repubblicani difendono il governo eletto. I nazionalisti seguono i generali ribelli e hanno l’appoggio della Chiesa cattolica. Il loro capo è Francisco Franco.",
      "La guerra diventa subito internazionale, perché le potenze straniere si schierano. Mussolini manda a Franco decine di migliaia di soldati, presentati come «volontari». Hitler manda la Legione Condor, un’unità dell’aviazione. Nell’aprile 1937 gli aerei della Legione Condor distruggono la città basca di Guernica e uccidono centinaia di civili. Pablo Picasso dedica alla strage un quadro famoso.",
      "Francia e Gran Bretagna scelgono invece il «non intervento»: non mandano aiuti alla repubblica, perché temono una guerra europea. L’unico Stato che la sostiene davvero è l’Unione Sovietica di Stalin, che manda armi. In cambio i comunisti pesano sempre di più nel governo repubblicano.",
      "Arrivano però volontari antifascisti da molti paesi. Formano le Brigate internazionali, organizzate dal Komintern, l’organizzazione dei partiti comunisti guidata da Mosca. Per la repubblica combattono anche lo scrittore britannico George Orwell e l’antifascista italiano Carlo Rosselli. Lo scrittore americano Ernest Hemingway racconta la guerra come giornalista. Nel marzo 1937, a Guadalajara, i volontari italiani antifascisti contribuiscono a sconfiggere le truppe di Mussolini. La Spagna è così il primo scontro armato tra fascismo e antifascismo.",
      "I repubblicani sono divisi. I comunisti legati a Mosca vogliono prima di tutto vincere la guerra. Gli anarchici e i comunisti del POUM, un partito ostile a Stalin, vogliono subito la rivoluzione sociale. Nel maggio 1937 a Barcellona si combattono tra loro.",
      "I nazionalisti hanno più uomini e più mezzi, grazie agli aiuti italiani e tedeschi. Perciò avanzano poco a poco. All’inizio del 1939 cade la Catalogna e a marzo cade Madrid. La guerra è costata circa mezzo milione di morti.",
      "Franco prende il potere con il titolo di caudillo, che equivale a duce. Fa fucilare migliaia di avversari. La sua dittatura dura fino alla sua morte, nel 1975. In Europa la sua vittoria appare come un successo di fascismo e nazismo sulle democrazie.",
    ],
    title: "La guerra civile spagnola (1936-1939)",
    unit,
  }),
  topic({
    after: ["s08.spagna-guerra"],
    id: "s08.instabilita",
    items: [
      recall(
        "s08.instabilita.dollfuss",
        "Quale cancelliere austriaco è ucciso dai nazisti nel 1934?",
        "Engelbert Dollfuss",
        [
          "Dollfuss",
          "Dolfuss",
          "Engelbert Dolfuss",
          "cancelliere Dollfuss",
          "il cancelliere Dollfuss",
          "Dollfuß",
        ]
      ),
      recall(
        "s08.instabilita.brennero",
        "A quale passo alpino Mussolini manda alcune divisioni nel 1934, per difendere l’indipendenza dell’Austria?",
        "Brennero",
        [
          "il Brennero",
          "al Brennero",
          "passo del Brennero",
          "il passo del Brennero",
          "valico del Brennero",
        ]
      ),
      recall(
        "s08.instabilita.stresa",
        "In quale città italiana si incontrano nel 1935 Italia, Francia e Gran Bretagna per rispondere al riarmo tedesco?",
        "Stresa",
        ["a Stresa"]
      ),
      recall(
        "s08.instabilita.sanzioni",
        "Quale organizzazione internazionale decide le sanzioni economiche contro l’Italia per l’aggressione all’Etiopia?",
        "Società delle Nazioni",
        [
          "la Società delle Nazioni",
          "SdN",
          "Lega delle Nazioni",
          "la Lega delle Nazioni",
        ]
      ),
      recall(
        "s08.instabilita.renania",
        "In quale regione tedesca al confine con la Francia Hitler manda le truppe nel marzo 1936, violando il trattato di Versailles?",
        "Renania",
        ["la Renania", "in Renania"]
      ),
      recall(
        "s08.instabilita.asse",
        "Come si chiama l’intesa tra Italia e Germania dell’ottobre 1936?",
        "Asse Roma-Berlino",
        [
          "l’Asse Roma-Berlino",
          "Asse",
          "l’Asse",
          "Asse Roma Berlino",
          "l’Asse Roma Berlino",
        ]
      ),
      recall(
        "s08.instabilita.asse-anno",
        "In che anno nasce l’Asse Roma-Berlino?",
        "1936"
      ),
      explain(
        "s08.instabilita.etiopia",
        "Quali effetti ha la guerra d’Etiopia sui rapporti internazionali dell’Italia?",
        "La Società delle Nazioni condanna l’aggressione e decide sanzioni economiche contro l’Italia. Le sanzioni sono deboli, perché non toccano il petrolio e perché Stati Uniti e Germania, fuori dalla Società, non le applicano. Però rompono l’intesa con Francia e Gran Bretagna, nata a Stresa nel 1935. L’Italia resta isolata e Mussolini si avvicina alla Germania di Hitler. Nell’ottobre 1936 nasce l’Asse Roma-Berlino.",
        [
          [
            "sanzioni",
            "Dice che la Società delle Nazioni colpisce l’Italia con sanzioni economiche",
          ],
          [
            "germania",
            "Dice che l’Italia rompe con Francia e Gran Bretagna e si avvicina alla Germania",
          ],
        ],
        [
          ["asse", "Nomina l’Asse Roma-Berlino del 1936"],
          ["stresa", "Ricorda la fine del fronte di Stresa"],
          ["deboli", "Dice che le sanzioni hanno scarso effetto"],
        ]
      ),
      explain(
        "s08.instabilita.tre-crisi",
        "Perché Austria, Etiopia e Spagna sono elementi di instabilità nell’Europa degli anni Trenta?",
        "Sono tre crisi che rompono gli equilibri nati dopo la Grande Guerra. In Austria nel 1934 i nazisti uccidono il cancelliere Dollfuss e tentano l’unione con la Germania: Mussolini li ferma, e Italia e Germania sono ancora rivali. La guerra d’Etiopia porta le sanzioni, isola l’Italia dalle democrazie e la spinge verso Hitler. In Spagna, dal 1936, italiani e tedeschi combattono dalla stessa parte. Il risultato è l’Asse Roma-Berlino: l’Italia, da custode dell’ordine di Versailles, passa con chi vuole distruggerlo.",
        [
          [
            "austria",
            "Dice che nel 1934 l’Italia difende l’Austria contro il tentativo nazista",
          ],
          [
            "svolta",
            "Dice che Etiopia e Spagna portano l’Italia dalla parte della Germania",
          ],
        ],
        [
          ["asse", "Nomina l’Asse Roma-Berlino"],
          [
            "versailles",
            "Collega le crisi alla fine dell’ordine di Versailles",
          ],
          ["sanzioni", "Ricorda le sanzioni della Società delle Nazioni"],
        ]
      ),
    ],
    lesson: [
      "Dopo la Grande Guerra la pace in Europa si regge sul trattato di Versailles e sulla Società delle Nazioni. Hitler vuole distruggere questo ordine. Nel 1933 porta la Germania fuori dalla Società delle Nazioni.",
      "La prima crisi è in Austria. Il cancelliere Engelbert Dollfuss guida un regime autoritario, ma vuole un’Austria indipendente ed è alleato di Mussolini. Nel luglio 1934 i nazisti austriaci lo uccidono e tentano di unire il paese alla Germania. Mussolini manda alcune divisioni al Brennero, il passo al confine con l’Austria, e Hitler rinuncia. In quel momento Italia e Germania sono rivali, e l’Italia difende l’ordine di Versailles.",
      "Nel marzo 1935 Hitler annuncia il riarmo: torna il servizio militare obbligatorio e rinasce l’aviazione militare. Il trattato di Versailles lo vietava. Nell’aprile 1935 Italia, Francia e Gran Bretagna si incontrano a Stresa e condannano il riarmo tedesco. È il «fronte di Stresa». Dura pochissimo, perché pochi mesi dopo l’Italia attacca l’Etiopia.",
      "La seconda crisi è appunto l’Etiopia. Nell’ottobre 1935 l’Italia aggredisce questo Stato africano, che è membro della Società delle Nazioni. La Società condanna l’Italia e decide sanzioni economiche, cioè limiti al commercio e ai prestiti. Sono sanzioni deboli: non riguardano il petrolio, e Stati Uniti e Germania, che non fanno parte della Società, non le applicano. Nel maggio 1936 l’Etiopia è conquistata.",
      "Le sanzioni non fermano Mussolini. In Italia fanno anzi crescere il consenso per il regime. Però rompono l’intesa con Francia e Gran Bretagna: l’Italia resta isolata e si avvicina alla Germania. Hitler approfitta di queste divisioni. Nel marzo 1936 manda le truppe in Renania, la regione al confine con la Francia che doveva restare senza soldati. Francia e Gran Bretagna non reagiscono.",
      "La terza crisi è la Spagna. Dal luglio 1936 Italia e Germania combattono dalla stessa parte, al fianco di Franco. Nell’ottobre 1936 firmano un’intesa che Mussolini chiama Asse Roma-Berlino. L’Italia, che nel 1934 difendeva l’ordine di Versailles, ora sta con chi vuole distruggerlo.",
    ],
    title: "Austria, Etiopia e Spagna: tre crisi e l’Asse Roma-Berlino",
    unit,
  }),
  topic({
    after: ["s08.instabilita"],
    id: "s08.razziali",
    items: [
      recall(
        "s08.razziali.anno",
        "In che anno il regime fascista introduce le leggi razziali contro gli ebrei?",
        "1938"
      ),
      recall(
        "s08.razziali.rivista",
        "Come si intitola la rivista razzista e antisemita nata in Italia nel 1938?",
        "La difesa della razza",
        ["Difesa della razza", "«La difesa della razza»"]
      ),
      recall(
        "s08.razziali.manifesto",
        "Come si chiama il documento del luglio 1938 che presenta il razzismo fascista come una verità scientifica?",
        "Manifesto degli scienziati razzisti",
        [
          "il Manifesto degli scienziati razzisti",
          "Manifesto della razza",
          "il Manifesto della razza",
          "Manifesto degli scienziati",
          "il Manifesto degli scienziati",
        ]
      ),
      recall(
        "s08.razziali.papa",
        "Quale papa definisce «inammissibile» l’antisemitismo nel 1938?",
        "Pio XI",
        ["papa Pio XI", "Pio undicesimo", "Pio 11"]
      ),
      explain(
        "s08.razziali.leggi",
        "Che cosa stabiliscono le leggi razziali del 1938 e perché il fascismo le introduce?",
        "Le leggi razziali del 1938 escludono gli ebrei italiani dalla vita pubblica. Gli ebrei non possono più frequentare le scuole e le università né insegnarvi. Non possono lavorare negli uffici pubblici, entrare nell’esercito, fare i giornalisti o sposare non ebrei. Molti perdono il lavoro e devono emigrare. Il fascismo le introduce soprattutto per allinearsi alla Germania nazista, dopo l’Asse. Pesa anche il razzismo cresciuto con la conquista dell’Etiopia, quando il regime vuole separare gli italiani dai popoli delle colonie. La maggior parte degli italiani non protesta.",
        [
          [
            "esclusione",
            "Dice che gli ebrei sono esclusi da scuola, impieghi pubblici o esercito",
          ],
          [
            "germania",
            "Dice che Mussolini vuole allinearsi alla Germania nazista",
          ],
        ],
        [
          [
            "matrimoni",
            "Ricorda il divieto di matrimonio tra ebrei e non ebrei",
          ],
          [
            "etiopia",
            "Collega il razzismo fascista alla conquista dell’Etiopia",
          ],
          ["anno", "Colloca le leggi nel 1938"],
          [
            "reazioni",
            "Ricorda che la maggior parte degli italiani non protesta",
          ],
        ]
      ),
    ],
    lesson: [
      "Dopo l’Asse del 1936 Mussolini si lega sempre più a Hitler. Nel 1938 il fascismo copia anche l’antisemitismo nazista. Lo fa soprattutto per allinearsi alla Germania. Il razzismo era già cresciuto con la conquista dell’Etiopia: dal 1937 nelle colonie africane leggi apposite separano gli italiani dalla popolazione locale. Ora il bersaglio sono gli ebrei italiani, che erano pienamente integrati nella società.",
      "Nel luglio 1938 esce il Manifesto degli scienziati razzisti, detto anche Manifesto della razza. Presenta il razzismo come una verità scientifica e dice che gli ebrei non appartengono alla «razza italiana». Nasce anche la rivista «La difesa della razza».",
      "Tra settembre e novembre del 1938 arrivano le leggi razziali. Gli ebrei sono cacciati dalle scuole e dalle università, come studenti e come insegnanti. Non possono lavorare negli uffici pubblici, entrare nell’esercito, fare i giornalisti, sposare non ebrei. Molti perdono il lavoro e devono emigrare.",
      "La maggior parte degli italiani non protesta. Nella Chiesa le posizioni sono diverse: papa Pio XI definisce l’antisemitismo «inammissibile», ma alcuni giornali cattolici lo sostengono.",
    ],
    title: "Le leggi razziali del 1938",
    unit,
  }),
  topic({
    after: ["s08.razziali"],
    id: "s08.vassallo",
    items: [
      recall(
        "s08.razziali.albania",
        "Quale paese dei Balcani l’Italia occupa nell’aprile 1939?",
        "Albania",
        ["l’Albania"]
      ),
      recall(
        "s08.razziali.acciaio",
        "Come si chiama l’alleanza militare tra Italia e Germania firmata il 22 maggio 1939?",
        "Patto d’acciaio",
        ["il Patto d’acciaio", "Patto di acciaio", "il Patto di acciaio"]
      ),
      recall(
        "s08.razziali.komintern",
        "A quale patto contro l’Unione Sovietica, già firmato da Germania e Giappone, aderisce l’Italia nel 1937?",
        "Patto anti-Komintern",
        [
          "il patto anti-Komintern",
          "anti-Komintern",
          "patto antikomintern",
          "il patto antikomintern",
          "antikomintern",
          "patto anticomintern",
          "il patto anticomintern",
          "anticomintern",
          "patto anti-Comintern",
          "il patto anti-Comintern",
          "anti-Comintern",
          "patto anti Komintern",
          "il patto anti Komintern",
          "anti Komintern",
          "patto anti Comintern",
          "il patto anti Comintern",
          "anti Comintern",
        ]
      ),
      explain(
        "s08.razziali.vassallo",
        "Perché si dice che Mussolini diventa «vassallo» di Hitler?",
        "Vassallo vuol dire subordinato a un signore più potente. Dopo l’Asse del 1936 è la Germania a guidare e l’Italia a seguire. Nel 1937 Mussolini aderisce al patto anti-Komintern ed esce dalla Società delle Nazioni. Nel 1938 accetta l’Anschluss, cioè l’annessione dell’Austria, che nel 1934 aveva impedito, e copia l’antisemitismo nazista con le leggi razziali. Nel 1939 firma il Patto d’acciaio, che lo obbliga a entrare in guerra a fianco della Germania anche se è Hitler ad attaccare. L’Italia però non è pronta a combattere.",
        [
          [
            "subordinato",
            "Dice che l’Italia segue le scelte della Germania, più forte",
          ],
          [
            "esempio",
            "Porta almeno un esempio: Anschluss accettato, leggi razziali o Patto d’acciaio",
          ],
        ],
        [
          [
            "acciaio",
            "Spiega che il Patto d’acciaio vale anche per una guerra d’attacco",
          ],
          ["austria", "Confronta il 1934 e il 1938 sull’Austria"],
          ["impreparata", "Dice che l’Italia non è pronta alla guerra"],
        ]
      ),
    ],
    lesson: [
      "Dopo l’Asse del 1936 l’Italia entra sempre più nell’orbita della Germania. Hitler è il più forte e decide. Mussolini lo segue. Per questo si dice che il duce diventa «vassallo» del Führer: un vassallo è chi dipende da un signore più potente.",
      "Le prove sono molte. Nel 1937 l’Italia aderisce al patto anti-Komintern, firmato nel 1936 da Germania e Giappone contro l’Unione Sovietica. Il Komintern è l’organizzazione dei partiti comunisti guidata da Mosca. Nello stesso 1937 l’Italia esce dalla Società delle Nazioni.",
      "Nel marzo 1938 Mussolini accetta che Hitler annetta l’Austria: è l’Anschluss, cioè l’annessione. Nel 1934 lo aveva impedito. Nello stesso 1938 copia l’antisemitismo nazista con le leggi razziali contro gli ebrei.",
      "Nell’aprile 1939 Mussolini occupa l’Albania, per mostrare di essere alla pari di Hitler. Il 22 maggio 1939 firma con la Germania il Patto d’acciaio. È un’alleanza militare. Se uno dei due Stati entra in guerra, l’altro deve aiutarlo, anche quando è una guerra di attacco. Hitler nasconde a Mussolini i piani contro la Polonia. L’Italia non è pronta a combattere: Mussolini stesso chiede almeno tre anni di pace.",
    ],
    title: "Mussolini vassallo di Hitler: dall’Asse al Patto d’acciaio",
    unit,
  }),
  topic({
    after: ["s08.instabilita"],
    id: "s08.monaco",
    items: [
      recall(
        "s08.monaco.appeasement",
        "Con quale parola inglese si indica la politica di concessioni a Hitler seguita da Gran Bretagna e Francia?",
        "Appeasement",
        [
          "l’appeasement",
          "politica di appeasement",
          "la politica di appeasement",
        ]
      ),
      recall(
        "s08.monaco.chamberlain",
        "Quale primo ministro britannico è il principale sostenitore dell’appeasement?",
        "Neville Chamberlain",
        ["Chamberlain"]
      ),
      recall(
        "s08.monaco.anschluss",
        "Con quale parola tedesca si indica l’annessione dell’Austria alla Germania?",
        "Anschluss",
        ["l’Anschluss"]
      ),
      recall(
        "s08.monaco.anno",
        "In che anno avvengono l’Anschluss e la Conferenza di Monaco?",
        "1938"
      ),
      recall(
        "s08.monaco.sudeti",
        "Quale regione della Cecoslovacchia, abitata da molti tedeschi, è ceduta alla Germania con la Conferenza di Monaco?",
        "Sudeti",
        [
          "i Sudeti",
          "regione dei Sudeti",
          "la regione dei Sudeti",
          "territorio dei Sudeti",
          "il territorio dei Sudeti",
          "Sudetenland",
        ]
      ),
      recall(
        "s08.monaco.daladier",
        "Quale capo del governo francese partecipa alla Conferenza di Monaco?",
        "Édouard Daladier",
        ["Daladier"]
      ),
      recall(
        "s08.monaco.cecoslovacchia",
        "Quale Stato scompare nel marzo 1939, quando Hitler occupa Boemia e Moravia?",
        "Cecoslovacchia",
        ["la Cecoslovacchia"]
      ),
      explain(
        "s08.monaco.inerzia",
        "Perché le democrazie non fermano Hitler? Spiega che cos’è l’appeasement.",
        "L’appeasement, cioè «pacificazione», è la politica di Gran Bretagna e Francia verso Hitler: accettare le sue richieste per evitare la guerra. Il suo sostenitore è il primo ministro britannico Chamberlain. Le ragioni sono diverse. Il ricordo della Grande Guerra fa temere un nuovo massacro. Molti pensano che la Germania sia stata trattata troppo duramente a Versailles. Nazismo e fascismo sembrano una barriera utile contro il comunismo. La Francia, inoltre, è divisa al suo interno. Così nessuno reagisce al riarmo, alla Renania, all’Anschluss, e a Monaco si cedono i Sudeti. Ma le concessioni non fermano Hitler.",
        [
          [
            "definizione",
            "Dice che l’appeasement consiste nel fare concessioni a Hitler per evitare la guerra",
          ],
          [
            "ragione",
            "Indica almeno una ragione: paura di una nuova guerra, Versailles troppo dura o anticomunismo",
          ],
        ],
        [
          ["chamberlain", "Nomina Chamberlain"],
          [
            "esempi",
            "Porta un esempio di mancata reazione: riarmo, Renania, Spagna, Anschluss o Monaco",
          ],
          ["fallimento", "Dice che le concessioni non fermano Hitler"],
        ]
      ),
      explain(
        "s08.monaco.conferenza",
        "Che cosa si decide alla Conferenza di Monaco e perché è importante?",
        "Nel settembre 1938 Hitler chiede i Sudeti, la regione della Cecoslovacchia abitata da tedeschi, e minaccia la guerra. A Monaco si incontrano Hitler, Mussolini, il britannico Chamberlain e il francese Daladier. La Cecoslovacchia non è ammessa alla trattativa, e l’Unione Sovietica non è invitata. Le quattro potenze decidono che i Sudeti passano alla Germania. Molti credono che la pace sia salva. Invece Hitler capisce che le democrazie non combatteranno, e nel marzo 1939 occupa anche Boemia e Moravia. Monaco è il simbolo del fallimento dell’appeasement.",
        [
          ["sudeti", "Dice che i Sudeti sono ceduti alla Germania"],
          [
            "cedimento",
            "Dice che Francia e Gran Bretagna cedono per salvare la pace, senza riuscirci",
          ],
        ],
        [
          [
            "partecipanti",
            "Nomina i partecipanti: Hitler, Mussolini, Chamberlain, Daladier",
          ],
          ["esclusi", "Ricorda che la Cecoslovacchia o l’URSS sono escluse"],
          ["dopo", "Ricorda l’occupazione di Boemia e Moravia nel marzo 1939"],
        ]
      ),
    ],
    lesson: [
      "Hitler vuole riunire in un solo grande Stato tutti i tedeschi. Comincia dall’Austria, il suo paese natale. Il 12 marzo 1938 le truppe tedesche entrano in Austria, accolte con entusiasmo da gran parte della popolazione. Il giorno dopo l’Austria è annessa alla Germania: è l’Anschluss, cioè «annessione». Poco dopo un plebiscito, cioè un voto popolare, la approva.",
      "I trattati di pace vietavano questa unione. Mussolini questa volta accetta. Francia e Gran Bretagna non reagiscono. Non è la prima volta: non hanno reagito al riarmo tedesco, all’occupazione della Renania, all’intervento in Spagna.",
      "Questa inerzia ha un nome: appeasement, «pacificazione». Vuol dire accettare le richieste di Hitler per evitare la guerra. Il suo sostenitore è Neville Chamberlain, primo ministro britannico dal 1937.",
      "Le ragioni sono diverse. Il ricordo della Grande Guerra è vivo e nessuno vuole un altro massacro. Chamberlain pensa che la Germania sia stata trattata troppo duramente a Versailles e che alcune richieste siano giuste. Nazismo e fascismo gli sembrano una barriera contro il comunismo. La Francia è divisa tra destra e sinistra e segue Londra.",
      "Dopo l’Austria tocca alla Cecoslovacchia. Nella regione dei Sudeti vivono circa tre milioni di tedeschi. Hitler denuncia persecuzioni inesistenti e minaccia la guerra. La Cecoslovacchia chiede aiuto alla Francia, sua alleata.",
      "Il 29 e 30 settembre 1938 si tiene la Conferenza di Monaco, in Germania. Partecipano Hitler, Mussolini, Chamberlain e il francese Édouard Daladier. Mussolini fa da mediatore. La Cecoslovacchia non è ammessa alla trattativa e l’Unione Sovietica non è invitata. Si decide che i Sudeti passano alla Germania.",
      "Chamberlain torna a Londra convinto di avere salvato la pace. Si sbaglia. Hitler ha capito che le democrazie non vogliono combattere. Nel marzo 1939 occupa Praga e le regioni di Boemia e Moravia, abitate da cechi e non da tedeschi. La Cecoslovacchia non esiste più. L’appeasement è fallito: le concessioni non fermano Hitler.",
    ],
    title: "L’inerzia delle democrazie: l’Anschluss e la Conferenza di Monaco",
    unit,
  }),
  topic({
    after: ["s08.monaco"],
    id: "s08.patto",
    items: [
      recall(
        "s08.patto.danzica",
        "Quale città sul mar Baltico, abitata soprattutto da tedeschi, Hitler chiede alla Polonia nel 1939?",
        "Danzica",
        ["la città di Danzica", "città di Danzica", "Danzig", "Gdansk"]
      ),
      recall(
        "s08.patto.anno",
        "In che anno è firmato il patto Molotov-Ribbentrop?",
        "1939"
      ),
      recall(
        "s08.patto.citta",
        "In quale città è firmato il patto Molotov-Ribbentrop?",
        "Mosca",
        ["a Mosca"]
      ),
      recall(
        "s08.patto.molotov",
        "Come si chiama il ministro degli Esteri sovietico che firma il patto con la Germania?",
        "Molotov",
        [
          "Vjačeslav Molotov",
          "Vjaceslav Molotov",
          "Viaceslav Molotov",
          "Vyacheslav Molotov",
        ]
      ),
      recall(
        "s08.patto.ribbentrop",
        "Come si chiama il ministro degli Esteri tedesco che firma il patto con l’Unione Sovietica?",
        "Ribbentrop",
        [
          "von Ribbentrop",
          "Joachim von Ribbentrop",
          "Joachim Ribbentrop",
          "Ribentrop",
          "von Ribentrop",
        ]
      ),
      recall(
        "s08.patto.polonia",
        "Quale Stato il protocollo segreto del patto prevede di spartire tra Germania e Unione Sovietica?",
        "Polonia",
        ["la Polonia"]
      ),
      recall(
        "s08.patto.stalin",
        "Chi guida l’Unione Sovietica quando è firmato il patto con la Germania?",
        "Stalin",
        ["Iosif Stalin", "Josif Stalin", "Giuseppe Stalin", "Joseph Stalin"]
      ),
      explain(
        "s08.patto.cosa",
        "Che cosa prevede il patto Molotov-Ribbentrop?",
        "È un patto di non aggressione tra la Germania nazista e l’Unione Sovietica, firmato a Mosca il 23 agosto 1939 dai due ministri degli Esteri. I due Stati si impegnano a non attaccarsi. Un protocollo segreto divide l’Europa orientale in zone di influenza e prevede la spartizione della Polonia. Il mondo resta sorpreso, perché nazismo e comunismo erano nemici dichiarati.",
        [
          [
            "non-aggressione",
            "Dice che è un patto di non aggressione tra Germania e Unione Sovietica",
          ],
          [
            "protocollo",
            "Dice che un protocollo segreto prevede la spartizione della Polonia",
          ],
        ],
        [
          ["data", "Colloca il patto nell’agosto 1939"],
          ["sorpresa", "Ricorda la sorpresa: i due regimi erano nemici"],
          ["influenza", "Parla di zone di influenza in Europa orientale"],
        ]
      ),
      explain(
        "s08.patto.perche",
        "Perché Hitler e Stalin, nemici ideologici, firmano un accordo?",
        "Ognuno dei due ha un interesse preciso. Hitler vuole attaccare la Polonia senza rischiare una guerra su due fronti, a ovest e a est. Spera anche che Francia e Gran Bretagna rinuncino a difendere la Polonia. Stalin non si fida più delle democrazie: a Monaco non è stato invitato e teme che lascino mano libera a Hitler verso est. Con il patto allontana la guerra, guadagna tempo per riarmarsi e ottiene territori in Europa orientale.",
        [
          [
            "hitler",
            "Dice che Hitler vuole evitare una guerra su due fronti per attaccare la Polonia",
          ],
          [
            "stalin",
            "Dice che Stalin vuole guadagnare tempo o non restare solo contro la Germania",
          ],
        ],
        [
          [
            "monaco",
            "Ricorda la sfiducia di Stalin verso le democrazie dopo Monaco",
          ],
          ["territori", "Ricorda i vantaggi territoriali per l’URSS"],
        ]
      ),
    ],
    lesson: [
      "Dopo la Cecoslovacchia Hitler guarda alla Polonia. Il trattato di Versailles aveva dato alla Polonia uno sbocco sul mar Baltico: una striscia di terra che separa la Prussia orientale dal resto della Germania. È il «corridoio di Danzica», dal nome della città portuale, abitata soprattutto da tedeschi. Danzica è una città libera, protetta dalla Società delle Nazioni. Hitler la vuole, insieme a un passaggio attraverso il corridoio.",
      "Questa volta Francia e Gran Bretagna cambiano linea. L’occupazione di Boemia e Moravia ha mostrato che Hitler non mantiene le promesse. Nella primavera del 1939 Londra e Parigi garantiscono alla Polonia il loro aiuto militare in caso di attacco. L’appeasement è finito. La Polonia, forte di questa garanzia, rifiuta di cedere.",
      "Hitler gioca allora una carta a sorpresa: un accordo con l’Unione Sovietica, il suo nemico ideologico. Stalin è disponibile. Ha trattato a lungo con Londra e Parigi, senza risultati. A Monaco non è stato nemmeno invitato. Teme che le democrazie lascino Hitler libero di espandersi verso est.",
      "Il 23 agosto 1939 a Mosca i ministri degli Esteri, il tedesco Joachim von Ribbentrop e il sovietico Vjačeslav Molotov, firmano il patto che porta i loro nomi. È un patto di non aggressione: i due Stati promettono di non attaccarsi. Un protocollo segreto, cioè un accordo nascosto, divide l’Europa orientale in zone di influenza e prevede la spartizione della Polonia.",
      "Il mondo è stupito. I partiti comunisti, impegnati nella lotta contro il fascismo, sono in grave imbarazzo. Ma ciascuno dei due dittatori ci guadagna. Hitler può attaccare la Polonia senza temere una guerra su due fronti, a ovest e a est. Spera anche che Francia e Gran Bretagna rinuncino a difenderla. Stalin allontana la guerra, guadagna tempo per riarmarsi e ottiene territori in Europa orientale.",
      "Alla fine di agosto del 1939 tutto è pronto. La Germania è alleata dell’Italia con il Patto d’acciaio e ha le spalle coperte a est. La Polonia ha la garanzia di Francia e Gran Bretagna. La guerra è questione di giorni.",
    ],
    title: "La Polonia e il patto Molotov-Ribbentrop",
    unit,
  }),
  topic({
    after: ["s08.patto", "s08.vassallo", "s08.spagna-guerra"],
    id: "s08.giappone",
    items: [
      recall(
        "s08.giappone.manciuria",
        "Quale regione della Cina il Giappone invade nel 1931?",
        "Manciuria",
        ["la Manciuria", "Manchuria"]
      ),
      recall(
        "s08.giappone.manciukuo",
        "Come si chiama lo Stato-fantoccio creato dal Giappone in Manciuria?",
        "Manciukuò",
        [
          "il Manciukuò",
          "Manchukuo",
          "Manciukuo",
          "il Manciukuo",
          "Manchoukuo",
          "Manciuquò",
          "Manciuquo",
        ]
      ),
      recall(
        "s08.giappone.imperatore",
        "Chi è l’imperatore del Giappone dal 1926?",
        "Hirohito",
        ["l’imperatore Hirohito", "imperatore Hirohito", "Hiro Hito"]
      ),
      recall(
        "s08.giappone.uscita",
        "In che anno il Giappone esce dalla Società delle Nazioni?",
        "1933"
      ),
      recall(
        "s08.giappone.cina",
        "In che anno il Giappone invade il resto della Cina?",
        "1937"
      ),
      recall(
        "s08.giappone.nanchino",
        "In quale città cinese, allora capitale, i soldati giapponesi compiono nel 1937 un massacro di civili?",
        "Nanchino",
        ["a Nanchino", "Nanjing", "Nanking"]
      ),
      recall(
        "s08.giappone.alleato",
        "Con quale Stato europeo il Giappone firma nel 1936 il patto anti-Komintern?",
        "Germania",
        [
          "la Germania",
          "Germania nazista",
          "la Germania nazista",
          "Germania di Hitler",
          "la Germania di Hitler",
        ]
      ),
      explain(
        "s08.giappone.politica",
        "Qual è la politica estera del Giappone negli anni Trenta?",
        "Negli anni Trenta il Giappone è guidato da militari nazionalisti, con il sostegno dell’imperatore Hirohito. Dopo la crisi del 1929 pensano che solo la conquista di nuovi territori in Asia possa dare al paese materie prime e benessere. Nel 1931 il Giappone invade la Manciuria e vi crea lo Stato-fantoccio del Manciukuò. Condannato dalla Società delle Nazioni, nel 1933 ne esce. Nel 1936 firma con la Germania il patto anti-Komintern, contro l’Unione Sovietica. Nel 1937 invade il resto della Cina.",
        [
          [
            "espansione",
            "Dice che il Giappone segue una politica di espansione militare in Asia, ai danni della Cina",
          ],
          ["manciuria", "Nomina l’invasione della Manciuria del 1931"],
        ],
        [
          ["societa", "Ricorda l’uscita dalla Società delle Nazioni"],
          ["komintern", "Nomina il patto anti-Komintern con la Germania"],
          ["cina", "Ricorda l’invasione della Cina nel 1937"],
          ["crisi", "Collega l’espansione alla crisi economica del 1929"],
        ]
      ),
      explain(
        "s08.giappone.precedente",
        "Perché la crisi della Manciuria è un precedente pericoloso?",
        "Perché mostra che la Società delle Nazioni non sa fermare un’aggressione. Il Giappone invade la Manciuria e viene condannato, ma non subisce alcun danno. Risponde uscendo dall’organizzazione e si tiene la regione. È un esempio per la Germania e per l’Italia: capiscono che si può violare l’ordine internazionale senza pagare. Lo stesso anno, il 1933, anche la Germania di Hitler lascia la Società delle Nazioni.",
        [
          [
            "impunita",
            "Dice che il Giappone aggredisce la Cina senza subire conseguenze",
          ],
          ["societa", "Dice che la Società delle Nazioni perde credibilità"],
        ],
        [
          ["esempio", "Dice che è un esempio per Germania o Italia"],
          ["uscita", "Ricorda l’uscita del Giappone dalla Società nel 1933"],
        ]
      ),
      explain(
        "s08.giappone.bilancio",
        "Ricostruisci le tappe che tra il 1931 e il 1939 portano il mondo verso la Seconda guerra mondiale.",
        "Negli anni Trenta tre potenze insoddisfatte, Giappone, Germania e Italia, distruggono l’ordine nato a Versailles. Il Giappone invade la Manciuria (1931) e la Cina (1937). Hitler riarma la Germania (1935), occupa la Renania (1936), annette l’Austria e i Sudeti (1938), poi Boemia e Moravia (1939). L’Italia, dopo l’Etiopia e le sanzioni, si lega alla Germania con l’Asse (1936) e il Patto d’acciaio (1939). La guerra di Spagna unisce i due dittatori. La Società delle Nazioni è impotente e le democrazie scelgono l’appeasement, fino a Monaco. Quando decidono di difendere la Polonia è tardi: con il patto Molotov-Ribbentrop dell’agosto 1939 Hitler ha le mani libere.",
        [
          [
            "aggressioni",
            "Elenca almeno tre aggressioni o violazioni: Manciuria, riarmo, Renania, Etiopia, Anschluss, Sudeti, Boemia",
          ],
          [
            "inerzia",
            "Dice che le democrazie e la Società delle Nazioni non reagiscono: appeasement",
          ],
        ],
        [
          [
            "alleanze",
            "Nomina le alleanze: Asse, anti-Komintern o Patto d’acciaio",
          ],
          ["spagna", "Ricorda il ruolo della guerra di Spagna"],
          [
            "patto",
            "Chiude con il patto Molotov-Ribbentrop e la questione polacca",
          ],
          ["versailles", "Parla della fine dell’ordine di Versailles"],
        ]
      ),
    ],
    lesson: [
      "Non è solo l’Europa a muoversi verso la guerra. In Asia la potenza aggressiva è il Giappone. È un paese moderno e industriale, ma povero di materie prime. Negli anni Trenta lo guidano militari nazionalisti, con il sostegno dell’imperatore Hirohito, sul trono dal 1926.",
      "Il regime giapponese somiglia per alcuni aspetti ai fascismi europei: è autoritario, esalta l’esercito e predica la superiorità del proprio popolo. Dopo la crisi economica del 1929 i suoi capi si convincono che solo la conquista di nuovi territori può dare benessere al paese. La vittima è la Cina, indebolita dalla guerra civile tra i nazionalisti di Chiang Kai-shek e i comunisti di Mao Zedong.",
      "Nel 1931 i militari giapponesi organizzano un finto attentato a una ferrovia in Manciuria, regione del nord della Cina. È il pretesto per occuparla tutta. Nel 1932 vi creano il Manciukuò, uno Stato-fantoccio: sembra indipendente, ma obbedisce a Tokyo. A capo mettono Pu Yi, l’ultimo imperatore cinese.",
      "La Società delle Nazioni condanna l’aggressione. Il Giappone risponde uscendo dall’organizzazione, nel 1933, e non subisce alcun danno. È un precedente pericoloso: mostra che si può aggredire un altro Stato senza pagare, e che la Società delle Nazioni non sa impedirlo. È un esempio per la Germania e per l’Italia. Lo stesso anno esce dalla Società anche la Germania.",
      "Il Giappone si avvicina alla Germania, con cui condivide l’odio per il comunismo. Nel novembre 1936 i due paesi firmano il patto anti-Komintern, contro l’Unione Sovietica. Nel 1937 aderisce anche l’Italia.",
      "Nel 1937 il Giappone invade il resto della Cina. Occupa Pechino, Shanghai e Nanchino, allora capitale, dove i soldati massacrano la popolazione civile. Nazionalisti e comunisti cinesi sospendono la loro guerra e combattono insieme l’invasore. La guerra in Cina dura fino al 1945.",
      "Alla vigilia della guerra in Europa, quindi, anche l’Asia è già in fiamme. Tra il 1931 e il 1939 Giappone, Germania e Italia hanno distrutto l’ordine nato a Versailles. La Società delle Nazioni non ha fermato nessuna aggressione. Le democrazie hanno ceduto fino a Monaco. Quando decidono di difendere la Polonia, Hitler si è già accordato con Stalin.",
    ],
    title: "La politica estera del Giappone",
    unit,
  }),
];
