import { explain, recall, topic } from "./build.ts";

const unit = "L’Italia in guerra e la Resistenza";

/**
 * Unit 10 of the programme: Italy in the Second World War, from the entry
 * into the war in 1940 to the fall of fascism, the armistice, the Republic of
 * Salò, the Resistance, the liberation and the foibe.
 */
export const italiaResistenza = [
  topic({
    id: "s10.parallela",
    items: [
      recall(
        "s10.parallela.data",
        "In che anno l’Italia entra nella Seconda guerra mondiale?",
        "1940"
      ),
      recall(
        "s10.parallela.formula",
        "Con quale formula Mussolini nel 1939 tiene l’Italia fuori dai combattimenti, pur restando al fianco della Germania?",
        "Non belligeranza",
        ["la non belligeranza", "non-belligeranza", "stato di non belligeranza"]
      ),
      recall(
        "s10.parallela.taranto",
        "In quale porto italiano gli aerei inglesi colpirono tre corazzate nella notte tra l’11 e il 12 novembre 1940?",
        "Taranto",
        ["a Taranto", "porto di Taranto", "il porto di Taranto"]
      ),
      recall(
        "s10.parallela.matapan",
        "In quale battaglia navale del marzo 1941 la flotta italiana perse tre incrociatori pesanti?",
        "Capo Matapan",
        [
          "Matapan",
          "battaglia di Capo Matapan",
          "la battaglia di Capo Matapan",
          "a Capo Matapan",
          "battaglia di Matapan",
        ]
      ),
      recall(
        "s10.parallela.grecia",
        "Quale paese l’Italia attacca il 28 ottobre 1940 partendo dall’Albania?",
        "Grecia",
        ["la Grecia"]
      ),
      recall(
        "s10.parallela.jugoslavia",
        "Quale altro paese dei Balcani, oltre alla Grecia, viene invaso dai tedeschi nell’aprile 1941?",
        "Jugoslavia",
        ["la Jugoslavia", "Iugoslavia", "la Iugoslavia", "Yugoslavia"]
      ),
      explain(
        "s10.parallela.cosa",
        "Che cosa si intende per «guerra parallela» e perché fallì?",
        "Mussolini voleva una guerra italiana accanto a quella tedesca, ma con obiettivi propri: il dominio sul Mediterraneo e sui Balcani. L’Italia però non era preparata: mancavano armi moderne, materie prime e mezzi. La flotta fu colpita a Taranto e a Capo Matapan. L’attacco alla Grecia dell’ottobre 1940 finì in una ritirata in Albania. Nel 1941 dovettero intervenire i tedeschi, e da allora l’Italia fu un alleato subordinato alla Germania.",
        [
          [
            "obiettivi",
            "Dice che l’Italia voleva combattere con obiettivi propri, distinti da quelli tedeschi, nel Mediterraneo o nei Balcani",
          ],
          [
            "fallimento",
            "Dice che le sconfitte resero necessario l’aiuto tedesco e l’Italia divenne subordinata alla Germania",
          ],
        ],
        [
          ["impreparazione", "Ricorda l’impreparazione militare italiana"],
          ["grecia", "Nomina il fallimento dell’attacco alla Grecia"],
          ["flotta", "Nomina le sconfitte navali di Taranto o di Capo Matapan"],
        ]
      ),
      explain(
        "s10.parallela.flotta",
        "Perché la flotta italiana fu sconfitta nel Mediterraneo?",
        "La marina italiana aveva navi moderne, ma due grandi punti deboli. Non aveva portaerei, quindi le navi in mare restavano senza protezione aerea, e non aveva il radar, che gli inglesi usavano anche di notte. Gli inglesi avevano inoltre basi importanti nel Mediterraneo, come Malta. A Taranto, nel novembre 1940, aerei partiti da una portaerei inglese colpirono tre corazzate in porto. A Capo Matapan, nel marzo 1941, gli inglesi affondarono di notte tre incrociatori pesanti. Da allora gli inglesi controllarono il Mediterraneo e i rifornimenti per l’Africa divennero difficili.",
        [
          [
            "debolezze",
            "Indica almeno una debolezza: la mancanza di portaerei o la mancanza del radar",
          ],
          [
            "sconfitte",
            "Nomina almeno una delle due sconfitte: Taranto (1940) o Capo Matapan (1941)",
          ],
        ],
        [
          [
            "conseguenze",
            "Dice che gli inglesi controllarono il Mediterraneo o che i rifornimenti per l’Africa divennero difficili",
          ],
          ["malta", "Ricorda il ruolo delle basi inglesi, come Malta"],
        ]
      ),
    ],
    lesson: [
      "Nel settembre 1939 scoppia la guerra. L’Italia è alleata della Germania, ma non è pronta a combattere. Mussolini dichiara la «non belligeranza»: l’Italia non combatte, ma resta dalla parte dei tedeschi. Nella primavera del 1940 la Germania travolge la Francia. Mussolini pensa che la guerra stia per finire e vuole sedersi al tavolo dei vincitori.",
      "Il 10 giugno 1940 Mussolini annuncia l’entrata in guerra contro la Francia e la Gran Bretagna. Parla dal balcone di Palazzo Venezia, a Roma. La Francia è già sconfitta. L’esercito italiano attacca sulle Alpi e conquista solo una piccola striscia di territorio.",
      "Mussolini vuole una «guerra parallela»: una guerra italiana accanto a quella tedesca, con obiettivi propri. Gli obiettivi sono il dominio sul Mediterraneo e sui Balcani. Ma l’Italia non è preparata: ha poche armi moderne, poche materie prime e pochi mezzi.",
      "Sul mare la flotta italiana affronta quella inglese, che ha le basi di Gibilterra, Malta e Alessandria d’Egitto. Le navi italiane sono moderne, ma la flotta ha due punti deboli. Non ha portaerei, quindi le navi in mare restano senza protezione aerea. Non ha nemmeno il radar, lo strumento che individua navi e aerei a distanza, anche di notte.",
      "Nella notte tra l’11 e il 12 novembre 1940 gli inglesi attaccano il porto di Taranto. Aerei partiti da una portaerei colpiscono tre corazzate, le navi da guerra più grandi. Nel marzo 1941, a Capo Matapan, a sud della Grecia, gli inglesi affondano di notte tre incrociatori pesanti. Da allora la flotta italiana esce poco in mare e gli inglesi controllano il Mediterraneo. Per questo rifornire le truppe in Africa diventa difficile.",
      "Il 28 ottobre 1940 l’Italia attacca la Grecia partendo dall’Albania, occupata dal 1939. Mussolini decide senza avvertire prima Hitler. Promette di «spezzare le reni» alla Grecia, cioè di schiacciarla. Invece i greci resistono e respingono gli italiani dentro l’Albania.",
      "Nell’aprile 1941 intervengono i tedeschi. In poche settimane sconfiggono la Jugoslavia e la Grecia. La guerra parallela è finita: da questo momento l’Italia dipende dalla Germania e combatte una guerra subordinata.",
    ],
    title: "L’Italia entra in guerra: la flotta e la Grecia",
    unit,
  }),
  topic({
    after: ["s10.parallela"],
    id: "s10.africa-russia",
    items: [
      recall(
        "s10.africa-russia.rommel",
        "Quale generale tedesco guidava l’Afrika Korps, mandato in Libia nel 1941 in aiuto degli italiani?",
        "Erwin Rommel",
        ["Rommel", "il generale Rommel"]
      ),
      recall(
        "s10.africa-russia.amba",
        "Su quale montagna dell’Etiopia si arrende agli inglesi, nel maggio 1941, il duca d’Aosta, viceré dell’Africa orientale italiana?",
        "Amba Alagi",
        [
          "sull’Amba Alagi",
          "all’Amba Alagi",
          "l’Amba Alagi",
          "ad Amba Alagi",
          "monte Amba Alagi",
        ]
      ),
      recall(
        "s10.africa-russia.alamein",
        "In quale battaglia in Egitto, nell’autunno del 1942, gli inglesi sconfissero italiani e tedeschi?",
        "El Alamein",
        [
          "a El Alamein",
          "battaglia di El Alamein",
          "la battaglia di El Alamein",
          "Alamein",
        ]
      ),
      recall(
        "s10.africa-russia.sigla",
        "Con quale sigla è nota l’Armata italiana in Russia, formata nel 1942?",
        "Armir",
        ["l’Armir", "ARMIR"]
      ),
      recall(
        "s10.africa-russia.don",
        "Lungo quale fiume era schierata l’Armir nell’inverno 1942-1943?",
        "Don",
        ["il Don", "sul Don", "fiume Don", "il fiume Don"]
      ),
      recall(
        "s10.africa-russia.nikolaevka",
        "In quale battaglia del 26 gennaio 1943 gli alpini in ritirata ruppero l’accerchiamento sovietico?",
        "Nikolaevka",
        [
          "Nikolajewka",
          "Nikolajevka",
          "battaglia di Nikolaevka",
          "la battaglia di Nikolaevka",
          "a Nikolaevka",
          "battaglia di Nikolajewka",
          "Nikolaewka",
          "Nikolayevka",
          "Nicolaevka",
        ]
      ),
      explain(
        "s10.africa-russia.africa",
        "Come andò la guerra dell’Italia in Africa?",
        "Fu una serie di sconfitte. Nel 1940 l’attacco all’Egitto dalla Libia fu fermato e gli inglesi contrattaccarono. Nel 1941 l’Italia perse l’Africa orientale, cioè Etiopia, Eritrea e Somalia, mentre in Libia arrivava in aiuto l’Afrika Korps di Rommel. Italiani e tedeschi avanzarono fino a El Alamein, in Egitto, ma lì nell’autunno del 1942 furono sconfitti dagli inglesi di Montgomery. Nel maggio 1943 le ultime truppe dell’Asse si arresero in Tunisia. L’Italia aveva perso tutte le colonie africane e gli Alleati potevano ormai attaccare la Sicilia.",
        [
          [
            "alamein",
            "Nomina la sconfitta di El Alamein (1942) come svolta della guerra in Nord Africa",
          ],
          [
            "esito",
            "Dice che l’Italia perse le sue colonie africane o che l’Africa fu persa del tutto nel 1943",
          ],
        ],
        [
          [
            "orientale",
            "Ricorda la perdita dell’Africa orientale o dell’Etiopia nel 1941",
          ],
          ["rommel", "Nomina l’intervento tedesco con Rommel"],
          [
            "sicilia",
            "Dice che dopo l’Africa gli Alleati poterono attaccare l’Italia",
          ],
        ]
      ),
      explain(
        "s10.africa-russia.ritirata",
        "Come avvenne la disfatta dell’Armir in Russia e quali conseguenze ebbe?",
        "Nel 1941 Mussolini mandò un corpo di spedizione a fianco dei tedeschi contro l’Unione Sovietica. Nel 1942 lo allargò fino a formare l’Armir, con circa 230.000 uomini, schierata sul fiume Don. I soldati erano male equipaggiati per l’inverno russo e avevano pochi mezzi. Tra dicembre 1942 e gennaio 1943 l’offensiva sovietica, legata alla battaglia di Stalingrado, sfondò il fronte sul Don. Gli italiani si ritirarono a piedi nella neve e più di 80.000 uomini non tornarono. La disfatta fece crollare la fiducia degli italiani nel regime fascista.",
        [
          [
            "sfondamento",
            "Dice che l’offensiva sovietica dell’inverno 1942-1943 sfondò il fronte sul Don",
          ],
          [
            "ritirata",
            "Descrive la ritirata nella neve con perdite altissime, tra morti, dispersi e prigionieri",
          ],
        ],
        [
          [
            "equipaggiamento",
            "Ricorda che i soldati erano male equipaggiati o con pochi mezzi",
          ],
          ["stalingrado", "Collega la disfatta alla battaglia di Stalingrado"],
          [
            "consenso",
            "Dice che la disfatta fece crollare la fiducia degli italiani nel regime",
          ],
        ]
      ),
    ],
    lesson: [
      "In Africa l’Italia ha due gruppi di colonie. A nord c’è la Libia. A est c’è l’Africa orientale italiana, cioè Etiopia, Eritrea e Somalia. Nel settembre 1940 il maresciallo Rodolfo Graziani attacca dalla Libia l’Egitto, controllato dagli inglesi. Avanza poco. A dicembre gli inglesi contrattaccano, entrano in Libia e catturano più di centomila soldati italiani.",
      "Nel febbraio 1941 Hitler manda in Libia l’Afrika Korps, un corpo di spedizione guidato dal generale Erwin Rommel. Gli inglesi sono respinti verso l’Egitto. Intanto però l’Italia perde l’Africa orientale. Nel maggio 1941 il viceré, il duca Amedeo d’Aosta, si arrende agli inglesi sull’Amba Alagi, una montagna dell’Etiopia. Le ultime truppe italiane cedono entro la fine dell’anno. L’impero proclamato da Mussolini nel 1936 non esiste più.",
      "Nell’estate del 1942 italiani e tedeschi entrano in Egitto e arrivano a El Alamein, non lontano da Alessandria. Tra ottobre e novembre 1942 gli inglesi del generale Montgomery li sconfiggono. Comincia la ritirata. A novembre americani e inglesi sbarcano in Marocco e in Algeria. Nel maggio 1943 le ultime truppe dell’Asse, cioè di Germania e Italia, si arrendono in Tunisia. L’Africa è persa. Ora gli Alleati, cioè inglesi e americani, possono attaccare l’Italia dal mare.",
      "Nel giugno 1941 la Germania invade l’Unione Sovietica. Mussolini vuole partecipare e manda un corpo di spedizione. Nel 1942 lo allarga: nasce l’Armir, l’Armata italiana in Russia, con circa 230.000 uomini. È schierata lungo il fiume Don. Più a est i tedeschi combattono a Stalingrado.",
      "I soldati hanno divise e scarpe inadatte al gelo, pochi carri armati e pochi camion. Nell’inverno 1942-1943 i sovietici contrattaccano a Stalingrado. Tra dicembre e gennaio attaccano anche sul Don e sfondano il fronte italiano. Gli italiani si ritirano a piedi nella neve, a temperature molto sotto lo zero. Il 26 gennaio 1943, a Nikolaevka, gli alpini rompono l’accerchiamento sovietico.",
      "Più di 80.000 uomini non tornano: muoiono in combattimento, di freddo o in prigionia. I reduci raccontano la verità sulla guerra. Insieme alla perdita dell’Africa, la disfatta di Russia fa crollare la fiducia degli italiani nel fascismo.",
    ],
    title: "La guerra d’Africa e la disfatta dell’Armir",
    unit,
  }),
  topic({
    after: ["s10.africa-russia"],
    id: "s10.caduta",
    items: [
      recall(
        "s10.caduta.sicilia",
        "In quale regione italiana sbarcano gli Alleati nel luglio 1943?",
        "Sicilia",
        ["la Sicilia", "in Sicilia"]
      ),
      recall(
        "s10.caduta.data",
        "In quale giorno del 1943 cade il fascismo e Mussolini viene arrestato?",
        "25 luglio",
        ["il 25 luglio", "25 luglio 1943", "il 25 luglio 1943", "25/7/1943"]
      ),
      recall(
        "s10.caduta.organo",
        "Quale organo del regime fascista vota la sfiducia a Mussolini nella notte tra il 24 e il 25 luglio 1943?",
        "Gran Consiglio del fascismo",
        [
          "il Gran Consiglio del fascismo",
          "Gran Consiglio",
          "il Gran Consiglio",
          "Gran Consiglio fascista",
        ]
      ),
      recall(
        "s10.caduta.grandi",
        "Quale gerarca presenta al Gran Consiglio l’ordine del giorno contro Mussolini?",
        "Dino Grandi",
        ["Grandi"]
      ),
      recall(
        "s10.caduta.badoglio",
        "Quale maresciallo fu nominato dal re capo del governo al posto di Mussolini?",
        "Pietro Badoglio",
        ["Badoglio", "il maresciallo Badoglio"]
      ),
      recall(
        "s10.caduta.re",
        "Quale re fa arrestare Mussolini il 25 luglio 1943?",
        "Vittorio Emanuele III",
        [
          "Vittorio Emanuele terzo",
          "Vittorio Emanuele 3",
          "re Vittorio Emanuele III",
          "il re Vittorio Emanuele III",
          "Vittorio Emanuele III di Savoia",
        ]
      ),
      explain(
        "s10.caduta.perche",
        "Perché e come cadde il fascismo il 25 luglio 1943?",
        "Nel 1943 il regime aveva perso il consenso: le sconfitte in Africa e in Russia, i bombardamenti sulle città e la fame avevano stancato gli italiani. A marzo gli operai del Nord avevano scioperato. Il 10 luglio gli Alleati sbarcarono in Sicilia. Nella notte tra il 24 e il 25 luglio il Gran Consiglio del fascismo approvò l’ordine del giorno di Dino Grandi, che chiedeva al re di riprendere il comando. Il 25 luglio Vittorio Emanuele III fece arrestare Mussolini e nominò capo del governo il maresciallo Badoglio. Il fascismo cadde quindi per una decisione dall’alto, del re e di una parte dei gerarchi.",
        [
          [
            "cause",
            "Indica le cause: le sconfitte militari, lo sbarco in Sicilia o la perdita del consenso",
          ],
          [
            "modo",
            "Dice che il Gran Consiglio sfiduciò Mussolini e che il re lo fece arrestare e nominò Badoglio",
          ],
        ],
        [
          ["grandi", "Nomina l’ordine del giorno Grandi"],
          ["scioperi", "Ricorda gli scioperi del marzo 1943 o i bombardamenti"],
          [
            "alto",
            "Osserva che il regime cadde per una manovra dall’alto e non per una rivolta popolare",
          ],
        ]
      ),
    ],
    lesson: [
      "All’inizio del 1943 l’Italia è allo stremo. L’Africa è persa e l’Armir è distrutta. Le città sono bombardate. Il cibo è razionato: si compra con la tessera e non basta, e chi può ricorre al mercato nero. Nel marzo 1943 gli operai di Torino e di Milano scioperano. Sono i primi grandi scioperi dopo quasi vent’anni di dittatura.",
      "A Casablanca, nel gennaio 1943, americani e inglesi decidono di attaccare l’Italia, il più debole dei paesi dell’Asse. Nella notte tra il 9 e il 10 luglio 1943 gli Alleati sbarcano in Sicilia. In poche settimane occupano l’isola. Il 19 luglio Roma è bombardata per la prima volta.",
      "Una parte dei capi fascisti e il re vogliono liberarsi di Mussolini. Sperano così di salvare se stessi e di uscire dalla guerra. Nella notte tra il 24 e il 25 luglio si riunisce il Gran Consiglio del fascismo. È l’organo più alto del regime. Dino Grandi, uno dei gerarchi, cioè dei capi fascisti, presenta un ordine del giorno, cioè una proposta da votare. Chiede che il re riprenda il comando delle forze armate. La maggioranza vota a favore: è un voto di sfiducia a Mussolini. Tra chi vota a favore c’è Galeazzo Ciano, genero di Mussolini.",
      "Il 25 luglio il re Vittorio Emanuele III riceve Mussolini e lo fa arrestare. Capo del governo diventa il maresciallo Pietro Badoglio. Il partito fascista è sciolto. Dopo più di vent’anni il regime cade senza che nessuno lo difenda. Cade quindi per una manovra dall’alto, del re e di alcuni gerarchi. Non cade per una rivolta popolare.",
      "Nelle piazze la gente festeggia e abbatte i simboli del fascismo. Molti credono che la guerra sia finita. Ma Badoglio annuncia che la guerra continua a fianco della Germania. In segreto, invece, il governo tratta la resa con gli Alleati. Intanto i tedeschi, che non si fidano, fanno entrare altre truppe in Italia.",
    ],
    title: "Lo sbarco in Sicilia e la caduta del fascismo",
    unit,
  }),
  topic({
    after: ["s10.caduta"],
    id: "s10.otto-settembre",
    items: [
      recall(
        "s10.otto-settembre.cassibile",
        "In quale località della Sicilia fu firmato l’armistizio il 3 settembre 1943?",
        "Cassibile",
        ["a Cassibile"]
      ),
      recall(
        "s10.otto-settembre.annuncio",
        "In quale giorno del 1943 l’armistizio fu annunciato agli italiani?",
        "8 settembre",
        [
          "l’8 settembre",
          "8 settembre 1943",
          "l’8 settembre 1943",
          "otto settembre",
          "l’otto settembre",
        ]
      ),
      recall(
        "s10.otto-settembre.brindisi",
        "In quale città pugliese si rifugiarono il re e Badoglio dopo aver lasciato Roma?",
        "Brindisi",
        ["a Brindisi"]
      ),
      recall(
        "s10.otto-settembre.cefalonia",
        "Su quale isola greca i tedeschi uccisero migliaia di soldati italiani della divisione Acqui?",
        "Cefalonia",
        ["a Cefalonia", "isola di Cefalonia", "l’isola di Cefalonia"]
      ),
      recall(
        "s10.otto-settembre.imi",
        "Con quale nome sono ricordati i soldati italiani deportati nei lager tedeschi dopo l’8 settembre 1943?",
        "Internati militari italiani",
        [
          "gli internati militari italiani",
          "internati militari",
          "gli internati militari",
          "IMI",
          "internati",
          "gli internati",
        ]
      ),
      recall(
        "s10.otto-settembre.cobelligerante",
        "Con quale termine gli Alleati definirono l’Italia del re dopo la dichiarazione di guerra alla Germania?",
        "Cobelligerante",
        [
          "paese cobelligerante",
          "cobelligeranza",
          "co-belligerante",
          "una cobelligerante",
          "cobelligeranti",
        ]
      ),
      explain(
        "s10.otto-settembre.cosa",
        "Che cosa accadde l’8 settembre 1943 e quali furono le conseguenze?",
        "L’8 settembre 1943 fu annunciato l’armistizio con gli Alleati, firmato il 3 settembre a Cassibile. Il re e Badoglio fuggirono da Roma a Brindisi e lasciarono l’esercito senza ordini. I tedeschi occuparono il Centro e il Nord del paese e disarmarono i soldati italiani. Più di 600.000 furono deportati in Germania, e chi resistette, come a Cefalonia, fu ucciso. L’Italia si trovò divisa in due: a sud gli Alleati e il governo del re, a nord i tedeschi. Molti italiani dovettero scegliere da che parte stare, e da questa scelta nacque la Resistenza.",
        [
          [
            "armistizio",
            "Dice che fu annunciato l’armistizio con gli Alleati e che il re e Badoglio lasciarono Roma",
          ],
          [
            "sfascio",
            "Dice che l’esercito restò senza ordini e che i tedeschi occuparono il Centro-Nord",
          ],
        ],
        [
          ["internati", "Ricorda i soldati italiani deportati in Germania"],
          [
            "cefalonia",
            "Nomina Cefalonia o la difesa di Roma a Porta San Paolo",
          ],
          ["divisione", "Dice che l’Italia rimase divisa in due"],
          ["scelta", "Collega l’8 settembre alla nascita della Resistenza"],
        ]
      ),
    ],
    lesson: [
      "Il governo Badoglio dura in bilico per quarantacinque giorni. Dice ai tedeschi di restare loro alleato e tratta in segreto con gli Alleati. Il 3 settembre 1943, a Cassibile, in Sicilia, l’Italia firma l’armistizio, cioè l’accordo che ferma i combattimenti. È una resa senza condizioni. Per alcuni giorni resta segreta.",
      "La sera dell’8 settembre 1943 l’armistizio viene annunciato alla radio. All’alba del 9 il re, Badoglio e i comandi militari lasciano Roma. Raggiungono Pescara e poi, per mare, Brindisi, in Puglia. Lì non ci sono tedeschi e stanno arrivando gli Alleati. Nasce così il «Regno del Sud», la parte d’Italia governata dal re. Nessuno dà ordini chiari all’esercito.",
      "I tedeschi avevano preparato da tempo un piano. In pochi giorni occupano il Centro e il Nord dell’Italia e disarmano i soldati italiani. A Roma soldati e civili combattono a Porta San Paolo, ma la città cade. Molti soldati gettano la divisa e cercano di tornare a casa.",
      "Lo stesso accade ai reparti italiani in Francia, nei Balcani e in Grecia. Più di 600.000 soldati sono deportati nei lager tedeschi, cioè nei campi di prigionia. Sono chiamati internati militari italiani. Quasi tutti rifiutano di combattere per Hitler e per Mussolini. Sull’isola greca di Cefalonia la divisione Acqui rifiuta di arrendersi. I tedeschi uccidono migliaia di soldati, anche dopo la resa.",
      "Il 13 ottobre 1943 il governo del re dichiara guerra alla Germania. Gli Alleati non considerano l’Italia un’alleata ma una «cobelligerante»: combatte con loro, ma resta un paese sconfitto. L’8 settembre è una data decisiva. Lo Stato si sfascia e ogni italiano deve scegliere da solo da che parte stare. Da questa scelta nasce la Resistenza.",
    ],
    title: "L’8 settembre 1943",
    unit,
  }),
  topic({
    after: ["s10.otto-settembre"],
    id: "s10.salo",
    items: [
      recall(
        "s10.salo.gran-sasso",
        "Su quale montagna dell’Abruzzo era prigioniero Mussolini quando i tedeschi lo liberarono il 12 settembre 1943?",
        "Gran Sasso",
        [
          "il Gran Sasso",
          "sul Gran Sasso",
          "Campo Imperatore",
          "a Campo Imperatore",
        ]
      ),
      recall(
        "s10.salo.nome",
        "Qual è il nome ufficiale della Repubblica di Salò?",
        "Repubblica Sociale Italiana",
        [
          "la Repubblica Sociale Italiana",
          "RSI",
          "la RSI",
          "Repubblica Sociale Italiana (RSI)",
        ]
      ),
      recall("s10.salo.lago", "Su quale lago si trova Salò?", "Lago di Garda", [
        "il lago di Garda",
        "Garda",
        "sul lago di Garda",
        "sul Garda",
      ]),
      recall(
        "s10.salo.gustav",
        "Come si chiamava la linea fortificata tedesca che passava per Cassino e divideva l’Italia dall’autunno 1943?",
        "Linea Gustav",
        ["la Linea Gustav", "Gustav"]
      ),
      recall(
        "s10.salo.verona",
        "In quale città si tenne nel gennaio 1944 il processo che condannò a morte Galeazzo Ciano?",
        "Verona",
        ["a Verona"]
      ),
      recall(
        "s10.salo.napoli",
        "Quale città del Sud insorse contro i tedeschi alla fine di settembre del 1943 e li cacciò prima dell’arrivo degli Alleati?",
        "Napoli",
        ["a Napoli"]
      ),
      explain(
        "s10.salo.cosa",
        "Che cosa fu la Repubblica di Salò?",
        "Fu lo Stato fascista nato nel settembre 1943 nell’Italia occupata dai tedeschi, con il nome ufficiale di Repubblica Sociale Italiana. La guidava Mussolini, liberato dai tedeschi sul Gran Sasso. I ministeri erano a Salò e in altri paesi del lago di Garda. In realtà era uno Stato fantoccio: le decisioni importanti le prendevano i tedeschi, che trattavano l’Italia come un paese occupato. La RSI arruolò i giovani con la forza, collaborò all’arresto degli ebrei e combatté contro i partigiani.",
        [
          [
            "stato",
            "Dice che fu lo Stato fascista guidato da Mussolini nel Centro-Nord dopo l’8 settembre",
          ],
          [
            "fantoccio",
            "Dice che dipendeva dai tedeschi, cioè che era uno Stato fantoccio",
          ],
        ],
        [
          ["nome", "Dà il nome ufficiale: Repubblica Sociale Italiana"],
          ["liberazione", "Ricorda la liberazione di Mussolini dal Gran Sasso"],
          [
            "repressione",
            "Ricorda la lotta contro i partigiani, la leva forzata o la persecuzione degli ebrei",
          ],
        ]
      ),
      explain(
        "s10.salo.divisione",
        "Come era divisa l’Italia dopo l’8 settembre 1943?",
        "L’Italia era divisa in due da un fronte di guerra. A sud c’erano gli Alleati e il Regno del Sud, con il re e Badoglio. Nel Centro e nel Nord c’erano i tedeschi e la Repubblica Sociale Italiana di Mussolini. Il fronte correva lungo la Linea Gustav, che passava per Cassino. Alcune regioni del Nord-Est erano amministrate direttamente dalla Germania. La divisione durò fino all’aprile 1945, mentre gli Alleati risalivano lentamente la penisola.",
        [
          [
            "sud",
            "Dice che a sud c’erano gli Alleati e il governo del re (Regno del Sud)",
          ],
          [
            "nord",
            "Dice che nel Centro-Nord c’erano i tedeschi e la Repubblica di Salò",
          ],
        ],
        [
          ["gustav", "Nomina la Linea Gustav o Cassino"],
          [
            "nordest",
            "Ricorda le regioni del Nord-Est controllate direttamente dalla Germania",
          ],
        ]
      ),
    ],
    lesson: [
      "Dopo l’arresto Mussolini è tenuto prigioniero sul Gran Sasso, in Abruzzo. Il 12 settembre 1943 un reparto di paracadutisti tedeschi lo libera e lo porta in Germania. Hitler lo mette a capo di un nuovo Stato fascista nell’Italia occupata.",
      "Il nuovo Stato si chiama Repubblica Sociale Italiana, in sigla RSI. È una repubblica perché Mussolini accusa il re di tradimento. È detta anche Repubblica di Salò, dal paese sul lago di Garda dove hanno sede alcuni ministeri. I suoi seguaci sono chiamati con disprezzo «repubblichini».",
      "La RSI è uno Stato fantoccio: sembra indipendente, ma comandano i tedeschi. La Germania tratta l’Italia come un paese occupato. Prende sotto il suo controllo diretto il Trentino, l’Alto Adige, il Friuli e la Venezia Giulia. Deporta in Germania lavoratori e macchinari.",
      "La RSI chiama alle armi i giovani. Chi non si presenta rischia la fucilazione. Molti scappano in montagna e si uniscono ai partigiani, cioè a chi combatte contro tedeschi e fascisti. Milizie fasciste come le Brigate nere arrestano, torturano e uccidono gli antifascisti. La RSI collabora anche all’arresto degli ebrei. Nel gennaio 1944, a Verona, un tribunale fascista processa i gerarchi che il 25 luglio avevano votato contro Mussolini. Li condanna a morte. Tra i fucilati c’è Galeazzo Ciano.",
      "L’Italia è ora divisa in due. A sud ci sono gli Alleati e il Regno del Sud. Gli Alleati sbarcano a Salerno nel settembre 1943. Alla fine di settembre Napoli insorge e caccia i tedeschi in quattro giorni di lotta. Nel Centro-Nord ci sono i tedeschi e la RSI. Il fronte si ferma sulla Linea Gustav, una linea di difese tedesche. Va dal Tirreno all’Adriatico e passa per Cassino.",
    ],
    title: "La Repubblica di Salò e l’Italia divisa",
    unit,
  }),
  topic({
    after: ["s10.salo"],
    id: "s10.resistenza",
    items: [
      recall(
        "s10.resistenza.cln",
        "Che cosa significa la sigla CLN?",
        "Comitato di Liberazione Nazionale",
        [
          "il Comitato di Liberazione Nazionale",
          "Comitati di Liberazione Nazionale",
          "Comitato di liberazione nazionale (CLN)",
        ]
      ),
      recall(
        "s10.resistenza.garibaldi",
        "Come si chiamavano le brigate partigiane legate al Partito comunista?",
        "Brigate Garibaldi",
        [
          "le Brigate Garibaldi",
          "Garibaldi",
          "brigate garibaldine",
          "garibaldini",
          "i garibaldini",
        ]
      ),
      recall(
        "s10.resistenza.gl",
        "Come si chiamavano le formazioni partigiane legate al Partito d’Azione?",
        "Giustizia e Libertà",
        [
          "le formazioni Giustizia e Libertà",
          "formazioni Giustizia e Libertà",
          "brigate Giustizia e Libertà",
          "le brigate Giustizia e Libertà",
          "GL",
          "brigate GL",
          "formazioni GL",
        ]
      ),
      recall(
        "s10.resistenza.togliatti",
        "Quale capo comunista, tornato in Italia nel marzo 1944, propose la «svolta di Salerno»?",
        "Palmiro Togliatti",
        ["Togliatti"]
      ),
      recall(
        "s10.resistenza.gap",
        "Con quale sigla sono noti i piccoli gruppi partigiani che agivano nelle città?",
        "GAP",
        [
          "i GAP",
          "Gruppi di Azione Patriottica",
          "Gruppi d’Azione Patriottica",
          "gappisti",
        ]
      ),
      recall(
        "s10.resistenza.pavone",
        "Quale storico ha descritto la Resistenza come tre guerre insieme: patriottica, civile e di classe?",
        "Claudio Pavone",
        ["Pavone"]
      ),
      explain(
        "s10.resistenza.cosa",
        "Che cosa fu la Resistenza italiana e come era organizzata?",
        "Fu la lotta armata e civile contro i tedeschi e i fascisti di Salò, tra l’8 settembre 1943 e l’aprile 1945. I partigiani erano ex soldati, antifascisti, operai, studenti e giovani che rifiutavano la leva di Salò. Combattevano in montagna con la guerriglia e in città con i GAP, con l’aiuto di molte donne e della popolazione. La guida politica era il Comitato di Liberazione Nazionale, che univa i partiti antifascisti. Le formazioni erano legate ai partiti: Brigate Garibaldi comuniste, Giustizia e Libertà del Partito d’Azione, Brigate Matteotti socialiste, e poi gruppi cattolici e monarchici. Tutti avevano lo stesso scopo: liberare l’Italia.",
        [
          [
            "lotta",
            "Dice che fu la lotta contro i tedeschi e i fascisti di Salò dopo l’8 settembre 1943",
          ],
          ["cln", "Nomina il CLN come guida unitaria dei partiti antifascisti"],
        ],
        [
          [
            "formazioni",
            "Nomina almeno due formazioni: Garibaldi, Giustizia e Libertà, Matteotti, cattolici o monarchici",
          ],
          [
            "chi",
            "Dice chi erano i partigiani: ex soldati, antifascisti, giovani renitenti alla leva",
          ],
          ["donne", "Ricorda il ruolo delle donne o l’aiuto della popolazione"],
          [
            "guerriglia",
            "Parla di guerriglia in montagna o di azioni in città",
          ],
        ]
      ),
      explain(
        "s10.resistenza.civile",
        "Perché si parla di guerra civile per gli anni 1943-1945?",
        "Perché in quegli anni italiani combatterono contro altri italiani: da una parte i partigiani, dall’altra i fascisti della Repubblica di Salò, alleati dei tedeschi. Lo storico Claudio Pavone ha spiegato che la Resistenza fu tre guerre insieme. Fu una guerra patriottica contro l’occupante tedesco e una guerra civile tra antifascisti e fascisti. Fu anche una guerra di classe, perché una parte dei partigiani voleva cambiare la società. Parlare di guerra civile non mette le due parti sullo stesso piano: una lottava per la libertà, l’altra stava con il nazismo.",
        [
          [
            "italiani",
            "Dice che italiani combatterono contro italiani: partigiani contro fascisti di Salò",
          ],
          [
            "tre",
            "Distingue la guerra civile dalla guerra di liberazione contro i tedeschi, o cita le tre guerre di Pavone",
          ],
        ],
        [
          ["pavone", "Nomina Claudio Pavone"],
          ["classe", "Ricorda la guerra di classe"],
          [
            "giudizio",
            "Osserva che le due parti non sono equivalenti: una combatteva per la libertà, l’altra con il nazismo",
          ],
        ]
      ),
    ],
    lesson: [
      "La Resistenza è la lotta contro i tedeschi e contro i fascisti di Salò. Comincia subito dopo l’8 settembre 1943, nell’Italia occupata. Chi combatte è chiamato partigiano. I primi gruppi nascono da soli: ex soldati, antifascisti perseguitati, operai, studenti. Poi arrivano molti giovani che rifiutano la leva della RSI.",
      "Il 9 settembre 1943, a Roma, i partiti antifascisti formano il Comitato di Liberazione Nazionale (CLN). Ne fanno parte, tra gli altri, comunisti, socialisti, Partito d’Azione, Democrazia cristiana e liberali. Hanno idee molto diverse, ma un nemico comune. Il CLN guida la lotta. Nel 1944 le bande partigiane si uniscono in un solo esercito, il Corpo Volontari della Libertà.",
      "Le formazioni restano legate ai partiti. Le Brigate Garibaldi sono comuniste e sono le più numerose. Giustizia e Libertà è del Partito d’Azione. Le Brigate Matteotti sono socialiste. Ci sono poi gruppi cattolici, come le Fiamme verdi, e reparti monarchici, detti «badogliani» o «azzurri».",
      "In montagna i partigiani fanno la guerriglia: imboscate, sabotaggi, attacchi rapidi. In città agiscono i GAP, Gruppi di Azione Patriottica. Nelle fabbriche gli operai scioperano. Le donne combattono, portano messaggi e armi come «staffette», nascondono i ricercati. Anche molti civili aiutano i partigiani. Tra l’estate e l’autunno del 1944 in alcune valli nascono «repubbliche partigiane». Sono zone libere che durano poche settimane, come l’Ossola.",
      "Al Sud i partiti del CLN non vogliono collaborare con il re, che aveva appoggiato il fascismo. Nel marzo 1944 torna dall’esilio Palmiro Togliatti, capo dei comunisti. Propone di rinviare a dopo la guerra la scelta tra monarchia e repubblica. Prima bisogna cacciare i tedeschi. È la «svolta di Salerno», dal nome della città dove ha sede il governo. Nell’aprile 1944 nasce un governo di unità nazionale con tutti i partiti antifascisti. Lo guida ancora Badoglio.",
      "In quegli anni italiani combattono contro italiani: partigiani contro fascisti di Salò. Per questo si parla anche di guerra civile. Lo storico Claudio Pavone ha descritto la Resistenza come tre guerre insieme. È una guerra patriottica contro i tedeschi. È una guerra civile contro i fascisti. È una guerra di classe per chi sogna una società nuova. Le due parti però non sono uguali: una combatte per la libertà, l’altra a fianco del nazismo.",
    ],
    title: "La Resistenza e la guerra civile",
    unit,
  }),
  topic({
    after: ["s10.salo"],
    id: "s10.deportazione",
    items: [
      recall(
        "s10.stragi.ghetto",
        "In quale giorno del 1943 le SS rastrellarono il ghetto di Roma?",
        "16 ottobre",
        ["il 16 ottobre", "16 ottobre 1943", "il 16 ottobre 1943", "16/10/1943"]
      ),
      recall(
        "s10.stragi.risiera",
        "Come si chiamava il lager di Trieste, l’unico in Italia con un forno crematorio?",
        "Risiera di San Sabba",
        ["la Risiera di San Sabba", "San Sabba", "Risiera", "la Risiera"]
      ),
      recall(
        "s10.stragi.fossoli",
        "In quale campo di transito vicino a Modena passarono molti ebrei italiani prima della deportazione, tra cui Primo Levi?",
        "Fossoli",
        [
          "campo di Fossoli",
          "il campo di Fossoli",
          "a Fossoli",
          "Fossoli di Carpi",
        ]
      ),
      explain(
        "s10.stragi.ebrei",
        "Che cosa accadde agli ebrei italiani dopo l’8 settembre 1943?",
        "Fino al 1943 gli ebrei italiani erano discriminati dalle leggi razziali del 1938, ma non deportati. Con l’occupazione tedesca cominciò la deportazione verso i campi di sterminio. Il 16 ottobre 1943 le SS rastrellarono il ghetto di Roma e mandarono ad Auschwitz più di mille persone: quasi nessuna tornò. Anche la Repubblica di Salò ordinò l’arresto di tutti gli ebrei e la sua polizia collaborò. I prigionieri passavano da campi come Fossoli e la Risiera di San Sabba, e in tutta Italia le vittime furono più di 7.000. Molti ebrei si salvarono grazie all’aiuto di altri italiani e di conventi.",
        [
          [
            "deportazione",
            "Dice che con l’occupazione tedesca gli ebrei furono arrestati e deportati nei campi di sterminio",
          ],
          [
            "roma",
            "Ricorda il rastrellamento del ghetto di Roma del 16 ottobre 1943",
          ],
        ],
        [
          [
            "rsi",
            "Dice che anche la Repubblica di Salò collaborò agli arresti",
          ],
          ["campi", "Nomina Fossoli o la Risiera di San Sabba"],
          ["aiuto", "Ricorda chi nascose e aiutò gli ebrei"],
          ["leggi", "Ricorda le leggi razziali del 1938 come premessa"],
        ]
      ),
    ],
    lesson: [
      "L’occupazione tedesca porta in Italia la Shoah, lo sterminio degli ebrei. Fino al 1943 gli ebrei italiani sono colpiti dalle leggi razziali del 1938, ma non sono deportati. Dopo l’8 settembre cominciano gli arresti e le deportazioni verso i campi di sterminio.",
      "All’alba del 16 ottobre 1943 le SS circondano il ghetto di Roma, l’antico quartiere ebraico. È un rastrellamento, cioè una cattura in massa. Arrestano più di mille persone, tra cui molti bambini, e le mandano ad Auschwitz. Quasi nessuno torna.",
      "Anche la Repubblica di Salò fa la sua parte. Alla fine del 1943 ordina l’arresto di tutti gli ebrei, e la polizia fascista collabora con i tedeschi. I prigionieri passano da campi di transito come Fossoli, vicino a Modena. Da lì parte per Auschwitz anche Primo Levi, che lo racconta in «Se questo è un uomo». A Trieste funziona la Risiera di San Sabba, l’unico lager in Italia con un forno crematorio.",
      "In tutta Italia le vittime ebree sono più di 7.000. Molti ebrei si salvano perché altri italiani, e molti conventi, li nascondono.",
    ],
    title: "La deportazione degli ebrei italiani",
    unit,
  }),
  topic({
    after: ["s10.resistenza"],
    id: "s10.stragi",
    items: [
      recall(
        "s10.stragi.ardeatine",
        "Quante persone furono uccise dai tedeschi alle Fosse Ardeatine il 24 marzo 1944?",
        "335",
        ["trecentotrentacinque"]
      ),
      recall(
        "s10.stragi.rasella",
        "In quale via di Roma avvenne l’attentato partigiano che i tedeschi vendicarono con le Fosse Ardeatine?",
        "Via Rasella",
        ["Rasella", "in via Rasella", "a via Rasella"]
      ),
      recall(
        "s10.stragi.marzabotto",
        "In quale paese dell’Appennino bolognese le SS uccisero centinaia di civili nell’autunno del 1944?",
        "Marzabotto",
        ["a Marzabotto", "Monte Sole"]
      ),
      recall(
        "s10.stragi.stazzema",
        "In quale paese della Toscana le SS uccidono centinaia di abitanti e sfollati il 12 agosto 1944?",
        "Sant’Anna di Stazzema",
        [
          "a Sant’Anna di Stazzema",
          "Sant Anna di Stazzema",
          "Santanna di Stazzema",
          "S. Anna di Stazzema",
          "Sant’Anna",
          "Sant Anna",
          "Stazzema",
        ]
      ),
      explain(
        "s10.stragi.civili",
        "Che cosa furono le stragi nazifasciste in Italia? Fai degli esempi.",
        "Furono uccisioni di massa di civili e prigionieri compiute dai tedeschi, spesso con l’aiuto dei fascisti di Salò, tra il 1943 e il 1945. Servivano a punire le azioni dei partigiani e a terrorizzare la popolazione che li aiutava. Alle Fosse Ardeatine, a Roma, il 24 marzo 1944 furono uccise 335 persone per vendicare l’attentato di via Rasella. Molte stragi del 1944 avvennero lungo la ritirata tedesca verso la Linea gotica. A Sant’Anna di Stazzema, in Toscana, e a Marzabotto, vicino a Bologna, le SS uccisero centinaia di persone. La maggior parte erano donne, vecchi e bambini.",
        [
          [
            "cosa",
            "Dice che furono uccisioni di civili compiute dai tedeschi, spesso con i fascisti, come rappresaglia o per terrorizzare",
          ],
          [
            "esempi",
            "Nomina almeno due stragi tra Fosse Ardeatine, Sant’Anna di Stazzema e Marzabotto",
          ],
        ],
        [
          [
            "rasella",
            "Collega le Fosse Ardeatine all’attentato di via Rasella",
          ],
          [
            "vittime",
            "Dice che le vittime erano in gran parte donne, anziani e bambini",
          ],
          [
            "gotica",
            "Colloca molte stragi del 1944 lungo la ritirata tedesca o la Linea gotica",
          ],
        ]
      ),
    ],
    lesson: [
      "Nell’Italia occupata i tedeschi colpiscono anche la popolazione civile. Vogliono punire le azioni dei partigiani e spaventare chi li aiuta. Usano la rappresaglia, cioè la vendetta su persone che non c’entrano. Spesso i fascisti di Salò li aiutano. Per questo si parla di stragi nazifasciste.",
      "Il 23 marzo 1944, a Roma, i partigiani dei GAP fanno esplodere una bomba in via Rasella. Muoiono più di trenta soldati tedeschi. Il comando tedesco ordina di uccidere dieci italiani per ogni tedesco morto. Il giorno dopo, il 24 marzo, alle Fosse Ardeatine sono uccise 335 persone. Le Fosse Ardeatine sono vecchie cave alle porte della città. Le vittime sono prigionieri politici, ebrei, militari, civili.",
      "Nell’estate del 1944 i tedeschi si ritirano verso nord. Si fermano sulla Linea gotica, una nuova linea di difese sull’Appennino tra Toscana ed Emilia. Lungo la ritirata e vicino al fronte massacrano interi paesi. Il 12 agosto 1944 a Sant’Anna di Stazzema, in Toscana, le SS uccidono centinaia di abitanti e sfollati. Tra il 29 settembre e il 5 ottobre colpiscono Marzabotto e il vicino Monte Sole, nell’Appennino bolognese. Le vittime sono molte centinaia. Sono quasi tutti donne, vecchi e bambini.",
    ],
    title: "Le stragi nazifasciste",
    unit,
  }),
  topic({
    after: ["s10.resistenza"],
    id: "s10.liberazione",
    items: [
      recall(
        "s10.liberazione.roma",
        "In quale giorno del 1944 gli Alleati liberano Roma?",
        "4 giugno",
        ["il 4 giugno", "4 giugno 1944", "il 4 giugno 1944", "4/6/1944"]
      ),
      recall(
        "s10.liberazione.gotica",
        "Come si chiamava la linea di difese tedesche sull’Appennino, tra la Toscana e l’Emilia, che fermò gli Alleati dall’autunno 1944?",
        "Linea gotica",
        ["la Linea gotica", "Gotica"]
      ),
      recall(
        "s10.liberazione.data",
        "In quale giorno si celebra la Festa della Liberazione?",
        "25 aprile",
        ["il 25 aprile", "25 aprile 1945", "il 25 aprile 1945"]
      ),
      recall(
        "s10.liberazione.dongo",
        "In quale paese sul lago di Como i partigiani catturarono Mussolini?",
        "Dongo",
        ["a Dongo"]
      ),
      recall(
        "s10.liberazione.loreto",
        "In quale piazza di Milano fu esposto il corpo di Mussolini?",
        "Piazzale Loreto",
        ["a piazzale Loreto", "in piazzale Loreto", "Loreto", "piazza Loreto"]
      ),
      recall(
        "s10.liberazione.fucilazione",
        "In quale giorno del 1945 Mussolini è fucilato dai partigiani?",
        "28 aprile",
        ["il 28 aprile", "28 aprile 1945", "il 28 aprile 1945", "28/4/1945"]
      ),
      recall(
        "s10.liberazione.bonomi",
        "Chi sostituì Badoglio alla guida del governo dopo la liberazione di Roma?",
        "Ivanoe Bonomi",
        ["Bonomi"]
      ),
      explain(
        "s10.liberazione.tappe",
        "Attraverso quali tappe si arrivò alla liberazione dell’Italia?",
        "Gli Alleati risalirono la penisola lentamente, fermati per mesi sulla Linea Gustav, a Cassino. Roma fu liberata il 4 giugno 1944 e Firenze in agosto. Poi i tedeschi resistettero per tutto l’inverno sulla Linea gotica, sull’Appennino. Nell’aprile 1945 gli Alleati sfondarono il fronte e il 25 aprile il CLN dell’Alta Italia ordinò l’insurrezione generale: i partigiani liberarono Milano, Torino e Genova. Mussolini fu catturato a Dongo e fucilato il 28 aprile. Pochi giorni dopo i tedeschi in Italia si arresero.",
        [
          [
            "roma",
            "Dice che gli Alleati risalirono lentamente la penisola e liberarono Roma nel giugno 1944",
          ],
          [
            "aprile",
            "Dice che il 25 aprile 1945 l’insurrezione partigiana liberò le città del Nord",
          ],
        ],
        [
          ["linee", "Nomina la Linea Gustav o la Linea gotica"],
          ["mussolini", "Ricorda la cattura e la fucilazione di Mussolini"],
          ["resa", "Ricorda la resa dei tedeschi in Italia"],
          ["firenze", "Ricorda la liberazione di Firenze o di Bologna"],
        ]
      ),
      explain(
        "s10.liberazione.significato",
        "Perché il 25 aprile è una data importante per l’Italia?",
        "Il 25 aprile 1945 il Comitato di Liberazione Nazionale dell’Alta Italia ordinò l’insurrezione contro tedeschi e fascisti. Le grandi città del Nord furono liberate dai partigiani e dalla popolazione, prima dell’arrivo degli Alleati. La data segna la fine dell’occupazione tedesca e di vent’anni di fascismo. Mostra che gli italiani contribuirono alla propria liberazione. Dalla Resistenza nacquero la Repubblica e la Costituzione. Per questo il 25 aprile è festa nazionale.",
        [
          [
            "insurrezione",
            "Dice che il 25 aprile 1945 ci fu l’insurrezione che liberò il Nord",
          ],
          [
            "fine",
            "Dice che segna la fine dell’occupazione tedesca e del fascismo",
          ],
        ],
        [
          [
            "contributo",
            "Dice che gli italiani contribuirono alla propria liberazione",
          ],
          [
            "repubblica",
            "Collega la Resistenza alla Repubblica o alla Costituzione",
          ],
          ["festa", "Ricorda che è festa nazionale"],
        ]
      ),
    ],
    lesson: [
      "Gli Alleati risalgono l’Italia lentamente. Per mesi sono fermi davanti alla Linea Gustav. A Cassino si combatte dall’inizio del 1944 fino a maggio, e l’antica abbazia di Montecassino è distrutta dalle bombe. Nel gennaio 1944 gli Alleati sbarcano ad Anzio, ma restano bloccati. Roma è liberata il 4 giugno 1944.",
      "Dopo la liberazione di Roma il re lascia i poteri al figlio Umberto. Badoglio si dimette. Capo del governo diventa Ivanoe Bonomi, presidente del CLN. In agosto è liberata Firenze, dove i partigiani combattono in città. Poi i tedeschi si fermano sulla Linea gotica, sull’Appennino tra la Toscana e l’Emilia.",
      "L’inverno 1944-1945 è il più duro. Gli Alleati sono fermi. Al Nord ci sono fame, freddo, bombardamenti e rastrellamenti, cioè grandi operazioni per catturare i partigiani. Molte bande si sciolgono o si nascondono. Ma la Resistenza sopravvive.",
      "Nell’aprile 1945 gli Alleati sfondano la Linea gotica. Bologna è liberata il 21 aprile. Il 25 aprile il CLN dell’Alta Italia, che guida la Resistenza al Nord, ordina l’insurrezione generale. I partigiani e la popolazione liberano Milano, Torino e Genova prima dell’arrivo degli Alleati. Salvano anche fabbriche e centrali, che i tedeschi volevano distruggere.",
      "Mussolini fugge verso la Svizzera, nascosto in una colonna tedesca. I partigiani lo riconoscono e lo catturano a Dongo, sul lago di Como. Il 28 aprile è fucilato a Giulino di Mezzegra, lì vicino. Il suo corpo è esposto a Milano, in piazzale Loreto. Nello stesso luogo, nel 1944, i fascisti avevano lasciato in strada i corpi di quindici partigiani fucilati. Pochi giorni dopo le truppe tedesche in Italia si arrendono.",
      "Il 25 aprile è oggi la Festa della Liberazione. Ricorda la fine dell’occupazione tedesca e del fascismo. Ricorda anche che gli italiani hanno contribuito a liberarsi da soli. Da questa esperienza nasceranno la Repubblica e la Costituzione.",
    ],
    title: "La liberazione",
    unit,
  }),
  topic({
    after: ["s10.liberazione"],
    id: "s10.foibe",
    items: [
      recall(
        "s10.foibe.carso",
        "Su quale altopiano, tra Trieste e l’Istria, si trovano le foibe?",
        "Carso",
        [
          "il Carso",
          "sul Carso",
          "altopiano del Carso",
          "l’altopiano del Carso",
        ]
      ),
      recall(
        "s10.foibe.tito",
        "Chi era il capo dei partigiani comunisti jugoslavi?",
        "Tito",
        [
          "Josip Broz Tito",
          "il maresciallo Tito",
          "maresciallo Tito",
          "Josip Broz",
        ]
      ),
      recall(
        "s10.foibe.trieste",
        "Quale città italiana fu occupata dalle truppe jugoslave per circa quaranta giorni nel maggio-giugno 1945?",
        "Trieste",
        ["a Trieste"]
      ),
      recall(
        "s10.foibe.trattato",
        "In che anno il trattato di pace di Parigi assegna alla Jugoslavia quasi tutta l’Istria, Fiume e Zara?",
        "1947"
      ),
      recall(
        "s10.foibe.ritorno",
        "In che anno Trieste torna all’Italia, dopo gli anni di amministrazione alleata?",
        "1954"
      ),
      recall(
        "s10.foibe.esodo",
        "Come si chiama la partenza in massa degli italiani dall’Istria, da Fiume e dalla Dalmazia nel dopoguerra?",
        "Esodo giuliano-dalmata",
        [
          "l’esodo giuliano-dalmata",
          "esodo giuliano dalmata",
          "esodo istriano",
          "l’esodo istriano",
          "esodo",
          "l’esodo",
          "esodo istriano-dalmata",
          "esodo istriano dalmata",
          "esodo giuliano",
          "esodo giuliano-dalmata e istriano",
        ]
      ),
      recall(
        "s10.foibe.ricordo",
        "In quale giorno dell’anno si celebra il Giorno del ricordo, dedicato alle vittime delle foibe e all’esodo?",
        "10 febbraio",
        ["il 10 febbraio", "dieci febbraio"]
      ),
      explain(
        "s10.foibe.cosa",
        "Che cosa furono le foibe e in quale contesto avvennero?",
        "Le foibe sono cavità naturali profonde del Carso. Il nome indica le uccisioni di migliaia di italiani compiute dai partigiani jugoslavi di Tito in Istria, a Trieste e a Gorizia. Ci furono due ondate: nell’autunno 1943, dopo l’8 settembre, e nella primavera 1945, quando gli jugoslavi occuparono la Venezia Giulia. Furono colpiti fascisti, ma anche civili e antifascisti contrari all’annessione alla Jugoslavia: molti furono gettati nelle foibe, altri morirono nei campi di prigionia. Alle spalle c’erano vent’anni di oppressione fascista degli slavi e l’occupazione italiana della Jugoslavia: questo spiega il contesto, ma non giustifica le uccisioni. Dopo la guerra circa 300.000 italiani lasciarono quelle terre: è l’esodo giuliano-dalmata.",
        [
          [
            "cosa",
            "Dice che furono uccisioni di italiani compiute dai partigiani jugoslavi di Tito al confine orientale",
          ],
          [
            "quando",
            "Colloca i fatti dopo l’8 settembre 1943 e nella primavera del 1945",
          ],
        ],
        [
          [
            "contesto",
            "Ricorda l’oppressione fascista degli slavi o l’occupazione italiana della Jugoslavia",
          ],
          [
            "vittime",
            "Dice che furono colpiti non solo fascisti, ma anche civili e oppositori dell’annessione",
          ],
          ["esodo", "Ricorda l’esodo giuliano-dalmata"],
          ["carso", "Spiega che le foibe sono cavità naturali del Carso"],
        ]
      ),
      explain(
        "s10.foibe.bilancio",
        "Traccia un bilancio della guerra dell’Italia dal 1940 al 1945.",
        "L’Italia entrò in guerra nel 1940 impreparata, per la scelta di Mussolini di affiancare Hitler. Le sconfitte in Grecia, in Africa, sul mare e in Russia distrussero il consenso al fascismo, che cadde il 25 luglio 1943. Con l’armistizio dell’8 settembre lo Stato si sfasciò e il paese fu diviso: a sud gli Alleati e il re, a nord i tedeschi e la Repubblica di Salò. Per venti mesi l’Italia fu campo di battaglia, con deportazioni, stragi di civili e guerra civile. La Resistenza permise agli italiani di contribuire alla liberazione del 25 aprile 1945, e da essa nacquero la Repubblica e la Costituzione. Il prezzo della guerra fu altissimo: centinaia di migliaia di morti, città distrutte, la perdita delle colonie e dei territori del confine orientale, con le foibe e l’esodo.",
        [
          [
            "sconfitta",
            "Dice che la guerra fascista finì in una sconfitta che portò alla caduta del regime nel 1943",
          ],
          [
            "resistenza",
            "Dice che dopo l’8 settembre il paese fu diviso e che la Resistenza contribuì alla liberazione",
          ],
        ],
        [
          [
            "fronti",
            "Nomina almeno due fronti perduti: Grecia, Africa, Mediterraneo o Russia",
          ],
          [
            "civili",
            "Ricorda le sofferenze dei civili: stragi, deportazioni o guerra civile",
          ],
          ["confine", "Ricorda le perdite territoriali, le foibe o l’esodo"],
          [
            "repubblica",
            "Collega la Resistenza alla nascita della Repubblica e della Costituzione",
          ],
        ]
      ),
    ],
    lesson: [
      "Il confine orientale d’Italia è una terra mista. La Venezia Giulia è la zona di Trieste e Gorizia. Lì, in Istria e in Dalmazia vivono da secoli italiani, sloveni e croati. Dopo la Prima guerra mondiale Trieste, Gorizia, l’Istria e la città di Zara passano all’Italia. Nel 1924 si aggiunge Fiume. Il fascismo opprime sloveni e croati, che sono popoli slavi. Vieta le loro lingue in pubblico, chiude le loro scuole, cambia i cognomi. Nel 1941 l’Italia occupa con la Germania una parte della Jugoslavia e reprime duramente i partigiani jugoslavi.",
      "Le foibe sono cavità naturali del Carso, l’altopiano tra Trieste e l’Istria. Sono pozzi profondi nella roccia. Il nome è passato a indicare le uccisioni di italiani compiute dai partigiani comunisti jugoslavi, guidati da Tito.",
      "Le ondate di violenza sono due. La prima è nell’autunno 1943, in Istria, dopo l’8 settembre: le vittime sono alcune centinaia. La seconda, più grave, è nella primavera 1945, quando l’esercito jugoslavo occupa la Venezia Giulia. Il 1° maggio 1945 le truppe di Tito entrano a Trieste e la occupano per circa quaranta giorni. Migliaia di italiani sono arrestati. Molti sono uccisi e gettati nelle foibe. Altri muoiono nei campi di prigionia jugoslavi.",
      "Le vittime sono in tutto alcune migliaia. Il numero è ancora discusso: secondo molti storici sono tra 5.000 e 10.000, contando anche i morti nei campi. Sono colpiti fascisti e collaboratori dei tedeschi, ma anche civili senza colpe. Sono colpiti anche antifascisti contrari all’annessione, cioè al passaggio di quelle terre alla Jugoslavia. Le cause sono due. La prima è la vendetta per le violenze subite. La seconda è un piano politico: eliminare chi si oppone all’annessione.",
      "Il 10 febbraio 1947 il trattato di pace di Parigi assegna alla Jugoslavia quasi tutta l’Istria, Fiume e Zara. Nel dopoguerra, in più ondate, circa 300.000 italiani lasciano le loro case e si rifugiano in Italia. È l’esodo giuliano-dalmata. Trieste resta per anni sotto l’amministrazione degli Alleati. Torna all’Italia solo nel 1954.",
      "Per decenni di questi fatti si è parlato poco. Dal 2004 una legge ha istituito il Giorno del ricordo. Si celebra il 10 febbraio, data del trattato di Parigi. Capire il contesto, cioè le violenze fasciste di prima, non significa giustificare le foibe. Significa ricordare tutte le vittime di quel confine.",
    ],
    title: "Le foibe e l’esodo giuliano-dalmata",
    unit,
  }),
];
