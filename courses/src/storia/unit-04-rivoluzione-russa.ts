import { explain, recall, topic } from "./build.ts";

const unit = "La Rivoluzione russa e lo stalinismo";

/**
 * Unit 4 of the programme: the two Russian revolutions of 1917, Lenin in
 * power, the civil war, war communism and the NEP, the birth of the USSR, and
 * Stalin's rise, five-year plans, purges and totalitarian state.
 */
export const rivoluzioneRussa = [
  topic({
    id: "s04.febbraio",
    items: [
      recall(
        "s04.febbraio.anno",
        "In che anno scoppia la rivoluzione di febbraio in Russia?",
        "1917"
      ),
      recall(
        "s04.febbraio.citta",
        "In quale città, allora capitale dell’Impero russo, scoppia la rivoluzione di febbraio?",
        "Pietrogrado",
        [
          "a Pietrogrado",
          "Petrogrado",
          "San Pietroburgo",
          "a San Pietroburgo",
          "Pietroburgo",
        ]
      ),
      recall(
        "s04.febbraio.zar",
        "Quale zar è costretto ad abdicare dalla rivoluzione di febbraio?",
        "Nicola II",
        ["lo zar Nicola II", "Nicola secondo", "Nicola 2", "zar Nicola II"]
      ),
      recall(
        "s04.febbraio.soviet",
        "Come si chiamano in Russia i consigli eletti da operai, soldati e contadini?",
        "Soviet",
        ["i soviet", "il soviet"]
      ),
      recall(
        "s04.febbraio.doppio",
        "Con quale espressione si indica la convivenza tra governo provvisorio e soviet nel 1917?",
        "Doppio potere",
        ["il doppio potere", "dualismo di poteri", "dualismo dei poteri"]
      ),
      recall(
        "s04.febbraio.calendario",
        "Quale calendario usa la Russia nel 1917, indietro di tredici giorni rispetto al nostro?",
        "Calendario giuliano",
        ["il calendario giuliano", "giuliano", "il giuliano"]
      ),
      explain(
        "s04.febbraio.cause",
        "Perché nel febbraio 1917 scoppia la rivoluzione in Russia e che cosa ottiene?",
        "La Russia è stremata dalla Prima guerra mondiale: l’esercito subisce sconfitte gravissime e nelle città manca il pane. A Pietrogrado scendono in piazza le donne e gli operai, e dopo pochi giorni i soldati si uniscono a loro invece di sparare. Lo zar Nicola II è costretto ad abdicare e finisce la monarchia dei Romanov. Nasce un governo provvisorio liberale, ma accanto a esso ci sono i soviet: è il doppio potere.",
        [
          [
            "guerra",
            "Collega la rivoluzione alla guerra: sconfitte militari o fame nelle città",
          ],
          ["abdicazione", "Dice che lo zar abdica e la monarchia finisce"],
        ],
        [
          [
            "soldati",
            "Ricorda che i soldati passano dalla parte dei manifestanti",
          ],
          ["governo", "Nomina il governo provvisorio"],
          ["soviet", "Nomina i soviet o il doppio potere"],
        ]
      ),
      explain(
        "s04.febbraio.potere",
        "Che cosa si intende per «doppio potere» nella Russia del 1917?",
        "Dopo la caduta dello zar in Russia ci sono due centri di potere. Il primo è il governo provvisorio, nominato dalla Duma e formato soprattutto da liberali: ha il potere ufficiale. Il secondo sono i soviet, i consigli eletti da operai, soldati e contadini, che hanno il vero seguito tra le masse. I due poteri convivono ma non sono d’accordo, soprattutto sulla guerra, che il governo vuole continuare.",
        [
          ["governo", "Indica il governo provvisorio come primo potere"],
          ["soviet", "Indica i soviet come secondo potere"],
        ],
        [
          [
            "chi",
            "Spiega che i soviet sono consigli di operai, soldati e contadini",
          ],
          ["guerra", "Dice che il contrasto riguarda soprattutto la guerra"],
        ]
      ),
    ],
    lesson: [
      "All’inizio del 1917 la Russia zarista, già scossa dalla rivoluzione del 1905, è in ginocchio per la Prima guerra mondiale. L’esercito ha subito sconfitte pesanti e i tedeschi avanzano. Nelle città mancano il pane e il combustibile.",
      "Nel 1917 la Russia usa ancora il calendario giuliano, che è indietro di tredici giorni rispetto al nostro. Per questo le date russe di quell’anno sono diverse dalle nostre. La rivoluzione «di febbraio» per noi cade in marzo, quella «d’ottobre» in novembre. Dal 1918 anche la Russia adotta il nostro calendario.",
      "Il 23 febbraio (8 marzo per il nostro calendario) a Pietrogrado, la capitale, scoppia una protesta spontanea. In piazza ci sono moltissime donne e gli operai delle fabbriche. Dopo pochi giorni i soldati rifiutano di sparare e si uniscono alla folla.",
      "Lo zar Nicola II è costretto ad abdicare. Finisce così la dinastia dei Romanov, al potere da tre secoli. È la rivoluzione di febbraio.",
      "La Duma, il parlamento russo, nomina un governo provvisorio guidato dal principe L’vov. È formato soprattutto da liberali ed è sostenuto dalla borghesia. Nello stesso tempo rinascono i soviet, già comparsi nella rivoluzione del 1905. Sono consigli eletti da operai, soldati e contadini. All’inizio li guidano i menscevichi e i socialrivoluzionari, cioè i socialisti moderati e il partito dei contadini.",
      "La Russia ha quindi due poteri: il governo provvisorio, che ha l’autorità ufficiale, e i soviet, che hanno il seguito delle masse. Si parla di «doppio potere». Il problema più grave è la guerra. Il governo decide di continuarla, per rispettare gli accordi con gli alleati. Ma i soldati e il popolo vogliono la pace.",
    ],
    title: "La rivoluzione di febbraio",
    unit,
  }),
  topic({
    after: ["s04.febbraio"],
    id: "s04.ottobre",
    items: [
      recall(
        "s04.ottobre.tesi",
        "Come si chiama il programma che Lenin presenta al suo ritorno in Russia nel 1917?",
        "Tesi di aprile",
        ["le tesi di aprile", "tesi d’aprile", "le tesi d’aprile"]
      ),
      recall(
        "s04.ottobre.partito",
        "Come si chiama la corrente rivoluzionaria dei socialdemocratici russi guidata da Lenin?",
        "Bolscevichi",
        [
          "i bolscevichi",
          "bolscevica",
          "corrente bolscevica",
          "la corrente bolscevica",
          "partito bolscevico",
          "il partito bolscevico",
        ]
      ),
      recall(
        "s04.ottobre.kerenskij",
        "Chi guida il governo provvisorio dall’estate del 1917 fino alla rivoluzione d’ottobre?",
        "Aleksandr Kerenskij",
        [
          "Kerenskij",
          "Kerensky",
          "Kerenski",
          "Aleksandr Kerensky",
          "Alexander Kerensky",
          "Alexander Kerenskij",
        ]
      ),
      recall(
        "s04.ottobre.kornilov",
        "Quale generale tenta un colpo di Stato contro il governo provvisorio nell’agosto 1917?",
        "Kornilov",
        ["Lavr Kornilov", "il generale Kornilov", "generale Kornilov"]
      ),
      recall(
        "s04.ottobre.palazzo",
        "Quale palazzo di Pietrogrado, sede del governo provvisorio, viene occupato dai bolscevichi nell’ottobre 1917?",
        "Palazzo d’Inverno",
        ["il Palazzo d’Inverno", "Palazzo di Inverno", "il Palazzo di Inverno"]
      ),
      recall(
        "s04.ottobre.mese",
        "In quale mese del nostro calendario cade la rivoluzione russa detta «d’ottobre»?",
        "Novembre",
        ["a novembre", "in novembre", "novembre 1917"]
      ),
      explain(
        "s04.ottobre.tesi-contenuto",
        "Che cosa chiede Lenin nelle «tesi di aprile»?",
        "Lenin torna dall’esilio in Svizzera nell’aprile 1917 e presenta ai bolscevichi un programma in pochi punti. Chiede la pace immediata, la terra ai contadini e nessun appoggio al governo provvisorio. Tutto il potere deve passare ai soviet. Per Lenin la Russia può arrivare subito alla rivoluzione socialista, senza aspettare una lunga fase di governo borghese.",
        [
          ["pace", "Dice che Lenin chiede la pace immediata"],
          ["soviet", "Dice che Lenin vuole tutto il potere ai soviet"],
        ],
        [
          ["terra", "Ricorda la richiesta di dare la terra ai contadini"],
          [
            "governo",
            "Dice che Lenin rifiuta ogni appoggio al governo provvisorio",
          ],
          [
            "socialista",
            "Dice che per Lenin la rivoluzione socialista è possibile subito",
          ],
        ]
      ),
      explain(
        "s04.ottobre.come",
        "Come arrivano i bolscevichi al potere nell’ottobre 1917?",
        "Nell’estate del 1917 il governo provvisorio perde credito: continua la guerra e una nuova offensiva fallisce. In agosto il generale Kornilov tenta un colpo di Stato, e sono i bolscevichi a mobilitare le masse per fermarlo. Così ottengono la maggioranza nei soviet di Pietrogrado e di Mosca. Lenin convince il partito a insorgere. Tra il 24 e il 25 ottobre (6 e 7 novembre per il nostro calendario) i bolscevichi occupano i punti chiave della capitale e poi il Palazzo d’Inverno. Kerenskij fugge.",
        [
          [
            "insurrezione",
            "Dice che i bolscevichi prendono il potere con un’insurrezione armata a Pietrogrado",
          ],
          [
            "crisi",
            "Spiega che il governo provvisorio era indebolito dalla guerra o dal tentativo di Kornilov",
          ],
        ],
        [
          ["data", "Colloca l’insurrezione nell’ottobre (novembre) 1917"],
          ["palazzo", "Nomina la presa del Palazzo d’Inverno"],
          ["soviet", "Ricorda la maggioranza bolscevica nei soviet"],
        ]
      ),
    ],
    lesson: [
      "I socialdemocratici russi, di idee marxiste, sono divisi dal 1903 in due correnti. I menscevichi vogliono un partito aperto e riforme graduali. I bolscevichi, guidati da Lenin, vogliono un partito piccolo e disciplinato di rivoluzionari di professione.",
      "Nel febbraio 1917 Lenin è in esilio in Svizzera. Torna in Russia in aprile, attraversando la Germania in treno. I tedeschi lo lasciano passare perché sperano che indebolisca il nemico. A Pietrogrado presenta le «tesi di aprile»: pace subito, terra ai contadini, nessun appoggio al governo provvisorio, tutto il potere ai soviet. Per Lenin la Russia può fare subito la rivoluzione socialista, senza passare prima per una lunga fase di governo borghese.",
      "In estate la crisi peggiora. In giugno il ministro della Guerra, il socialista moderato Aleksandr Kerenskij, lancia una nuova offensiva militare. È un disastro. I soldati disertano e i contadini occupano le terre.",
      "In luglio una rivolta di soldati e operai a Pietrogrado viene repressa e Lenin fugge in Finlandia. Subito dopo Kerenskij diventa capo del governo provvisorio.",
      "In agosto il generale Kornilov, capo dell’esercito, marcia sulla capitale per imporre l’ordine con la forza. Per fermarlo Kerenskij deve chiedere aiuto ai bolscevichi, che mobilitano operai e soldati. Il colpo di Stato fallisce. I bolscevichi appaiono come i salvatori della rivoluzione e ottengono la maggioranza nei soviet di Pietrogrado e di Mosca.",
      "Lenin decide che è il momento di prendere il potere con le armi. Tra il 24 e il 25 ottobre 1917 (6 e 7 novembre per il nostro calendario) i bolscevichi occupano ponti, stazioni e poste di Pietrogrado. Poi prendono il Palazzo d’Inverno, sede del governo. Kerenskij fugge. È la rivoluzione d’ottobre: per il calendario russo, infatti, è ancora ottobre.",
    ],
    title: "Lenin e la rivoluzione d’ottobre",
    unit,
  }),
  topic({
    after: ["s04.ottobre"],
    id: "s04.lenin",
    items: [
      recall(
        "s04.lenin.terra",
        "Quale decreto del governo di Lenin abolisce la grande proprietà terriera e affida le terre ai soviet dei contadini?",
        "Decreto sulla terra",
        ["il decreto sulla terra"]
      ),
      recall(
        "s04.lenin.brest",
        "Come si chiama la pace che la Russia firma con la Germania nel marzo 1918?",
        "Pace di Brest-Litovsk",
        [
          "Brest-Litovsk",
          "la pace di Brest-Litovsk",
          "trattato di Brest-Litovsk",
          "il trattato di Brest-Litovsk",
          "Brest Litovsk",
          "pace di Brest Litovsk",
          "trattato di Brest Litovsk",
        ]
      ),
      recall(
        "s04.lenin.brest-anno",
        "In che anno viene firmata la pace di Brest-Litovsk?",
        "1918"
      ),
      recall(
        "s04.lenin.capitale",
        "In quale città i bolscevichi spostano la capitale della Russia nel 1918?",
        "Mosca",
        ["a Mosca"]
      ),
      explain(
        "s04.lenin.provvedimenti",
        "Quali sono i primi provvedimenti di Lenin al potere?",
        "Appena preso il potere, il governo di Lenin approva due decreti. Il decreto sulla pace chiede la fine immediata della guerra. Il decreto sulla terra toglie la terra ai grandi proprietari e la affida ai soviet dei contadini. Banche e industrie vengono nazionalizzate e la giornata di lavoro è fissata a otto ore. Nel marzo 1918 la Russia esce dalla guerra con la pace di Brest-Litovsk, pagata con la perdita di vasti territori.",
        [
          ["pace", "Nomina il decreto sulla pace o l’uscita dalla guerra"],
          ["terra", "Nomina il decreto sulla terra e ne spiega il contenuto"],
        ],
        [
          [
            "nazionalizzazioni",
            "Ricorda la nazionalizzazione di banche o industrie",
          ],
          ["brest", "Nomina la pace di Brest-Litovsk"],
          ["otto", "Ricorda la giornata di otto ore"],
        ]
      ),
    ],
    lesson: [
      "Dopo l’insurrezione nasce un nuovo governo, il Consiglio dei commissari del popolo. Lo guida Lenin. Ne fanno parte anche Lev Trotskij, agli Esteri, e Iosif Stalin, incaricato dei rapporti con le nazionalità.",
      "I primi atti sono due decreti. Il decreto sulla pace chiede a tutti i paesi in guerra di trattare subito. Il decreto sulla terra abolisce la grande proprietà terriera senza indennizzo: le terre passano ai soviet dei contadini. Poi il governo nazionalizza le banche e le industrie, cioè le fa passare allo Stato, e fissa la giornata di lavoro a otto ore.",
      "Resta la guerra, perché il decreto sulla pace non basta a fermarla. Nel marzo 1918 la Russia firma con la Germania e i suoi alleati la pace di Brest-Litovsk. È una pace separata: la Russia esce così dalla Prima guerra mondiale.",
      "Le condizioni sono durissime: la Russia perde la Polonia, i paesi baltici, la Finlandia e l’Ucraina. Lenin accetta per salvare la rivoluzione. Nello stesso mese la capitale viene spostata a Mosca.",
    ],
    title: "Lenin al potere: i primi decreti e la pace di Brest-Litovsk",
    unit,
  }),
  topic({
    after: ["s04.lenin"],
    id: "s04.dittatura",
    items: [
      recall(
        "s04.lenin.ceka",
        "Come si chiama la polizia politica creata dai bolscevichi alla fine del 1917?",
        "Čeka",
        ["la Čeka", "Ceka", "la Ceka", "Cheka", "la Cheka"]
      ),
      recall(
        "s04.lenin.costituente",
        "Quale assemblea, eletta a suffragio universale nel novembre 1917, viene sciolta con la forza dai bolscevichi?",
        "Assemblea costituente",
        ["l’Assemblea costituente", "la Costituente", "Costituente"]
      ),
      recall(
        "s04.lenin.proletariato",
        "Con quale espressione Lenin indica il potere degli operai esercitato attraverso i soviet?",
        "Dittatura del proletariato",
        ["la dittatura del proletariato"]
      ),
      explain(
        "s04.lenin.dittatura",
        "Perché si dice che il governo bolscevico diventa presto una dittatura?",
        "I bolscevichi non accettano di dividere il potere. Chiudono i giornali di opposizione e creano una polizia politica, la Čeka, con tribunali rivoluzionari contro i «nemici della rivoluzione». Alle elezioni per l’Assemblea costituente ottengono solo circa un quarto dei voti. Quando l’Assemblea si riunisce, nel gennaio 1918, la sciolgono con la forza. Lenin parla di dittatura del proletariato, ma in pratica governa un solo partito.",
        [
          [
            "costituente",
            "Dice che i bolscevichi sciolgono l’Assemblea costituente dopo aver perso le elezioni",
          ],
          ["repressione", "Nomina la Čeka o la repressione degli oppositori"],
        ],
        [
          ["stampa", "Ricorda la chiusura dei giornali di opposizione"],
          ["proletariato", "Usa l’espressione «dittatura del proletariato»"],
          ["partito", "Dice che il potere resta a un solo partito"],
        ]
      ),
    ],
    lesson: [
      "Dopo la rivoluzione d’ottobre il governo di Lenin limita subito le libertà. I bolscevichi chiudono i giornali di opposizione. Alla fine del 1917 creano la Čeka, una polizia politica, e i tribunali rivoluzionari per colpire i «nemici della rivoluzione».",
      "Nel novembre 1917 si vota a suffragio universale per l’Assemblea costituente, che deve scrivere la nuova Costituzione. I bolscevichi ottengono solo circa un quarto dei voti. Vincono i socialrivoluzionari, forti nelle campagne. Nel gennaio 1918 l’Assemblea si riunisce e i bolscevichi la sciolgono con la forza.",
      "Lenin parla di «dittatura del proletariato»: il potere agli operai attraverso i soviet. In pratica comanda un solo partito, che nel 1918 prende il nome di Partito comunista.",
    ],
    title: "La dittatura bolscevica: la Čeka e l’Assemblea costituente",
    unit,
  }),
  topic({
    after: ["s04.lenin", "s04.dittatura"],
    id: "s04.guerra-civile",
    items: [
      recall(
        "s04.guerra-civile.bianchi",
        "Come vengono chiamati gli eserciti controrivoluzionari che combattono contro i bolscevichi?",
        "Bianchi",
        [
          "i bianchi",
          "armate bianche",
          "le armate bianche",
          "Armata bianca",
          "l’Armata bianca",
          "russi bianchi",
          "i russi bianchi",
        ]
      ),
      recall(
        "s04.guerra-civile.armata",
        "Come si chiama l’esercito creato dai bolscevichi per combattere la guerra civile?",
        "Armata rossa",
        ["l’Armata rossa"]
      ),
      recall(
        "s04.guerra-civile.trotskij",
        "Quale dirigente bolscevico organizza e guida l’Armata rossa?",
        "Lev Trotskij",
        [
          "Trotskij",
          "Trotsky",
          "Trockij",
          "Lev Trotsky",
          "Leone Trotsky",
          "Leone Trotskij",
          "Leon Trotsky",
          "Lev Trockij",
          "Trotski",
          "Trotzkij",
        ]
      ),
      recall(
        "s04.guerra-civile.zar",
        "In che anno vengono fucilati lo zar Nicola II e la sua famiglia?",
        "1918"
      ),
      recall(
        "s04.guerra-civile.terrore",
        "Con quale espressione si indicano le fucilazioni di massa compiute dai bolscevichi durante la guerra civile?",
        "Terrore rosso",
        ["il terrore rosso"]
      ),
      recall(
        "s04.guerra-civile.terrore-bianco",
        "Con quale espressione si indicano i massacri compiuti dagli eserciti controrivoluzionari durante la guerra civile russa?",
        "Terrore bianco",
        ["il terrore bianco"]
      ),
      explain(
        "s04.guerra-civile.terrori",
        "Che cosa sono il terrore bianco e il terrore rosso?",
        "Sono le violenze di massa compiute dalle due parti nella guerra civile russa. Il terrore bianco è quello degli eserciti controrivoluzionari: nei territori che controllano massacrano chi è sospettato di stare con i bolscevichi e colpiscono gli ebrei con i pogrom. Il terrore rosso è la risposta dei bolscevichi: la Čeka fucila gli avversari politici e chi è considerato nemico del popolo per la sua classe, come nobili, preti e ricchi borghesi. Anche lo zar e la sua famiglia vengono uccisi, nel luglio 1918.",
        [
          [
            "bianco",
            "Dice che il terrore bianco è la violenza dei controrivoluzionari contro chi sostiene i bolscevichi",
          ],
          [
            "rosso",
            "Dice che il terrore rosso è la violenza dei bolscevichi contro avversari e «nemici di classe»",
          ],
        ],
        [
          ["guerra", "Colloca i due terrori nella guerra civile"],
          ["pogrom", "Ricorda i pogrom contro gli ebrei"],
          ["zar", "Ricorda l’uccisione dello zar e della sua famiglia"],
        ]
      ),
      explain(
        "s04.guerra-civile.vittoria",
        "Chi combatte la guerra civile russa e perché vincono i bolscevichi?",
        "Da una parte ci sono i rossi, cioè i bolscevichi con l’Armata rossa. Dall’altra i bianchi: generali fedeli allo zar e altri oppositori, aiutati con truppe e denaro dalle potenze dell’Intesa. I rossi vincono entro la fine del 1920. L’Armata rossa, organizzata da Trotskij, è unita e disciplinata, mentre i comandanti bianchi sono divisi tra loro. Inoltre i bianchi vogliono restituire le terre ai vecchi proprietari e perdono così l’appoggio dei contadini.",
        [
          [
            "parti",
            "Indica le due parti: rossi (bolscevichi) e bianchi (controrivoluzionari)",
          ],
          [
            "motivo",
            "Dà almeno un motivo della vittoria: unità dell’Armata rossa, divisioni dei bianchi o appoggio dei contadini",
          ],
        ],
        [
          ["intesa", "Ricorda l’aiuto delle potenze dell’Intesa ai bianchi"],
          ["trotskij", "Nomina Trotskij come organizzatore dell’Armata rossa"],
          [
            "terra",
            "Dice che i bianchi si inimicano i contadini sulla questione della terra",
          ],
        ]
      ),
    ],
    lesson: [
      "La pace di Brest-Litovsk non porta la pace in Russia. Dal 1918 al 1920 il paese è sconvolto da una guerra civile. Da una parte ci sono i «rossi», cioè i bolscevichi. Dall’altra i «bianchi»: generali fedeli allo zar e tutti quelli che vogliono abbattere il nuovo governo.",
      "I bianchi sono aiutati dalle potenze dell’Intesa. Gran Bretagna, Francia, Stati Uniti e Giappone mandano truppe e denaro. Accusano i bolscevichi di aver tradito gli alleati con la pace separata. Soprattutto temono che la rivoluzione si diffonda in Europa.",
      "Per difendersi i bolscevichi creano l’Armata rossa. La organizza Lev Trotskij, che introduce il servizio militare obbligatorio e una dura disciplina. In pochi anni conta milioni di soldati.",
      "La guerra è feroce da entrambe le parti. Nei territori che controllano, i bianchi massacrano chi è sospettato di aiutare i bolscevichi. Scatenano anche pogrom, cioè violenze di massa, contro gli ebrei. È il terrore bianco. I bolscevichi rispondono con il terrore rosso. La Čeka fucila avversari politici, nobili, preti e ricchi borghesi, considerati nemici del popolo. Nel luglio 1918 vengono fucilati anche lo zar Nicola II e la sua famiglia.",
      "Entro la fine del 1920 i rossi hanno vinto. L’Armata rossa è unita e motivata. I bianchi invece sono divisi e non hanno un programma comune. Dove arrivano restituiscono le terre ai vecchi proprietari, e così perdono l’appoggio dei contadini. Inoltre i bolscevichi si presentano come difensori della Russia contro gli stranieri.",
    ],
    title: "La guerra civile: terrore bianco e terrore rosso",
    unit,
  }),
  topic({
    after: ["s04.guerra-civile"],
    id: "s04.nep",
    items: [
      recall(
        "s04.nep.comunismo",
        "Come si chiama la politica economica imposta dai bolscevichi durante la guerra civile?",
        "Comunismo di guerra",
        ["il comunismo di guerra"]
      ),
      recall(
        "s04.nep.kronstadt",
        "In quale base navale i marinai si ribellano al governo bolscevico all’inizio del 1921?",
        "Kronštadt",
        ["Kronstadt", "a Kronštadt", "a Kronstadt"]
      ),
      recall(
        "s04.nep.sigla",
        "Con quale sigla è nota la Nuova politica economica voluta da Lenin?",
        "NEP",
        ["la NEP"]
      ),
      recall("s04.nep.anno", "In che anno Lenin introduce la NEP?", "1921"),
      recall(
        "s04.nep.kulaki",
        "Come sono chiamati in Russia i contadini benestanti?",
        "Kulaki",
        ["i kulaki", "kulak", "i kulak", "kulaks", "culachi"]
      ),
      explain(
        "s04.nep.guerra",
        "Che cos’è il comunismo di guerra e perché fallisce?",
        "È la politica economica dei bolscevichi durante la guerra civile, dal 1918 all’inizio del 1921. Serve a rifornire l’Armata rossa e le città. Lo Stato requisisce ai contadini il grano prodotto in più, controlla tutte le industrie, vieta il commercio privato e impone il lavoro obbligatorio. I contadini, però, non hanno più interesse a produrre. Il risultato è il crollo della produzione, il mercato nero, la carestia e una serie di rivolte, fino a quella dei marinai di Kronštadt nel 1921.",
        [
          [
            "requisizioni",
            "Dice che lo Stato requisisce i raccolti dei contadini",
          ],
          [
            "fallimento",
            "Spiega il fallimento: crollo della produzione, carestia o rivolte",
          ],
        ],
        [
          ["periodo", "Lo collega alla guerra civile"],
          [
            "commercio",
            "Ricorda il divieto del commercio privato o il controllo statale delle industrie",
          ],
          ["kronstadt", "Nomina la rivolta di Kronštadt"],
        ]
      ),
      explain(
        "s04.nep.cosa",
        "Che cos’è la NEP e in che cosa cambia rispetto al comunismo di guerra?",
        "La NEP è la Nuova politica economica, decisa da Lenin nel marzo 1921. Finiscono le requisizioni: i contadini consegnano allo Stato solo una quota del raccolto e possono vendere il resto. Tornano il commercio privato e le piccole imprese private. Lo Stato tiene per sé le grandi industrie e le banche. È quindi un ritorno parziale al mercato. L’economia riprende, ma molti comunisti vedono nella NEP un tradimento degli ideali della rivoluzione.",
        [
          [
            "mercato",
            "Dice che la NEP riammette in parte il mercato: commercio privato o vendita dei prodotti agricoli",
          ],
          ["requisizioni", "Dice che finiscono le requisizioni dei raccolti"],
        ],
        [
          ["stato", "Ricorda che le grandi industrie restano allo Stato"],
          ["ripresa", "Dice che l’economia torna a crescere"],
          [
            "critiche",
            "Ricorda le critiche di chi la considera un passo indietro",
          ],
        ]
      ),
    ],
    lesson: [
      "Durante la guerra civile bisogna nutrire l’Armata rossa e le città. Per questo dal 1918 i bolscevichi impongono il «comunismo di guerra». Tutta l’economia passa sotto il controllo dello Stato.",
      "Le industrie sono nazionalizzate e il commercio privato è vietato. Squadre armate requisiscono ai contadini il grano che supera il loro bisogno. Dal 1920 anche il lavoro diventa obbligatorio, con una disciplina militare.",
      "Il sistema non regge. I contadini non hanno interesse a produrre più del necessario, perché il resto viene sequestrato. La produzione crolla, nasce il mercato nero e scoppia una carestia che uccide milioni di persone. Nelle campagne ci sono rivolte. All’inizio del 1921 si ribellano i marinai della base di Kronštadt, che erano stati un simbolo della rivoluzione. La rivolta è repressa nel sangue.",
      "Lenin capisce che bisogna cambiare strada. Nel marzo 1921 fa approvare la NEP, la Nuova politica economica. Le requisizioni finiscono: i contadini consegnano allo Stato una quota fissa del raccolto e vendono liberamente il resto. Tornano il commercio privato e le piccole imprese private. Lo Stato tiene le grandi industrie e le banche.",
      "La NEP funziona: negli anni Venti la produzione torna ai livelli di prima della guerra. Ma ha molti nemici. Ne traggono vantaggio i commercianti e i kulaki, i contadini benestanti. Per questo molti comunisti la considerano un ritorno al capitalismo. La NEP dura fino al 1928.",
    ],
    title: "Dal comunismo di guerra alla NEP",
    unit,
  }),
  topic({
    after: ["s04.nep"],
    id: "s04.urss",
    items: [
      recall(
        "s04.urss.anno",
        "In che anno nasce l’Unione Sovietica (URSS)?",
        "1922"
      ),
      recall("s04.urss.lenin", "In che anno muore Lenin?", "1924"),
      recall(
        "s04.urss.carica",
        "Quale carica nel Partito comunista ricopre Stalin dal 1922?",
        "Segretario generale",
        [
          "segretario generale del partito",
          "il segretario generale",
          "segretario del partito",
          "segretario",
        ]
      ),
      recall(
        "s04.urss.permanente",
        "Come si chiama la teoria di Trotskij secondo cui la rivoluzione deve estendersi a tutto il mondo?",
        "Rivoluzione permanente",
        ["la rivoluzione permanente", "teoria della rivoluzione permanente"]
      ),
      recall(
        "s04.urss.solo-paese",
        "Con quale formula Stalin indica l’idea di consolidare il socialismo prima di tutto in URSS?",
        "Socialismo in un solo paese",
        [
          "il socialismo in un solo paese",
          "socialismo in un paese solo",
          "il socialismo in un paese solo",
        ]
      ),
      recall(
        "s04.urss.messico",
        "In quale paese viene assassinato Trotskij nel 1940?",
        "Messico",
        ["in Messico", "il Messico"]
      ),
      explain(
        "s04.urss.ascesa",
        "Come riesce Stalin a prendere il potere dopo la morte di Lenin?",
        "Lenin muore nel 1924 e si apre la lotta per la successione. I due rivali principali sono Trotskij, capo dell’Armata rossa, e Stalin, segretario generale del partito dal 1922. Da quella carica Stalin controlla le nomine e si circonda di uomini fedeli. Prima si allea con Kamenev e Zinov’ev contro Trotskij, che nel 1927 è espulso dal partito e nel 1929 dal paese. Poi elimina anche Bucharin, il difensore della NEP. Alla fine degli anni Venti è il capo assoluto dell’URSS.",
        [
          [
            "partito",
            "Dice che Stalin usa la carica di segretario generale per controllare il partito",
          ],
          ["trotskij", "Dice che Stalin sconfigge ed espelle Trotskij"],
        ],
        [
          ["lenin", "Parte dalla morte di Lenin nel 1924"],
          [
            "alleanze",
            "Ricorda che Stalin si allea con alcuni dirigenti per poi liberarsene",
          ],
          [
            "bucharin",
            "Nomina l’eliminazione di Bucharin o dell’opposizione di destra",
          ],
        ]
      ),
      explain(
        "s04.urss.teorie",
        "Su che cosa si scontrano Trotskij e Stalin?",
        "Lo scontro riguarda il futuro della rivoluzione. Trotskij sostiene la rivoluzione permanente: il socialismo può sopravvivere in Russia solo se la rivoluzione si estende agli altri paesi. Stalin risponde con il socialismo in un solo paese: l’URSS è isolata e deve prima di tutto rafforzare il socialismo al proprio interno. I due sono divisi anche sull’economia: Trotskij chiede di industrializzare in fretta, mentre Stalin all’inizio difende la NEP. Prevale la linea di Stalin.",
        [
          [
            "permanente",
            "Spiega la rivoluzione permanente di Trotskij: estendere la rivoluzione al mondo",
          ],
          [
            "solo",
            "Spiega il socialismo in un solo paese di Stalin: consolidare prima l’URSS",
          ],
        ],
        [
          [
            "nep",
            "Ricorda il disaccordo sull’economia: industrializzazione rapida o NEP",
          ],
          ["esito", "Dice che prevale Stalin"],
        ]
      ),
    ],
    lesson: [
      "Alla fine della guerra civile i bolscevichi controllano la Russia e altre repubbliche nate dal vecchio impero. Il 30 dicembre 1922 queste si uniscono nell’URSS, l’Unione delle Repubbliche Socialiste Sovietiche. All’inizio ne fanno parte Russia, Ucraina, Bielorussia e Transcaucasia.",
      "Sulla carta l’URSS è uno Stato federale, con repubbliche autonome. In realtà il potere è tutto nel Partito comunista, l’unico ammesso, che decide da Mosca. Al vertice del partito c’è il Politburo, l’ufficio politico, un gruppo ristretto di dirigenti.",
      "Lenin muore nel gennaio 1924. In suo onore Pietrogrado prende il nome di Leningrado. Si apre la lotta per la successione. I due rivali sono Lev Trotskij, il capo dell’Armata rossa, e Stalin, che dal 1922 è segretario generale del partito. Nel suo testamento politico Lenin aveva consigliato di togliere quella carica a Stalin: lo giudicava troppo rude e temeva il potere che aveva accumulato. Non viene ascoltato.",
      "I due hanno idee opposte. Trotskij sostiene la «rivoluzione permanente»: il socialismo sopravvive solo se la rivoluzione si estende a tutto il mondo. Stalin sostiene il «socialismo in un solo paese»: l’URSS è isolata e deve prima rafforzarsi al proprio interno. Sono divisi anche sull’economia. Trotskij chiede di industrializzare in fretta, mentre Stalin all’inizio difende la NEP.",
      "Stalin vince perché controlla il partito: come segretario decide le nomine e mette ovunque uomini fedeli. Prima si allea con Kamenev e Zinov’ev, due vecchi dirigenti bolscevichi, contro Trotskij. Nel 1927 Trotskij è espulso dal partito e nel 1929 dall’URSS. Sarà ucciso in Messico nel 1940 da un sicario di Stalin.",
      "Poi Stalin si libera anche degli alleati di ieri e di Bucharin, il dirigente che difendeva la NEP. Alla fine degli anni Venti è il padrone assoluto del paese.",
    ],
    title: "Nasce l’URSS e Stalin prende il potere",
    unit,
  }),
  topic({
    after: ["s04.urss"],
    id: "s04.piani",
    items: [
      recall(
        "s04.piani.anno",
        "In che anno Stalin mette fine alla NEP e avvia il primo piano quinquennale?",
        "1928"
      ),
      recall(
        "s04.piani.durata",
        "Quanti anni dura ciascuno dei piani economici voluti da Stalin?",
        "5",
        ["cinque", "cinque anni", "5 anni"]
      ),
      recall(
        "s04.piani.stachanov",
        "Quale minatore diventa negli anni Trenta il modello del lavoratore sovietico instancabile?",
        "Stachanov",
        [
          "Aleksej Stachanov",
          "Stakhanov",
          "Stacanov",
          "Stakanov",
          "Aleksej Stakhanov",
        ]
      ),
      explain(
        "s04.piani.cosa",
        "Che cosa sono i piani quinquennali e quali risultati ottengono?",
        "Sono programmi di cinque anni con cui lo Stato decide che cosa produrre e dove investire. Stalin li avvia nel 1928, quando chiude la NEP e abolisce ogni iniziativa privata. L’obiettivo è fare in fretta dell’URSS una grande potenza industriale. Si punta tutto sull’industria pesante: acciaio, macchine, centrali elettriche, ferrovie. In dieci anni la produzione industriale cresce moltissimo. Il prezzo è alto: gli operai lavorano con disciplina militare, senza diritto di sciopero, e mancano cibo, vestiti e case.",
        [
          [
            "pianificazione",
            "Dice che lo Stato pianifica l’economia per periodi di cinque anni",
          ],
          [
            "industria",
            "Dice che l’obiettivo è una rapida industrializzazione, soprattutto pesante",
          ],
        ],
        [
          ["nep", "Ricorda la fine della NEP e dell’iniziativa privata"],
          ["risultati", "Dice che la produzione industriale cresce fortemente"],
          [
            "costi",
            "Ricorda i costi: disciplina dura o scarsità di beni di consumo",
          ],
        ]
      ),
    ],
    lesson: [
      "Stalin è convinto che l’URSS, circondata da paesi nemici, debba diventare in fretta una grande potenza industriale. Nel 1928 chiude la NEP. Ogni attività privata è abolita: fabbriche, negozi e botteghe appartengono allo Stato.",
      "L’economia è guidata dai piani quinquennali, cioè programmi di cinque anni. Li prepara un ufficio dello Stato, il Gosplan. Il piano stabilisce che cosa produrre, quanto e dove. Il primo va dal 1928 al 1932, il secondo dal 1933 al 1937. Si punta sull’industria pesante: acciaio, macchine, centrali elettriche, dighe, ferrovie.",
      "I risultati sono enormi. In dieci anni l’URSS diventa una potenza industriale, mentre l’Occidente è colpito dalla crisi del 1929. Milioni di contadini si trasferiscono nelle città.",
      "Ma il costo umano è alto. Gli operai sono sottoposti a una disciplina militare e non possono scioperare. Mancano cibo, vestiti e alloggi. La propaganda esalta il minatore Stachanov, capace di produrre molto più degli altri: da lui viene la parola «stacanovista».",
    ],
    title: "I piani quinquennali e l’industrializzazione",
    unit,
  }),
  topic({
    after: ["s04.piani"],
    id: "s04.collettivizzazione",
    items: [
      recall(
        "s04.piani.kolchoz",
        "Come si chiamano le aziende agricole collettive in cui i contadini lavorano insieme la terra ricevuta dallo Stato?",
        "Kolchoz",
        ["i kolchoz", "kolkhoz", "i kolkhoz", "colcos", "kolchos"]
      ),
      recall(
        "s04.piani.sovchoz",
        "Come si chiamano le aziende agricole statali in cui i contadini sono stipendiati come operai?",
        "Sovchoz",
        ["i sovchoz", "sovkhoz", "i sovkhoz", "sovcos", "sovchos"]
      ),
      recall(
        "s04.piani.holodomor",
        "Con quale nome gli ucraini ricordano la grande carestia del 1932-1933?",
        "Holodomor",
        ["l’Holodomor", "Golodomor"]
      ),
      explain(
        "s04.piani.campagne",
        "Che cos’è la collettivizzazione delle campagne e quali conseguenze ha?",
        "Per finanziare l’industria e nutrire le città, Stalin toglie la terra ai contadini e li obbliga a entrare in aziende collettive, i kolchoz, o statali, i sovchoz. I kulaki, i contadini benestanti, resistono: Stalin decide di eliminarli come classe. Milioni di persone sono deportate in Siberia e in Asia centrale, e moltissime muoiono. La produzione agricola crolla. Nel 1932-1933 una terribile carestia fa milioni di morti, soprattutto in Ucraina, dove è ricordata come Holodomor.",
        [
          [
            "collettive",
            "Dice che i contadini sono costretti a entrare in aziende collettive (kolchoz o sovchoz)",
          ],
          ["kulaki", "Dice che i kulaki vengono eliminati: uccisi o deportati"],
        ],
        [
          [
            "scopo",
            "Spiega lo scopo: finanziare l’industria o rifornire le città",
          ],
          ["carestia", "Nomina la carestia del 1932-1933"],
          ["ucraina", "Nomina l’Ucraina o l’Holodomor"],
        ]
      ),
    ],
    lesson: [
      "Dal 1928 Stalin vuole fare in fretta dell’URSS una grande potenza industriale. Il denaro e il cibo per l’industria devono venire dalle campagne: il grano serve a nutrire le città e a pagare le macchine comprate all’estero. Per questo, tra il 1929 e il 1930, Stalin impone la collettivizzazione forzata.",
      "I contadini perdono la terra e devono entrare nei kolchoz. Sono aziende collettive: i contadini lavorano insieme la terra e consegnano il raccolto allo Stato a prezzi bassissimi. Più rari sono i sovchoz, aziende statali dove i contadini sono stipendiati come operai.",
      "I kulaki, i contadini benestanti, si oppongono: bruciano i raccolti e uccidono il bestiame. Stalin ordina di eliminarli «come classe». Milioni di persone sono deportate in Siberia e in Asia centrale, e moltissime muoiono o sono fucilate.",
      "La produzione agricola crolla. Tra il 1932 e il 1933 una grande carestia fa milioni di morti, soprattutto in Ucraina. Gli ucraini la ricordano come Holodomor, «morte per fame».",
    ],
    title: "La collettivizzazione delle campagne e l’Holodomor",
    unit,
  }),
  topic({
    after: ["s04.urss"],
    id: "s04.purghe",
    items: [
      recall(
        "s04.purghe.kirov",
        "L’assassinio di quale dirigente comunista, nel 1934, dà a Stalin il pretesto per le grandi purghe?",
        "Kirov",
        ["Sergej Kirov", "Sergej Mironovič Kirov"]
      ),
      recall(
        "s04.purghe.citta",
        "In quale città si tengono, tra il 1936 e il 1938, i grandi processi pubblici contro i vecchi dirigenti bolscevichi?",
        "Mosca",
        ["a Mosca"]
      ),
      recall(
        "s04.purghe.terrore",
        "Come viene chiamato il periodo 1936-1938, culmine della repressione staliniana?",
        "Grande terrore",
        [
          "il Grande terrore",
          "Grande purga",
          "la Grande purga",
          "grandi purghe",
          "le grandi purghe",
        ]
      ),
      recall(
        "s04.purghe.gulag",
        "Come si chiamano i campi di lavoro forzato sovietici?",
        "Gulag",
        ["i gulag", "il gulag"]
      ),
      recall(
        "s04.purghe.nkvd",
        "Con quale sigla è nota la polizia politica sovietica negli anni del Grande terrore?",
        "NKVD",
        ["l’NKVD", "la NKVD"]
      ),
      recall(
        "s04.purghe.solzenicyn",
        "Quale scrittore ha raccontato i campi sovietici nel libro «Arcipelago Gulag»?",
        "Solženicyn",
        [
          "Aleksandr Solženicyn",
          "Solzenicyn",
          "Solgenitsin",
          "Solzhenitsyn",
          "Solženitsyn",
          "Aleksandr Solzhenitsyn",
        ]
      ),
      explain(
        "s04.purghe.cosa",
        "Che cosa sono le purghe staliniane?",
        "Le purghe sono l’eliminazione di chiunque Stalin consideri un avversario o un possibile rivale. All’inizio sono espulsioni dal partito. Dopo l’assassinio di Kirov, nel 1934, diventano arresti, torture, fucilazioni e deportazioni. Il culmine è il Grande terrore del 1936-1938. Nei processi di Mosca i vecchi capi bolscevichi, come Zinov’ev, Kamenev e Bucharin, confessano sotto tortura colpe inventate e sono condannati a morte. La repressione colpisce anche i capi dell’esercito, gli intellettuali e la gente comune. Chi non è fucilato finisce nei gulag.",
        [
          [
            "eliminazione",
            "Dice che le purghe eliminano avversari veri o presunti di Stalin con arresti, fucilazioni o deportazioni",
          ],
          [
            "processi",
            "Nomina i processi di Mosca o le confessioni false dei vecchi dirigenti bolscevichi",
          ],
        ],
        [
          ["kirov", "Ricorda l’assassinio di Kirov come pretesto"],
          ["periodo", "Colloca il culmine nel 1936-1938 (Grande terrore)"],
          ["gulag", "Nomina i gulag"],
          ["esercito", "Dice che vengono colpiti anche i capi dell’esercito"],
        ]
      ),
      explain(
        "s04.purghe.conseguenze",
        "Quali conseguenze hanno le purghe per l’Unione Sovietica?",
        "Con le purghe Stalin elimina quasi tutta la vecchia guardia bolscevica e la sostituisce con dirigenti fedeli a lui: diventa il capo indiscusso. Nel paese si diffonde un clima di paura e di sospetto, in cui chiunque può essere denunciato. L’URSS perde però una generazione di tecnici, scienziati, scrittori e ufficiali. L’eliminazione dei vertici dell’esercito peserà nel 1941, quando la Germania nazista invaderà il paese.",
        [
          [
            "potere",
            "Dice che Stalin elimina la vecchia guardia e resta capo assoluto",
          ],
          ["paura", "Parla del clima di paura, sospetto o delazione"],
        ],
        [
          [
            "perdite",
            "Ricorda la perdita di tecnici, intellettuali o scienziati",
          ],
          [
            "esercito",
            "Collega la decapitazione dell’esercito alle difficoltà nella Seconda guerra mondiale",
          ],
        ]
      ),
    ],
    lesson: [
      "«Purga» significa epurazione: eliminare gli avversari. Nel Partito comunista le purghe sono all’inizio espulsioni dei membri ritenuti poco affidabili. Con Stalin diventano arresti, torture, fucilazioni e deportazioni.",
      "La svolta è il 1° dicembre 1934. A Leningrado, l’ex Pietrogrado, viene ucciso Kirov, un dirigente molto popolare che poteva diventare un rivale di Stalin. Stalin usa il delitto come pretesto per una legge eccezionale contro i «nemici del popolo».",
      "Tra il 1936 e il 1938 a Mosca si tengono grandi processi pubblici. Sul banco degli imputati ci sono i vecchi capi bolscevichi, i compagni di Lenin: Zinov’ev, Kamenev, Bucharin. Sotto tortura confessano complotti mai esistiti. Sono condannati a morte. Nel 1937 viene fucilato anche il maresciallo Tuchačevskij, uno dei massimi capi dell’Armata rossa, con gran parte degli alti ufficiali.",
      "Questi anni sono chiamati il Grande terrore. La polizia politica, che ora si chiama NKVD, arresta più di un milione di persone e ne fucila circa 700 000. Sono colpiti dirigenti, militari, scienziati, scrittori e gente comune. Basta una denuncia: tutti vivono nella paura e nel sospetto.",
      "Chi sfugge alla fucilazione finisce nei gulag, campi di lavoro forzato in Siberia e in altre regioni inospitali. I prigionieri costruiscono strade, canali e ferrovie, al freddo e alla fame. Molti muoiono. Lo scrittore Solženicyn, che vi fu rinchiuso, li ha raccontati in «Arcipelago Gulag».",
      "Le conseguenze sono pesanti. Stalin elimina quasi tutta la vecchia guardia bolscevica e la sostituisce con uomini fedeli a lui: il suo potere non ha più limiti. Ma il paese perde molti dei suoi tecnici, scienziati, scrittori e ufficiali migliori. L’esercito, rimasto senza comandanti esperti, lo pagherà nel 1941, davanti all’invasione nazista.",
    ],
    title: "Le purghe e il Grande terrore",
    unit,
  }),
  topic({
    after: ["s04.piani", "s04.collettivizzazione", "s04.purghe"],
    id: "s04.totalitarismo",
    items: [
      recall(
        "s04.totalitarismo.culto",
        "Con quale espressione si indica l’esaltazione di Stalin come capo geniale e infallibile?",
        "Culto della personalità",
        ["il culto della personalità", "culto del capo", "il culto del capo"]
      ),
      recall(
        "s04.totalitarismo.partito",
        "Qual è l’unico partito ammesso in Unione Sovietica?",
        "Partito comunista",
        [
          "il Partito comunista",
          "PCUS",
          "il PCUS",
          "Partito comunista sovietico",
          "Partito comunista dell’Unione Sovietica",
        ]
      ),
      recall(
        "s04.totalitarismo.realismo",
        "Come si chiama lo stile artistico imposto dal regime staliniano, che deve celebrare il socialismo in modo semplice?",
        "Realismo socialista",
        ["il realismo socialista"]
      ),
      recall(
        "s04.totalitarismo.ateo",
        "Come si definisce uno Stato, come l’URSS, che non riconosce alcuna religione e combatte la pratica religiosa?",
        "Stato ateo",
        ["ateo", "uno Stato ateo"]
      ),
      recall("s04.totalitarismo.morte", "In che anno muore Stalin?", "1953"),
      explain(
        "s04.totalitarismo.caratteri",
        "Perché l’Unione Sovietica di Stalin è definita uno Stato totalitario?",
        "Perché lo Stato, attraverso il partito unico, controlla ogni aspetto della vita: la politica, l’economia, la scuola, la cultura. Non esiste opposizione e ogni dissenso è punito dalla polizia politica con il gulag o la morte. La propaganda, padrona di radio, giornali e scuola, costruisce il culto della personalità di Stalin, presentato come guida infallibile. Anche l’arte deve servire il regime, con il realismo socialista, e la religione è perseguitata.",
        [
          [
            "controllo",
            "Dice che il partito unico e lo Stato controllano tutta la vita politica, economica e culturale",
          ],
          [
            "terrore",
            "Nomina la repressione del dissenso: polizia politica, gulag o purghe",
          ],
        ],
        [
          ["culto", "Nomina il culto della personalità di Stalin"],
          [
            "propaganda",
            "Parla della propaganda o del controllo dell’informazione e della scuola",
          ],
          [
            "cultura",
            "Ricorda il controllo sull’arte o la campagna contro la religione",
          ],
        ]
      ),
      explain(
        "s04.totalitarismo.bilancio",
        "Ripercorri come lo Stato nato dalla rivoluzione d’ottobre si trasforma nello Stato totalitario di Stalin.",
        "La rivoluzione del 1917 promette pace, terra ai contadini e potere ai soviet. Ma già con Lenin il potere si concentra in un solo partito: l’Assemblea costituente è sciolta, nasce la Čeka e la guerra civile porta il terrore rosso. Dopo la morte di Lenin, nel 1924, Stalin usa il controllo del partito per eliminare Trotskij e gli altri rivali. Con i piani quinquennali e la collettivizzazione lo Stato si impadronisce di tutta l’economia, a costo di milioni di morti. Con le purghe e i gulag ogni opposizione è cancellata. Alla fine degli anni Trenta il potere dei soviet è diventato il potere assoluto di un uomo solo, sostenuto dal terrore e dal culto della personalità.",
        [
          [
            "lenin",
            "Dice che già con Lenin il potere passa a un partito unico che reprime gli oppositori",
          ],
          [
            "stalin",
            "Dice che Stalin porta il processo fino al potere personale assoluto, con purghe e terrore",
          ],
        ],
        [
          [
            "promesse",
            "Ricorda le promesse iniziali della rivoluzione: pace, terra o potere ai soviet",
          ],
          [
            "economia",
            "Collega piani quinquennali e collettivizzazione al controllo totale dell’economia",
          ],
          [
            "rivali",
            "Ricorda l’eliminazione di Trotskij o della vecchia guardia bolscevica",
          ],
          ["culto", "Nomina il culto della personalità o la propaganda"],
        ]
      ),
    ],
    lesson: [
      "In circa dieci anni Stalin trasforma l’URSS in uno Stato totalitario. Totalitario è un regime che vuole controllare tutta la vita delle persone: non solo la politica, ma anche il lavoro, la scuola, la cultura e le idee.",
      "Esiste un solo partito, il Partito comunista, e Stalin ne è il capo indiscusso. L’economia è interamente nelle mani dello Stato. Ogni dissenso è punito dalla polizia politica. Tutti vivono nella paura di essere denunciati. Nel 1936 una nuova Costituzione promette sulla carta molti diritti, ma nella realtà non vengono rispettati.",
      "La propaganda è ovunque. Radio, giornali, manifesti e scuola sono controllati dal regime. Stalin è presentato come l’erede di Lenin, la guida geniale che non sbaglia mai. È il culto della personalità. Perfino le fotografie vengono ritoccate per cancellare i dirigenti caduti in disgrazia.",
      "Anche la cultura deve obbedire. Le avanguardie degli anni Venti sono condannate. L’unico stile ammesso è il realismo socialista: opere semplici, che celebrano gli operai, i contadini e i successi del socialismo. La religione è combattuta: chiese chiuse o distrutte, sacerdoti arrestati. L’URSS si proclama Stato ateo.",
      "Lo Stato nato nel 1917 aveva promesso il potere ai soviet, cioè ai lavoratori. Già con Lenin il potere era passato a un solo partito. Con Stalin passa a un solo uomo, che governa con il terrore fino alla sua morte, nel 1953.",
    ],
    title: "Lo Stato totalitario di Stalin",
    unit,
  }),
];
