import { explain, recall, topic } from "./build.ts";

const unit = "La Belle époque e l’età giolittiana";

/**
 * Unit 1 of the programme: mass society, the Belle époque, the Church and the
 * social question, and Italy from the crisis of the 1890s to the fall of
 * Giolitti in 1914.
 */
export const belleEpoque = [
  topic({
    id: "st.massa",
    items: [
      recall(
        "st.massa.rivoluzione",
        "Quale rivoluzione industriale è alla base della società di massa?",
        "La seconda rivoluzione industriale",
        [
          "seconda rivoluzione industriale",
          "la seconda",
          "seconda",
          "la seconda rivoluzione",
          "seconda rivoluzione",
        ]
      ),
      recall(
        "st.massa.taylor",
        "Chi pubblicò nel 1911 «L’organizzazione scientifica del lavoro»?",
        "Frederick Taylor",
        ["Taylor", "Frederick W. Taylor", "Frederick Winslow Taylor"]
      ),
      recall(
        "st.massa.ford",
        "Quale imprenditore introdusse la catena di montaggio nelle sue fabbriche di automobili nel 1913?",
        "Henry Ford",
        ["Ford"]
      ),
      recall(
        "st.massa.magazzini",
        "Come si chiamano i grandi negozi, nati nelle città di fine Ottocento, che vendono a basso prezzo merci prodotte in serie?",
        "Grandi magazzini",
        [
          "i grandi magazzini",
          "grande magazzino",
          "il grande magazzino",
          "magazzini",
        ]
      ),
      recall(
        "st.massa.internazionale",
        "In che anno nasce la Seconda Internazionale, che riunisce i partiti socialisti europei?",
        "1889"
      ),
      explain(
        "st.massa.cosa",
        "Che cosa si intende per società di massa e quando nasce?",
        "È la società che nasce in Europa e negli Stati Uniti tra la fine dell’Ottocento e l’inizio del Novecento, con la seconda rivoluzione industriale e la crescita delle città. La maggioranza della popolazione entra per la prima volta nella vita economica, come consumatrice di beni prodotti in serie, e nella vita politica, attraverso i partiti di massa, i sindacati e l’allargamento del diritto di voto.",
        [
          [
            "periodo",
            "Colloca la nascita tra la fine dell’Ottocento e l’inizio del Novecento",
          ],
          [
            "ruolo",
            "Dice che le masse diventano protagoniste della vita economica, sociale o politica",
          ],
        ],
        [
          ["consumi", "Parla di produzione in serie o di consumi di massa"],
          [
            "politica",
            "Nomina i partiti di massa, i sindacati o l’allargamento del voto",
          ],
          ["citta", "Collega il fenomeno alla crescita delle città"],
        ]
      ),
      explain(
        "st.massa.fordismo",
        "Spiega che cosa sono il taylorismo e il fordismo.",
        "Il taylorismo è l’organizzazione scientifica del lavoro proposta da Frederick Taylor: il lavoro è diviso in operazioni semplici e ripetute, con tempi misurati. Il fordismo applica questo metodo nelle fabbriche di Henry Ford con la catena di montaggio: il prodotto scorre davanti agli operai, che eseguono sempre la stessa operazione. Si produce di più e a costi più bassi, e salari più alti permettono agli operai di comprare ciò che producono.",
        [
          [
            "divisione",
            "Dice che il lavoro è diviso in operazioni semplici, ripetute e cronometrate",
          ],
          ["catena", "Nomina la catena di montaggio"],
        ],
        [
          ["costi", "Dice che la produzione aumenta e i prezzi scendono"],
          [
            "salari",
            "Dice che salari più alti trasformano gli operai in consumatori",
          ],
        ]
      ),
    ],
    lesson: [
      "Tra la fine dell’Ottocento e l’inizio del Novecento la seconda rivoluzione industriale cambia l’Europa e gli Stati Uniti. Acciaio, elettricità, chimica e petrolio fanno crescere la produzione. Milioni di persone lasciano le campagne e vanno a vivere nelle città.",
      "Nelle città vivono fianco a fianco gli operai delle fabbriche e un ceto medio sempre più numeroso: impiegati, commercianti, insegnanti. Per la prima volta la maggioranza della popolazione conta nella vita economica e politica. Per questo si parla di società di massa.",
      "Cambia il modo di produrre. Nel 1911 l’ingegnere americano Frederick Taylor pubblica «L’organizzazione scientifica del lavoro». Propone di dividere ogni lavoro in operazioni semplici e ripetute, con tempi misurati. Questo metodo è il taylorismo.",
      "Nel 1913 l’imprenditore americano Henry Ford applica il metodo nelle sue fabbriche di automobili con la catena di montaggio. Il prodotto scorre su un nastro e ogni operaio ripete sempre la stessa operazione: è il fordismo. Così si produce in serie, di più e a costi più bassi. Le automobili costano meno. Ford paga salari più alti, quindi anche gli operai possono comprarle.",
      "Cambia il modo di consumare e di vivere. Nelle città nascono i grandi magazzini: grandi negozi che vendono a basso prezzo merci prodotte in serie. Si diffondono la pubblicità e i giornali a grande tiratura. La giornata di lavoro si accorcia e cresce il tempo libero: sport, cinema, caffè, le prime vacanze.",
      "Cambia anche la politica. Il diritto di voto si allarga. Nascono i partiti di massa, con iscritti, sedi e giornali, e i sindacati, che difendono i lavoratori. Nel 1889 i partiti socialisti europei si collegano nella Seconda Internazionale. Le donne chiedono il voto: in Gran Bretagna lottano le suffragette.",
    ],
    title: "La società di massa",
    unit,
  }),
  topic({
    after: ["st.massa"],
    id: "st.belle-epoque",
    items: [
      recall(
        "st.belle-epoque.fine",
        "Quale evento del 1914 chiude la Belle époque?",
        "Lo scoppio della Prima guerra mondiale",
        [
          "la Prima guerra mondiale",
          "Prima guerra mondiale",
          "la Grande Guerra",
          "Grande Guerra",
          "scoppio della Prima guerra mondiale",
          "l’inizio della Prima guerra mondiale",
          "inizio della Prima guerra mondiale",
          "lo scoppio della Grande Guerra",
          "scoppio della Grande Guerra",
          "l’inizio della Grande Guerra",
          "inizio della Grande Guerra",
          "la guerra mondiale",
          "guerra mondiale",
          "lo scoppio della guerra",
          "scoppio della guerra",
          "la guerra",
          "la prima guerra",
          "prima guerra",
        ]
      ),
      recall(
        "st.belle-epoque.depressione",
        "Come si chiama la lunga crisi economica del 1873-1896 che precede la Belle époque?",
        "Grande Depressione",
        [
          "la Grande Depressione",
          "Grande Depressione di fine Ottocento",
          "lunga depressione",
          "la lunga depressione",
        ]
      ),
      recall(
        "st.belle-epoque.antisemitismo",
        "Come si chiama l’odio contro gli ebrei, che si diffonde in Europa negli anni della Belle époque?",
        "Antisemitismo",
        ["l’antisemitismo"]
      ),
      recall(
        "st.belle-epoque.esposizione",
        "In quale città si tenne l’Esposizione universale del 1900, simbolo della fiducia nel progresso?",
        "Parigi",
        ["a Parigi"]
      ),
      recall(
        "st.belle-epoque.dreyfus",
        "Come si chiamava l’ufficiale francese di origine ebraica condannato ingiustamente per spionaggio nel 1894?",
        "Alfred Dreyfus",
        [
          "Dreyfus",
          "capitano Dreyfus",
          "il capitano Dreyfus",
          "capitano Alfred Dreyfus",
          "il capitano Alfred Dreyfus",
        ]
      ),
      explain(
        "st.belle-epoque.luci-ombre",
        "Perché si dice che la Belle époque ha luci e ombre?",
        "Le luci sono la crescita economica, le scoperte della scienza e della tecnica, il miglioramento delle condizioni di vita e la fiducia nel progresso. Le ombre sono le disuguaglianze sociali, il nazionalismo aggressivo, l’imperialismo, il razzismo e l’antisemitismo, la rivalità tra le potenze e la corsa agli armamenti, che portano alla Prima guerra mondiale.",
        [
          [
            "luci",
            "Indica almeno una luce: crescita economica, progresso tecnico o migliori condizioni di vita",
          ],
          [
            "ombre",
            "Indica almeno un’ombra: nazionalismo, imperialismo, razzismo, antisemitismo o corsa agli armamenti",
          ],
        ],
        [
          ["guerra", "Collega le ombre allo scoppio della guerra nel 1914"],
          [
            "disuguaglianze",
            "Ricorda che il benessere non riguarda tutti allo stesso modo",
          ],
        ]
      ),
    ],
    lesson: [
      "Belle époque significa «epoca bella». Il nome indica gli anni che vanno dalla fine dell’Ottocento al 1914. Viene dato dopo la Prima guerra mondiale, quando quel periodo di pace appare come un tempo felice ormai perduto.",
      "Nel 1896 finisce la Grande Depressione, la lunga crisi economica iniziata nel 1873. L’economia torna a crescere. Tra le grandi potenze europee non ci sono guerre dal 1871.",
      "La scienza e la tecnica cambiano la vita di tutti i giorni: luce elettrica, telefono, automobile, cinema, radio, i primi aerei. La medicina sconfigge molte malattie e si vive più a lungo. L’Esposizione universale di Parigi del 1900 celebra questa fiducia nel progresso.",
      "Ma il benessere riguarda soprattutto la borghesia delle città. Operai e contadini vivono ancora in condizioni dure, e milioni di europei emigrano verso le Americhe.",
      "Sotto la superficie crescono i pericoli. Il nazionalismo diventa aggressivo. Le potenze si contendono le colonie: è l’imperialismo. Sono rivali tra loro e si riarmano.",
      "Si diffondono il razzismo e l’antisemitismo, cioè l’odio contro gli ebrei. In Francia nel 1894 il capitano Alfred Dreyfus, ufficiale di origine ebraica, è condannato ingiustamente per spionaggio. Il caso Dreyfus divide il paese per anni. Tutte queste tensioni portano nel 1914 allo scoppio della Prima guerra mondiale, che chiude la Belle époque.",
    ],
    title: "La Belle époque",
    unit,
  }),
  topic({
    after: ["st.massa"],
    id: "st.rerum",
    items: [
      recall(
        "st.rerum.papa",
        "Quale papa scrisse l’enciclica Rerum novarum?",
        "Leone XIII",
        [
          "papa Leone XIII",
          "Leone tredicesimo",
          "papa Leone tredicesimo",
          "Leone 13",
        ]
      ),
      recall(
        "st.rerum.dottrina",
        "Quale insegnamento della Chiesa sui problemi del lavoro e della società nasce con la Rerum novarum?",
        "Dottrina sociale della Chiesa",
        [
          "la dottrina sociale della Chiesa",
          "dottrina sociale",
          "la dottrina sociale",
          "dottrina sociale cattolica",
          "la dottrina sociale cattolica",
          "dottrina sociale della Chiesa cattolica",
          "la dottrina sociale della Chiesa cattolica",
        ]
      ),
      recall(
        "st.rerum.leghe",
        "Con quale colore sono chiamate le leghe contadine cattoliche, per distinguerle da quelle socialiste?",
        "Bianche",
        ["leghe bianche", "le leghe bianche", "bianco", "il bianco"]
      ),
      recall(
        "st.rerum.anno",
        "In che anno fu pubblicata la Rerum novarum?",
        "1891"
      ),
      recall(
        "st.rerum.questione",
        "Come si chiama il problema delle condizioni di vita e di lavoro degli operai, di cui tratta la Rerum novarum?",
        "Questione sociale",
        ["la questione sociale", "questione operaia", "la questione operaia"]
      ),
      recall(
        "st.rerum.non-expedit",
        "Con quale formula latina il papa aveva vietato ai cattolici italiani di partecipare alla vita politica dello Stato?",
        "Non expedit",
        ["il non expedit"]
      ),
      explain(
        "st.rerum.contenuto",
        "Che cosa afferma la Rerum novarum sulla questione sociale?",
        "L’enciclica di Leone XIII (1891) condanna il socialismo e la lotta di classe e difende la proprietà privata. Ma critica anche lo sfruttamento degli operai: chiede un salario giusto, condizioni di lavoro umane e l’intervento dello Stato a difesa dei più deboli. Padroni e operai devono collaborare. I lavoratori possono unirsi in associazioni cattoliche. È l’inizio della dottrina sociale della Chiesa.",
        [
          [
            "socialismo",
            "Dice che l’enciclica condanna il socialismo o la lotta di classe",
          ],
          [
            "operai",
            "Dice che l’enciclica difende gli operai: salario giusto, condizioni umane o tutela dello Stato",
          ],
        ],
        [
          ["proprieta", "Ricorda la difesa della proprietà privata"],
          ["collaborazione", "Parla di collaborazione tra le classi"],
          [
            "associazioni",
            "Ricorda che ammette associazioni di lavoratori cattolici",
          ],
        ]
      ),
    ],
    lesson: [
      "Con l’industria nasce la questione sociale: gli operai lavorano molte ore, per salari bassi, senza tutele. A dare loro voce sono soprattutto i socialisti, che parlano di lotta di classe e vogliono abolire la proprietà privata.",
      "La Chiesa cattolica risponde nel 1891 con l’enciclica Rerum novarum («Delle cose nuove») di papa Leone XIII. Un’enciclica è una lettera del papa a tutti i vescovi.",
      "Il papa condanna il socialismo e la lotta di classe e difende la proprietà privata come diritto naturale. Ma condanna anche lo sfruttamento: i padroni devono pagare un salario giusto e rispettare la dignità degli operai. Lo Stato deve proteggere i più deboli.",
      "Le classi sociali non devono combattersi ma collaborare. I lavoratori possono unirsi in associazioni proprie, di ispirazione cattolica. Con questa enciclica nasce la dottrina sociale della Chiesa.",
      "In Italia la Rerum novarum spinge i cattolici a organizzarsi. Nascono società di mutuo soccorso e casse rurali, piccole banche che prestano denaro ai contadini. Nascono anche leghe contadine cattoliche, dette «bianche» per distinguerle da quelle socialiste. Resta però il non expedit («non conviene»): è il divieto ai cattolici di votare e di fare politica nello Stato italiano. Lo aveva imposto papa Pio IX dopo la presa di Roma del 1870.",
    ],
    title: "Leone XIII e la Rerum novarum",
    unit,
  }),
  topic({
    id: "st.fine-secolo",
    items: [
      recall(
        "st.fine-secolo.adua",
        "In quale battaglia del 1896 l’esercito italiano fu sconfitto dagli etiopi?",
        "Adua",
        ["la battaglia di Adua", "battaglia di Adua", "ad Adua"]
      ),
      recall(
        "st.fine-secolo.bava",
        "Quale generale fece sparare con i cannoni sulla folla a Milano nel 1898?",
        "Bava Beccaris",
        [
          "Fiorenzo Bava Beccaris",
          "il generale Bava Beccaris",
          "generale Bava Beccaris",
          "il generale Fiorenzo Bava Beccaris",
          "generale Fiorenzo Bava Beccaris",
          "Bava-Beccaris",
          "BavaBeccaris",
          "Beccaris",
        ]
      ),
      recall(
        "st.fine-secolo.bresci",
        "Chi uccise il re Umberto I?",
        "Gaetano Bresci",
        [
          "Bresci",
          "l’anarchico Gaetano Bresci",
          "l’anarchico Bresci",
          "anarchico Gaetano Bresci",
          "anarchico Bresci",
        ]
      ),
      recall("st.fine-secolo.anno", "In che anno fu ucciso Umberto I?", "1900"),
      recall(
        "st.fine-secolo.re",
        "Chi salì al trono dopo la morte di Umberto I?",
        "Vittorio Emanuele III",
        [
          "Vittorio Emanuele terzo",
          "Vittorio Emanuele 3",
          "re Vittorio Emanuele III",
          "il re Vittorio Emanuele III",
          "Vittorio Emanuele III di Savoia",
          "suo figlio Vittorio Emanuele III",
          "il figlio Vittorio Emanuele III",
        ]
      ),
      recall(
        "st.fine-secolo.zanardelli",
        "Chi guidò il governo dal 1901 al 1903, con Giolitti ministro dell’Interno?",
        "Giuseppe Zanardelli",
        ["Zanardelli"]
      ),
      explain(
        "st.fine-secolo.crisi",
        "Che cosa fu la crisi di fine secolo in Italia e come si concluse?",
        "Negli ultimi anni dell’Ottocento l’Italia vive una grave crisi: la sconfitta coloniale di Adua (1896), la crisi economica e le tasse sui consumi provocano proteste popolari. I governi rispondono con la forza: nel 1898 a Milano il generale Bava Beccaris fa sparare sulla folla che protesta per il prezzo del pane, e si tenta di limitare le libertà di stampa, riunione e sciopero. Nel 1900 l’anarchico Gaetano Bresci uccide il re Umberto I. Il nuovo re Vittorio Emanuele III cambia strada: nel 1901 affida il governo al liberale Zanardelli, con Giolitti all’Interno.",
        [
          [
            "repressione",
            "Dice che i governi repressero le proteste con la forza, per esempio a Milano nel 1898",
          ],
          [
            "svolta",
            "Dice che la crisi si chiuse con una svolta liberale: il governo Zanardelli-Giolitti del 1901",
          ],
        ],
        [
          ["adua", "Ricorda la sconfitta di Adua (1896)"],
          ["regicidio", "Ricorda l’uccisione di Umberto I (1900)"],
          [
            "leggi",
            "Ricorda il tentativo di limitare le libertà con leggi autoritarie",
          ],
        ]
      ),
    ],
    lesson: [
      "Gli ultimi anni dell’Ottocento sono difficili per l’Italia. Il governo di Francesco Crispi cerca di conquistare l’Etiopia, in Africa. Ma il 1° marzo 1896 l’esercito italiano è sconfitto dagli etiopi ad Adua. Crispi si dimette.",
      "Il paese è in crisi economica. Per tenere in pareggio i conti dello Stato i governi aumentano le tasse sui consumi, che pesano sui più poveri. Per questo crescono gli scioperi e le proteste nelle campagne e nelle città.",
      "I governi rispondono con l’esercito. Nel maggio 1898 a Milano la folla protesta per l’aumento del prezzo del pane. Il generale Bava Beccaris fa sparare con i cannoni sulla folla, e i morti sono molti. Il governo, d’accordo con il re Umberto I, propone poi leggi per limitare la libertà di stampa, di riunione e di sciopero. Ma in Parlamento l’opposizione di socialisti e liberali di sinistra le blocca.",
      "Il 29 luglio 1900 a Monza l’anarchico Gaetano Bresci uccide Umberto I, per vendicare i morti di Milano. Sale al trono il figlio, Vittorio Emanuele III.",
      "Il nuovo re sceglie il dialogo. Nel febbraio 1901 affida il governo a Giuseppe Zanardelli, capo dei liberali di sinistra. Ministro dell’Interno è Giovanni Giolitti. Finisce la stagione della repressione e comincia una svolta liberale.",
    ],
    title: "La crisi di fine secolo in Italia",
    unit,
  }),
  topic({
    after: ["st.fine-secolo"],
    id: "st.giolitti-metodo",
    items: [
      recall(
        "st.giolitti-metodo.capo",
        "In che anno Giolitti diventa presidente del Consiglio, dando inizio all’età giolittiana?",
        "1903"
      ),
      recall(
        "st.giolitti-metodo.psi",
        "In che anno nasce il Partito socialista italiano?",
        "1892"
      ),
      recall(
        "st.giolitti-metodo.turati",
        "Chi era il capo dei socialisti riformisti, a cui Giolitti offrì di entrare nel governo?",
        "Filippo Turati",
        ["Turati"]
      ),
      recall(
        "st.giolitti-metodo.sciopero",
        "In che anno ci fu il primo sciopero generale nazionale in Italia?",
        "1904"
      ),
      recall(
        "st.giolitti-metodo.buggerru",
        "In quale paese della Sardegna furono uccisi nel 1904 i minatori in sciopero, fatto che portò allo sciopero generale?",
        "Buggerru",
        ["a Buggerru"]
      ),
      recall(
        "st.giolitti-metodo.cgdl",
        "Quale grande sindacato nazionale nasce a Milano nel 1906?",
        "Confederazione Generale del Lavoro",
        [
          "la Confederazione Generale del Lavoro",
          "CGdL",
          "CGL",
          "la CGdL",
          "la CGL",
          "Confederazione Generale del Lavoro (CGdL)",
        ]
      ),
      recall(
        "st.giolitti-metodo.confindustria",
        "Quale organizzazione nazionale degli industriali nasce nel 1910?",
        "Confindustria",
        [
          "la Confindustria",
          "Confederazione italiana dell’industria",
          "la Confederazione italiana dell’industria",
          "Confederazione generale dell’industria italiana",
          "la Confederazione generale dell’industria italiana",
        ]
      ),
      explain(
        "st.giolitti-metodo.neutralita",
        "Come si comporta Giolitti di fronte ai conflitti tra operai e padroni?",
        "Giolitti pensa che lo Stato debba restare neutrale nei conflitti di lavoro: non deve usare l’esercito contro gli scioperi, ma lasciare che operai e padroni trattino tra loro e fare da mediatore. Così vuole avvicinare le masse allo Stato liberale e togliere forza ai rivoluzionari. Lo dimostra nel 1904: durante il primo sciopero generale nazionale non interviene con la forza e lascia che la protesta si esaurisca.",
        [
          [
            "neutrale",
            "Dice che per Giolitti lo Stato deve restare neutrale o fare da mediatore nei conflitti di lavoro",
          ],
          [
            "forza",
            "Dice che Giolitti non usa l’esercito contro gli scioperi degli operai",
          ],
        ],
        [
          ["sciopero", "Porta come esempio lo sciopero generale del 1904"],
          [
            "scopo",
            "Spiega lo scopo: integrare le masse nello Stato liberale e isolare i rivoluzionari",
          ],
        ]
      ),
      explain(
        "st.giolitti-metodo.socialisti",
        "Quali correnti dividono il Partito socialista all’inizio del Novecento e quale rapporto ha Giolitti con esse?",
        "Il PSI è diviso tra riformisti e rivoluzionari. I riformisti, guidati da Filippo Turati, vogliono ottenere riforme collaborando in Parlamento con le altre forze: è il programma minimo. I rivoluzionari, guidati da Arturo Labriola, rifiutano ogni accordo con i governi liberali e vogliono la rivoluzione: è il programma massimo. Giolitti cerca l’intesa con i riformisti e nel 1903 offre a Turati di entrare nel governo. Turati rifiuta per non dividere il partito, ma il dialogo continua.",
        [
          [
            "correnti",
            "Distingue riformisti e rivoluzionari e ne spiega la differenza",
          ],
          [
            "dialogo",
            "Dice che Giolitti cerca la collaborazione dei riformisti di Turati",
          ],
        ],
        [
          ["rifiuto", "Ricorda che Turati rifiuta di entrare nel governo"],
          ["programmi", "Usa i termini programma minimo e programma massimo"],
        ]
      ),
    ],
    lesson: [
      "Nel novembre 1903 Zanardelli si dimette per malattia e Giovanni Giolitti diventa presidente del Consiglio. Resta al centro della politica italiana fino al 1914: sono gli anni dell’età giolittiana.",
      "Giolitti ha un’idea nuova, che espone alla Camera già nel febbraio 1901. Nei conflitti tra operai e padroni lo Stato deve restare neutrale. Non deve mandare l’esercito contro chi sciopera, ma fare da mediatore. Se i lavoratori stanno meglio, saranno meno attratti dalla rivoluzione e più vicini allo Stato.",
      "Grazie a questa linea i sindacati tornano a crescere. Si diffondono le Camere del lavoro, che riuniscono i lavoratori di una città. Nel 1901 nasce la Federterra, che organizza i lavoratori agricoli. I salari aumentano.",
      "Il Partito socialista italiano (PSI), nato nel 1892, è diviso in due correnti. I riformisti di Filippo Turati vogliono ottenere riforme in Parlamento, d’accordo con altre forze: è il «programma minimo». I rivoluzionari di Arturo Labriola rifiutano ogni accordo con i governi liberali e vogliono la rivoluzione: è il «programma massimo». Giolitti cerca l’intesa con i riformisti, per isolare i rivoluzionari, e nel 1903 offre a Turati di entrare nel governo. Turati rifiuta, per non spaccare il partito, ma il dialogo con i riformisti continua.",
      "Nel settembre 1904 la forza pubblica uccide alcuni minatori in sciopero a Buggerru, in Sardegna, e alcuni contadini a Castelluzzo, in Sicilia. Per protesta i socialisti rivoluzionari proclamano il primo sciopero generale nazionale: in tutto il paese i lavoratori di ogni settore si fermano. Molti chiedono a Giolitti di usare l’esercito. Giolitti non lo fa e lascia che lo sciopero si esaurisca da solo.",
      "Negli anni seguenti lavoratori e industriali si organizzano su scala nazionale. Nel 1906 nasce a Milano un grande sindacato, la Confederazione Generale del Lavoro (CGdL). Nel 1910 gli industriali fondano la Confindustria.",
    ],
    title: "Giolitti e i conflitti sociali",
    unit,
  }),
  topic({
    after: ["st.giolitti-metodo"],
    id: "st.giolitti-riforme",
    items: [
      recall(
        "st.giolitti-riforme.suffragio",
        "In che anno fu approvato in Italia il suffragio universale maschile?",
        "1912"
      ),
      recall(
        "st.giolitti-riforme.ferrovie",
        "In che anno nascono le Ferrovie dello Stato?",
        "1905"
      ),
      recall(
        "st.giolitti-riforme.orlando",
        "Fino a quale età la legge Orlando del 1904 porta l’obbligo scolastico?",
        "12 anni",
        [
          "12",
          "dodici anni",
          "dodici",
          "fino a 12 anni",
          "ai 12 anni",
          "a 12 anni",
          "fino a dodici anni",
          "ai dodici anni",
          "a dodici anni",
        ]
      ),
      recall(
        "st.giolitti-riforme.trenta",
        "Con la riforma elettorale del 1912, da quale età possono votare anche gli uomini analfabeti?",
        "30 anni",
        [
          "30",
          "trenta",
          "trenta anni",
          "trent’anni",
          "trentanni",
          "trent anni",
          "dai 30 anni",
          "da 30 anni",
          "a 30 anni",
          "dai trenta anni",
          "dai trent’anni",
          "a trent’anni",
        ]
      ),
      recall(
        "st.giolitti-riforme.donne",
        "Quale metà della popolazione adulta resta esclusa dal voto anche dopo la riforma del 1912?",
        "Le donne",
        ["donne"]
      ),
      explain(
        "st.giolitti-riforme.suffragio-universale",
        "Che cosa stabilisce la riforma elettorale del 1912 e perché Giolitti la vuole?",
        "La legge del 1912 introduce il suffragio universale maschile: votano tutti gli uomini che hanno compiuto 30 anni, anche se analfabeti, e quelli di 21 anni che sanno leggere e scrivere o hanno fatto il servizio militare. Gli elettori passano da circa 3 a quasi 9 milioni; le donne restano escluse. Giolitti vuole avvicinare le masse allo Stato liberale, in linea con il suo progetto di allargarne le basi.",
        [
          [
            "uomini",
            "Dice che il voto è esteso a quasi tutti gli uomini adulti",
          ],
          [
            "scopo",
            "Spiega lo scopo: avvicinare o integrare le masse nello Stato liberale",
          ],
        ],
        [
          [
            "numeri",
            "Ricorda che gli elettori passano da circa 3 a circa 9 milioni",
          ],
          ["donne", "Ricorda che le donne restano escluse"],
          [
            "analfabeti",
            "Ricorda che votano anche gli analfabeti dopo i 30 anni",
          ],
        ]
      ),
      explain(
        "st.giolitti-riforme.sociali",
        "Quali sono le principali riforme dell’età giolittiana?",
        "Nell’età giolittiana si approvano leggi a tutela del lavoro delle donne e dei minori e forme di assicurazione per infortuni e vecchiaia. La legge Orlando (1904) porta l’obbligo scolastico a 12 anni. Leggi speciali (1904-1906) aiutano alcune zone del Mezzogiorno. Nel 1905 le ferrovie passano allo Stato. Nel 1912 arrivano il suffragio universale maschile e il monopolio statale delle assicurazioni sulla vita.",
        [
          [
            "lavoro",
            "Nomina le leggi sociali a tutela dei lavoratori (donne, minori, infortuni o vecchiaia)",
          ],
          ["voto", "Nomina il suffragio universale maschile del 1912"],
        ],
        [
          ["ferrovie", "Nomina la nazionalizzazione delle ferrovie (1905)"],
          ["scuola", "Nomina l’obbligo scolastico fino a 12 anni"],
          ["sud", "Nomina le leggi speciali per il Mezzogiorno"],
          [
            "assicurazioni",
            "Nomina il monopolio delle assicurazioni sulla vita",
          ],
        ]
      ),
    ],
    lesson: [
      "Giolitti governa con riforme prudenti e concrete. Molte riguardano il lavoro. Già con il governo Zanardelli (1901-1903) arrivano leggi che tutelano il lavoro delle donne e limitano quello dei bambini. Si rafforzano anche le assicurazioni per gli infortuni sul lavoro e per la vecchiaia.",
      "Nel 1904 la legge Orlando porta l’obbligo scolastico fino a 12 anni. Tra il 1904 e il 1906 leggi speciali aiutano alcune zone del Sud, detto anche Mezzogiorno: l’industria a Napoli, l’agricoltura in Basilicata, l’acquedotto in Puglia.",
      "Nel 1905 le ferrovie, prima gestite da società private, passano allo Stato: nascono le Ferrovie dello Stato. Servizi come tram, gas e luce possono essere gestiti dai Comuni. Lo Stato entra così nell’economia.",
      "La riforma più importante è quella elettorale del 1912: il suffragio universale maschile. Votano tutti gli uomini dai 30 anni, anche se analfabeti. Dai 21 anni vota chi sa leggere e scrivere o ha fatto il servizio militare. Gli elettori passano da circa 3 a quasi 9 milioni. Le donne restano escluse.",
      "Sempre nel 1912 lo Stato assume il monopolio delle assicurazioni sulla vita, per finanziare le pensioni dei lavoratori. Con queste riforme Giolitti vuole avvicinare le masse allo Stato liberale.",
    ],
    title: "Le riforme e il suffragio universale maschile",
    unit,
  }),
  topic({
    after: ["st.giolitti-metodo"],
    id: "st.industria-sud",
    items: [
      recall(
        "st.industria-sud.triangolo",
        "Quali tre città formano il triangolo industriale?",
        "Torino, Milano, Genova",
        [
          "Milano, Torino, Genova",
          "Genova, Torino, Milano",
          "Genova, Milano, Torino",
          "Torino, Genova, Milano",
          "Milano, Genova, Torino",
          "Torino, Milano e Genova",
          "Milano, Torino e Genova",
          "Genova, Torino e Milano",
          "Genova, Milano e Torino",
          "Torino, Genova e Milano",
          "Milano, Genova e Torino",
        ]
      ),
      recall(
        "st.industria-sud.fiat",
        "Quale industria di automobili nasce a Torino nel 1899?",
        "FIAT",
        ["la FIAT", "Fabbrica Italiana Automobili Torino"]
      ),
      recall(
        "st.industria-sud.banche",
        "Come si chiamano le banche che raccolgono i risparmi e finanziano le imprese, decisive per il decollo industriale italiano?",
        "Banche miste",
        ["le banche miste", "banca mista", "la banca mista", "miste"]
      ),
      explain(
        "st.industria-sud.decollo",
        "Che cos’è il decollo industriale italiano e quali fattori lo rendono possibile?",
        "Tra il 1896 e il 1914 l’Italia diventa un paese in parte industriale. Crescono soprattutto la siderurgia, la meccanica e l’industria elettrica, concentrate nel triangolo Torino-Milano-Genova. Lo sviluppo è possibile grazie allo Stato, che ordina ferrovie, navi e armi e protegge l’industria con i dazi, e grazie alle banche miste, che finanziano le imprese. Resta però un’industria lontana da quella delle grandi potenze e limitata al Nord.",
        [
          [
            "periodo",
            "Colloca il decollo tra la fine dell’Ottocento e la Prima guerra mondiale",
          ],
          [
            "stato",
            "Indica il ruolo dello Stato: commesse pubbliche o protezionismo",
          ],
        ],
        [
          ["banche", "Nomina le banche miste"],
          ["settori", "Nomina i settori: siderurgia, meccanica, elettricità"],
          [
            "nord",
            "Dice che lo sviluppo riguarda il Nord, il triangolo industriale",
          ],
        ]
      ),
    ],
    lesson: [
      "Negli anni di Giolitti l’Italia vive il suo decollo industriale. Inizia intorno al 1896 e dura fino alla guerra. L’Italia resta lontana da Gran Bretagna e Germania, ma diventa un paese in parte industriale.",
      "Crescono tre settori. La siderurgia, cioè la produzione di acciaio: le acciaierie di Terni, l’Ansaldo di Genova, l’Ilva (1905). La meccanica: nel 1899 nasce a Torino la FIAT. L’elettricità: le centrali idroelettriche sostituiscono in parte il carbone, che l’Italia non ha. Cresce anche l’industria della gomma, con la Pirelli di Milano.",
      "Lo sviluppo ha due motori. Il primo è lo Stato: ordina ferrovie, navi e armi e protegge le industrie con i dazi sulle merci straniere (protezionismo). Il secondo sono le banche miste, come la Banca Commerciale e il Credito Italiano. Sono banche che raccolgono i risparmi e finanziano le imprese.",
      "Ma l’industria si concentra al Nord, nel triangolo industriale Torino-Milano-Genova. Il Sud resta agricolo e povero. Così il decollo industriale allarga la distanza tra le due parti del paese.",
    ],
    title: "Il decollo industriale",
    unit,
  }),
  topic({
    after: ["st.industria-sud"],
    id: "st.mezzogiorno",
    items: [
      recall(
        "st.industria-sud.scambio",
        "Come si chiama il voto dato a un candidato in cambio di un favore personale?",
        "Voto di scambio",
        ["il voto di scambio"]
      ),
      recall(
        "st.industria-sud.salvemini",
        "Quale storico e politico meridionale definì Giolitti «ministro della malavita»?",
        "Gaetano Salvemini",
        ["Salvemini"]
      ),
      recall(
        "st.industria-sud.latifondo",
        "Come si chiama la grande proprietà terriera, spesso mal coltivata, tipica del Mezzogiorno?",
        "Latifondo",
        ["il latifondo", "latifondi", "i latifondi"]
      ),
      recall(
        "st.industria-sud.messina",
        "Quale città siciliana fu distrutta dal terremoto del 1908?",
        "Messina"
      ),
      explain(
        "st.industria-sud.contraddizioni",
        "Perché si parla di contraddizioni, o di doppio volto, della politica di Giolitti?",
        "Al Nord Giolitti è aperto e moderno: resta neutrale negli scioperi operai, dialoga con i socialisti riformisti, fa riforme. Al Sud invece non tocca il latifondo, fa intervenire la forza pubblica contro le proteste dei contadini e si assicura i voti con i prefetti, le clientele dei notabili e il voto di scambio, talvolta anche con la criminalità. Per questo Gaetano Salvemini lo chiama «ministro della malavita». Il divario tra Nord e Sud aumenta.",
        [
          [
            "nord",
            "Dice che al Nord Giolitti è aperto verso operai, sindacati o socialisti",
          ],
          [
            "sud",
            "Dice che al Sud usa repressione, clientele o voto di scambio e non fa le riforme",
          ],
        ],
        [
          [
            "salvemini",
            "Cita Salvemini e l’espressione «ministro della malavita»",
          ],
          ["divario", "Dice che il divario tra Nord e Sud cresce"],
        ]
      ),
      explain(
        "st.industria-sud.voto",
        "Che cos’è il voto di scambio nell’Italia giolittiana?",
        "È il voto dato in cambio di un favore o di un vantaggio personale: un posto di lavoro, denaro, una protezione. Nel Mezzogiorno i candidati vicini al governo vincono grazie alle clientele dei notabili locali, alle pressioni dei prefetti, alla corruzione e alle intimidazioni. In questo modo Giolitti si assicura una maggioranza sicura in Parlamento, ma rinuncia a riformare il Sud.",
        [
          [
            "scambio",
            "Definisce il voto di scambio: un voto in cambio di favori",
          ],
          [
            "sud",
            "Dice che serve a Giolitti per avere deputati fedeli eletti nel Mezzogiorno",
          ],
        ],
        [
          ["mezzi", "Nomina prefetti, clientele, corruzione o intimidazioni"],
          ["prezzo", "Dice che il prezzo è la rinuncia alle riforme nel Sud"],
        ]
      ),
    ],
    lesson: [
      "Il decollo industriale riguarda quasi solo il Nord. Il Sud, detto anche Mezzogiorno, resta agricolo e povero. La terra è in mano a pochi grandi proprietari, che spesso la coltivano male: è il latifondo. Molti contadini sono analfabeti e milioni di meridionali emigrano, soprattutto verso le Americhe. Nel 1908 un terremoto distrugge Messina e Reggio Calabria e peggiora la situazione. Questo ritardo del Sud è la questione meridionale.",
      "Qui si vede la contraddizione della politica di Giolitti. Al Nord resta neutrale negli scioperi, dialoga con i socialisti riformisti e fa riforme. Al Sud invece non tocca il latifondo, perché ha bisogno dell’appoggio dei grandi proprietari. Contro le proteste dei contadini manda la forza pubblica. Così il divario tra Nord e Sud cresce.",
      "Nel Sud Giolitti si assicura deputati fedeli con il voto di scambio: l’elettore dà il voto in cambio di un favore, come un posto di lavoro, denaro o una protezione. I candidati del governo vincono grazie ai prefetti, che rappresentano il governo nelle province, e alle clientele dei notabili, le persone più potenti del luogo. Si usano anche la corruzione e le intimidazioni, a volte con l’aiuto della criminalità.",
      "Il prezzo è alto: per non perdere questi voti Giolitti rinuncia a riformare il Sud. Per questo lo storico pugliese Gaetano Salvemini lo chiama «ministro della malavita».",
    ],
    title: "La questione meridionale e il voto di scambio",
    unit,
  }),
  topic({
    after: ["st.giolitti-riforme"],
    id: "st.libia",
    items: [
      recall(
        "st.libia.anno",
        "In che anno l’Italia dichiara guerra all’Impero ottomano per conquistare la Libia?",
        "1911"
      ),
      recall(
        "st.libia.impero",
        "A quale impero apparteneva la Libia prima della conquista italiana?",
        "Impero ottomano",
        [
          "l’Impero ottomano",
          "ottomano",
          "Impero turco",
          "l’Impero turco",
          "Turchia",
          "la Turchia",
          "all’Impero ottomano",
          "all’Impero turco",
          "turco",
          "ottomani",
          "agli ottomani",
        ]
      ),
      recall(
        "st.libia.pace",
        "Con quale pace, nell’ottobre 1912, finisce la guerra di Libia?",
        "Pace di Losanna",
        [
          "la pace di Losanna",
          "Losanna",
          "trattato di Losanna",
          "il trattato di Losanna",
          "pace di Ouchy",
          "la pace di Ouchy",
          "trattato di Ouchy",
          "il trattato di Ouchy",
          "Ouchy",
        ]
      ),
      recall(
        "st.libia.dodecaneso",
        "Quale arcipelago del mar Egeo l’Italia occupa durante la guerra di Libia?",
        "Dodecaneso",
        ["il Dodecaneso", "isole del Dodecaneso", "le isole del Dodecaneso"]
      ),
      recall(
        "st.libia.scatolone",
        "Con quale espressione, attribuita a Gaetano Salvemini, i contrari alla guerra descrivono la Libia come una terra povera e inutile?",
        "Scatolone di sabbia",
        ["uno scatolone di sabbia", "lo scatolone di sabbia"]
      ),
      explain(
        "st.libia.perche",
        "Perché Giolitti decide la conquista della Libia e chi è favorevole e chi contrario?",
        "Giolitti decide la guerra nel 1911 sotto la spinta dei nazionalisti, che vogliono un’Italia potenza coloniale e una terra per gli emigranti, di gruppi industriali e finanziari come il Banco di Roma, e di una parte dei cattolici. Pesa anche la situazione internazionale: la Francia sta per prendere il Marocco e le potenze hanno riconosciuto gli interessi italiani sulla Libia. Sono contrari i socialisti e intellettuali come Salvemini, a cui è attribuita la definizione della Libia come «scatolone di sabbia».",
        [
          [
            "favorevoli",
            "Indica chi spinge per la guerra: nazionalisti, industriali, banche o cattolici",
          ],
          ["contrari", "Dice che i socialisti sono contrari"],
        ],
        [
          ["emigrazione", "Ricorda l’argomento della terra per gli emigranti"],
          [
            "marocco",
            "Ricorda il contesto internazionale, per esempio il Marocco alla Francia",
          ],
          ["salvemini", "Cita Salvemini o lo «scatolone di sabbia»"],
        ]
      ),
      explain(
        "st.libia.conseguenze",
        "Quali conseguenze ha la guerra di Libia sulla politica italiana?",
        "La guerra mette in crisi il sistema di Giolitti, fondato sulla mediazione. Rafforza i nazionalisti, che attaccano lo Stato liberale. Nel Partito socialista i riformisti, accusati di debolezza, perdono la guida: al congresso del 1912 vincono i rivoluzionari e Benito Mussolini diventa direttore dell’«Avanti!». Con due forze così ostili al compromesso, governare mediando diventa sempre più difficile.",
        [
          ["nazionalisti", "Dice che la guerra rafforza i nazionalisti"],
          [
            "socialisti",
            "Dice che nel PSI prevalgono i rivoluzionari sui riformisti",
          ],
        ],
        [
          ["mussolini", "Ricorda Mussolini direttore dell’«Avanti!»"],
          ["crisi", "Conclude che il sistema giolittiano entra in crisi"],
        ]
      ),
    ],
    lesson: [
      "Dopo la sconfitta di Adua (1896) l’Italia mette da parte le conquiste coloniali. Intorno al 1910 cresce però il movimento nazionalista. I nazionalisti vogliono un’Italia grande potenza. Dicono che una colonia darebbe terra ai contadini italiani, costretti a emigrare.",
      "La meta è la Libia, che appartiene al debole Impero ottomano. Spingono per la guerra anche alcuni gruppi industriali e il Banco di Roma, banca cattolica con interessi in Libia. Per questo anche una parte dei cattolici è favorevole. Le altre potenze hanno già riconosciuto gli interessi italiani sulla Libia. Nel 1911 la Francia sta per ottenere il Marocco, quindi Giolitti, pur prudente, decide di agire.",
      "La guerra inizia alla fine di settembre del 1911. Sono contrari i socialisti. È contrario anche lo storico Gaetano Salvemini: a lui è attribuita la definizione della Libia come «uno scatolone di sabbia», cioè una terra povera e inutile. La conquista è più difficile del previsto, perché gli ottomani e la popolazione araba rispondono con la guerriglia.",
      "Nell’ottobre 1912 la pace di Losanna dà all’Italia la Tripolitania e la Cirenaica, le due regioni della Libia. L’Italia tiene anche Rodi e il Dodecaneso, isole dell’Egeo occupate durante la guerra. La resistenza araba all’interno però non finisce, e gli italiani la reprimono con durezza.",
      "La vittoria non rafforza Giolitti. I nazionalisti escono più forti e attaccano lo Stato liberale. Nel Partito socialista i riformisti sono accusati di debolezza e vincono i rivoluzionari. Al congresso di Reggio Emilia del 1912 i riformisti perdono la guida del partito. Il rivoluzionario Benito Mussolini diventa direttore dell’«Avanti!», il giornale del partito. Con due forze così ostili al compromesso, la mediazione di Giolitti entra in crisi.",
    ],
    title: "La conquista della Libia",
    unit,
  }),
  topic({
    after: ["st.libia", "st.rerum", "st.mezzogiorno"],
    id: "st.gentiloni",
    items: [
      recall(
        "st.gentiloni.anno",
        "In che anno si tennero le prime elezioni a suffragio universale maschile?",
        "1913"
      ),
      recall(
        "st.gentiloni.patto",
        "Come si chiama l’accordo elettorale del 1913 tra i liberali di Giolitti e i cattolici?",
        "Patto Gentiloni",
        ["il patto Gentiloni", "Gentiloni", "patto di Gentiloni"]
      ),
      recall(
        "st.gentiloni.salandra",
        "Chi diventa presidente del Consiglio dopo le dimissioni di Giolitti nel marzo 1914?",
        "Antonio Salandra",
        ["Salandra"]
      ),
      recall(
        "st.gentiloni.settimana",
        "Come si chiama l’ondata di scioperi e rivolte del giugno 1914, forte soprattutto nelle Marche e in Romagna?",
        "Settimana rossa",
        ["la settimana rossa"]
      ),
      recall(
        "st.gentiloni.dimissioni",
        "In che anno Giolitti si dimette, chiudendo l’età giolittiana?",
        "1914"
      ),
      explain(
        "st.gentiloni.cosa",
        "Che cos’è il patto Gentiloni e perché è importante?",
        "È l’accordo stretto per le elezioni del 1913 tra i liberali di Giolitti e l’Unione elettorale cattolica, presieduta dal conte Gentiloni. I cattolici votano i candidati liberali che si impegnano a non sostenere leggi contrarie alla Chiesa, come il divorzio, e a difendere le scuole cattoliche. Lo scopo comune è fermare i socialisti, dopo che il suffragio universale maschile ha triplicato gli elettori. È importante perché per la prima volta i cattolici sostengono apertamente i liberali e così entrano nella vita politica dell’Italia unita: più di duecento deputati liberali sono eletti con i loro voti.",
        [
          [
            "accordo",
            "Dice che i cattolici votano i candidati liberali in cambio di impegni a favore della Chiesa",
          ],
          [
            "socialisti",
            "Dice che lo scopo è fermare l’avanzata dei socialisti",
          ],
        ],
        [
          ["anno", "Colloca il patto nelle elezioni del 1913"],
          [
            "ingresso",
            "Dice che segna l’ingresso dei cattolici nella vita politica italiana",
          ],
          [
            "impegni",
            "Nomina un impegno preciso: no al divorzio o difesa delle scuole cattoliche",
          ],
        ]
      ),
      explain(
        "st.gentiloni.caduta",
        "Perché nel 1914 finisce l’età giolittiana?",
        "Il sistema di Giolitti si reggeva sulla mediazione tra forze diverse. Dopo la guerra di Libia questa mediazione non funziona più: i nazionalisti sono più forti e ostili allo Stato liberale, nel PSI comandano i rivoluzionari, i liberali dipendono dai voti cattolici del patto Gentiloni e nel 1913 torna la crisi economica. Nel marzo 1914 alcuni ministri lasciano il governo e Giolitti si dimette, pensando di tornare presto. Gli succede il conservatore Salandra. La settimana rossa del giugno 1914 e poi la Prima guerra mondiale gli impediscono di tornare e chiudono l’età giolittiana.",
        [
          [
            "mediazione",
            "Dice che la politica di mediazione di Giolitti non regge più tra forze opposte",
          ],
          [
            "dimissioni",
            "Dice che Giolitti si dimette nel 1914 e gli succede Salandra",
          ],
        ],
        [
          ["libia", "Collega la crisi alle conseguenze della guerra di Libia"],
          ["settimana", "Ricorda la settimana rossa"],
          [
            "guerra",
            "Ricorda che la Prima guerra mondiale chiude definitivamente l’epoca",
          ],
        ]
      ),
      explain(
        "st.gentiloni.bilancio",
        "Fai un bilancio dell’età giolittiana: quali risultati e quali limiti?",
        "I risultati: il decollo industriale, la crescita dei salari, le leggi sociali, la scuola obbligatoria fino a 12 anni, il suffragio universale maschile, la libertà di sciopero e di organizzazione per i lavoratori. I limiti: lo sviluppo riguarda solo il Nord e il divario con il Sud cresce; il latifondo non è toccato; Giolitti si assicura la maggioranza con le clientele e il voto di scambio; la guerra di Libia rafforza i suoi avversari. Il progetto di portare le masse dentro lo Stato liberale riesce solo in parte.",
        [
          [
            "risultati",
            "Indica almeno due risultati: sviluppo industriale, leggi sociali, suffragio, libertà sindacali",
          ],
          [
            "limiti",
            "Indica almeno un limite: questione meridionale irrisolta, clientelismo o voto di scambio",
          ],
        ],
        [
          [
            "progetto",
            "Valuta il progetto di integrare le masse nello Stato liberale",
          ],
          ["libia", "Ricorda gli effetti negativi della guerra di Libia"],
        ]
      ),
    ],
    lesson: [
      "Nel 1913 si vota per la prima volta con il suffragio universale maschile. Gli elettori sono quasi 9 milioni, circa il triplo di prima. Giolitti teme l’avanzata dei socialisti e cerca i voti dei cattolici. Può farlo perché papa Pio X ha attenuato il non expedit: i cattolici ora possono votare per fermare i socialisti.",
      "Nasce così il patto Gentiloni, dal nome del conte Vincenzo Ottorino Gentiloni, presidente dell’Unione elettorale cattolica. I cattolici votano i candidati liberali che promettono di non sostenere leggi contrarie alla Chiesa, come il divorzio, e di difendere le scuole cattoliche.",
      "I liberali vincono, ma più di duecento dei loro deputati devono l’elezione ai voti cattolici. Per la prima volta i cattolici sostengono apertamente i liberali: è il loro ingresso nella vita politica dell’Italia unita. La maggioranza di Giolitti però è meno sua: dipende da conservatori e cattolici.",
      "Governare con il compromesso diventa difficile, perché le forze in campo non vogliono più mediare. A destra ci sono i nazionalisti, a sinistra i socialisti rivoluzionari, e nel 1913 torna la crisi economica. Nel marzo 1914 alcuni ministri lasciano il governo. Giolitti si dimette e indica al re come successore Antonio Salandra, liberale conservatore. Pensa di tornare presto, come ha già fatto nel 1905 e nel 1909.",
      "Questa volta non ci riesce. Nel giugno 1914 scoppia la settimana rossa: la forza pubblica uccide tre manifestanti ad Ancona, e scioperi e rivolte attraversano le Marche e la Romagna. Salandra li reprime. Poche settimane dopo inizia la Prima guerra mondiale. L’età giolittiana è finita: Giolitti tornerà al governo solo nel 1920, in un’Italia molto diversa.",
    ],
    title: "Il patto Gentiloni e la caduta di Giolitti",
    unit,
  }),
];
