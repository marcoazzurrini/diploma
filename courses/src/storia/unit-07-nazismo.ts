import { explain, recall, topic } from "./build.ts";

const unit = "Il nazismo";

/**
 * Unit 7 of the programme: Germany from the Versailles treaty and the Weimar
 * Republic to Hitler's rise, the building of the Third Reich, consensus,
 * the Churches and the persecution of the Jews up to 1938.
 */
export const nazismo = [
  topic({
    id: "s07.weimar",
    items: [
      recall(
        "s07.weimar.anno",
        "In che anno viene proclamata la repubblica in Germania, dopo l’abdicazione di Guglielmo II?",
        "1918"
      ),
      recall(
        "s07.weimar.ebert",
        "Quale socialdemocratico fu il primo presidente della Repubblica di Weimar?",
        "Friedrich Ebert",
        ["Ebert"]
      ),
      recall(
        "s07.weimar.spartaco",
        "Come si chiamava il gruppo rivoluzionario guidato da Rosa Luxemburg e Karl Liebknecht?",
        "Lega di Spartaco",
        [
          "la Lega di Spartaco",
          "spartachisti",
          "gli spartachisti",
          "Lega spartachista",
          "la Lega spartachista",
          "Lega degli spartachisti",
          "la Lega degli spartachisti",
          "Spartakusbund",
        ]
      ),
      recall(
        "s07.weimar.articolo",
        "Quale articolo della Costituzione di Weimar permetteva al presidente di governare per decreto in caso di emergenza?",
        "Articolo 48",
        ["l’articolo 48", "48", "art. 48", "il 48", "articolo quarantotto"]
      ),
      recall(
        "s07.weimar.soldati",
        "A quanti uomini il trattato di Versailles limitava l’esercito tedesco?",
        "100 000",
        [
          "100000",
          "100.000",
          "centomila",
          "100 mila",
          "100mila",
          "100 000 uomini",
          "100000 uomini",
          "100.000 uomini",
          "centomila uomini",
          "100 mila uomini",
          "100 000 soldati",
          "100000 soldati",
          "centomila soldati",
        ]
      ),
      recall(
        "s07.weimar.versailles",
        "In che anno la Germania firma il trattato di Versailles?",
        "1919"
      ),
      recall(
        "s07.weimar.diktat",
        "Con quale parola tedesca, che significa «imposizione», i tedeschi chiamavano il trattato di Versailles?",
        "Diktat",
        ["il Diktat"]
      ),
      explain(
        "s07.weimar.pace",
        "Quali condizioni impose alla Germania il trattato di Versailles e perché i tedeschi parlarono di «pace infame»?",
        "Il trattato del 1919 dichiara la Germania responsabile della guerra. La Germania perde l’Alsazia e la Lorena, territori a est a favore della Polonia e tutte le colonie. L’esercito è ridotto a 100 000 uomini e la Renania è smilitarizzata. Deve pagare riparazioni altissime ai vincitori. I tedeschi non hanno potuto discutere il trattato: lo sentono come un’imposizione umiliante, un Diktat. Questo risentimento ricade sulla repubblica, che ha firmato.",
        [
          [
            "condizioni",
            "Indica almeno due condizioni: perdite di territori, limiti all’esercito, riparazioni, colpa della guerra",
          ],
          [
            "umiliazione",
            "Dice che i tedeschi vissero il trattato come un’imposizione umiliante",
          ],
        ],
        [
          [
            "diktat",
            "Usa il termine Diktat o dice che il trattato non fu negoziato",
          ],
          [
            "repubblica",
            "Dice che il risentimento colpì la Repubblica di Weimar, che aveva firmato",
          ],
          ["colpa", "Ricorda la clausola della colpa della guerra"],
        ]
      ),
      explain(
        "s07.weimar.fragile",
        "Perché la Repubblica di Weimar fu debole fin dalla nascita?",
        "La repubblica nasce dalla sconfitta e firma il trattato di Versailles: per molti tedeschi è il regime dell’umiliazione. Ha nemici da due parti. A sinistra i comunisti non perdonano la repressione della rivolta spartachista del 1919. A destra militari, industriali e nazionalisti rimpiangono l’impero e vogliono un governo autoritario. I governi sono coalizioni instabili. Inoltre l’articolo 48 della Costituzione permette al presidente di governare per decreto, scavalcando il Parlamento.",
        [
          [
            "versailles",
            "Collega la debolezza alla sconfitta e al trattato di Versailles",
          ],
          [
            "nemici",
            "Dice che la repubblica aveva nemici sia a sinistra (comunisti) sia a destra (nazionalisti, militari)",
          ],
        ],
        [
          ["articolo", "Ricorda l’articolo 48 e i poteri del presidente"],
          ["spartaco", "Ricorda la repressione della rivolta spartachista"],
          ["coalizioni", "Parla di governi di coalizione instabili"],
        ]
      ),
    ],
    lesson: [
      "Nel novembre 1918 la Germania perde la guerra. Il 9 novembre l’imperatore Guglielmo II abdica e viene proclamata la repubblica. Il governo va ai socialdemocratici di Friedrich Ebert, che vogliono una democrazia parlamentare e non una rivoluzione come in Russia.",
      "Nel gennaio 1919 a Berlino insorgono gli spartachisti, i comunisti della Lega di Spartaco. Li guidano Rosa Luxemburg e Karl Liebknecht. Il governo fa reprimere la rivolta dall’esercito e dai Freikorps, reparti di volontari formati da ex soldati. Luxemburg e Liebknecht vengono uccisi.",
      "L’Assemblea costituente si riunisce nella cittadina di Weimar: da qui il nome di Repubblica di Weimar. Ebert è il primo presidente. La Costituzione dell’agosto 1919 è molto avanzata: votano anche le donne e il governo risponde al Parlamento. Ma l’articolo 48 dà al presidente poteri speciali: in caso di emergenza può governare per decreto, senza il Parlamento.",
      "Nel giugno 1919 la repubblica deve firmare il trattato di Versailles. La Germania è dichiarata responsabile della guerra. Perde l’Alsazia e la Lorena, territori a est che vanno alla Polonia e tutte le colonie. L’esercito non può superare i 100 000 uomini e la Renania è smilitarizzata. Deve pagare ai vincitori riparazioni altissime.",
      "I tedeschi non hanno potuto discutere il trattato. Lo chiamano Diktat, cioè imposizione, e «pace infame». La destra diffonde una leggenda: l’esercito non sarebbe stato sconfitto, ma tradito in patria da socialisti ed ebrei. È la leggenda della «pugnalata alla schiena».",
      "Così la repubblica nasce debole. Ha firmato il Diktat, quindi il risentimento dei tedeschi ricade su di lei. Ha nemici da due parti. Per i comunisti ha tradito la rivoluzione e represso gli spartachisti. Militari, industriali e nazionalisti rimpiangono l’impero e vogliono un governo autoritario. I governi sono coalizioni instabili tra socialdemocratici, cattolici del Centro e liberali.",
    ],
    title: "La «pace infame» e la Repubblica di Weimar",
    unit,
  }),
  topic({
    after: ["s07.weimar"],
    id: "s07.miseria",
    items: [
      recall(
        "s07.miseria.ruhr",
        "Quale regione mineraria e industriale tedesca fu occupata da Francia e Belgio nel 1923?",
        "Ruhr",
        ["la Ruhr", "bacino della Ruhr", "il bacino della Ruhr"]
      ),
      recall(
        "s07.miseria.anno",
        "In che anno l’iperinflazione tedesca tocca il punto più alto?",
        "1923"
      ),
      recall(
        "s07.miseria.iperinflazione",
        "Come si chiama un aumento dei prezzi così rapido da togliere ogni valore alla moneta?",
        "Iperinflazione",
        ["l’iperinflazione"]
      ),
      recall(
        "s07.miseria.stresemann",
        "Quale politico tedesco, cancelliere nel 1923 e poi ministro degli Esteri, fermò l’iperinflazione e riavvicinò la Germania ai vincitori?",
        "Gustav Stresemann",
        ["Stresemann"]
      ),
      recall(
        "s07.miseria.dawes",
        "Come si chiama il piano del 1924 che diede alla Germania prestiti americani e rate più leggere per le riparazioni?",
        "Piano Dawes",
        ["il piano Dawes", "Dawes"]
      ),
      recall(
        "s07.miseria.locarno",
        "In quale città svizzera la Germania firmò nel 1925 il trattato che riconosceva i suoi confini occidentali?",
        "Locarno",
        ["a Locarno"]
      ),
      explain(
        "s07.miseria.crisi",
        "Spiega la crisi del 1923 in Germania: cause e conseguenze.",
        "La Germania, impoverita dalla guerra, non riesce a pagare le riparazioni. Nel gennaio 1923 Francia e Belgio occupano per ritorsione la Ruhr, la regione delle miniere e dell’industria. Il governo tedesco ordina la resistenza passiva e stampa moneta per pagare i lavoratori fermi. Il marco perde ogni valore: è l’iperinflazione. I risparmi del ceto medio sono distrutti e chi vive di stipendio o pensione è alla fame. Molti tedeschi perdono fiducia nella repubblica.",
        [
          [
            "ruhr",
            "Dice che Francia e Belgio occupano la Ruhr perché la Germania non paga le riparazioni",
          ],
          [
            "moneta",
            "Dice che il marco perde ogni valore (iperinflazione) e i risparmi sono distrutti",
          ],
        ],
        [
          ["resistenza", "Ricorda la resistenza passiva nella Ruhr"],
          ["stampa", "Dice che lo Stato stampa moneta in grande quantità"],
          [
            "sfiducia",
            "Collega la miseria del ceto medio alla sfiducia verso la repubblica",
          ],
        ]
      ),
      explain(
        "s07.miseria.ripresa",
        "Come uscì la Germania dalla crisi del 1923 e perché la ripresa era fragile?",
        "Gustav Stresemann mette fine alla resistenza passiva e introduce una nuova moneta stabile. Nel 1924 il piano Dawes porta prestiti americani e rate più leggere per le riparazioni. Con il trattato di Locarno del 1925 la Germania riconosce i confini occidentali e nel 1926 entra nella Società delle Nazioni. L’economia riparte. Ma la ripresa dipende dal denaro americano: se i prestiti si fermano, la Germania crolla di nuovo.",
        [
          ["dawes", "Nomina il piano Dawes o i prestiti americani"],
          [
            "dipendenza",
            "Dice che la ripresa era fragile perché dipendeva dai capitali degli Stati Uniti",
          ],
        ],
        [
          ["stresemann", "Nomina Stresemann"],
          [
            "locarno",
            "Ricorda Locarno o l’ingresso nella Società delle Nazioni",
          ],
          ["moneta", "Ricorda la nuova moneta stabile"],
        ]
      ),
    ],
    lesson: [
      "Dopo la guerra l’economia tedesca è in ginocchio. I reduci non trovano lavoro. Nel 1921 i vincitori fissano le riparazioni a 132 miliardi di marchi-oro, una somma enorme. Per pagare, lo Stato stampa sempre più moneta e i prezzi salgono.",
      "Quando la Germania ritarda i pagamenti, Francia e Belgio reagiscono. Nel gennaio 1923 le loro truppe occupano la Ruhr, la regione delle miniere di carbone e delle acciaierie. Il governo tedesco ordina la resistenza passiva: operai e impiegati smettono di lavorare per gli occupanti.",
      "Lo Stato paga gli scioperanti stampando altra moneta. Il marco perde ogni valore: è l’iperinflazione del 1923. Un chilo di pane arriva a costare miliardi di marchi. Le banconote servono per accendere la stufa e si torna al baratto.",
      "I risparmi di una vita spariscono. Chi vive di stipendio o di pensione è alla fame. Il ceto medio, rovinato, perde fiducia nella repubblica. È la «Germania nella miseria» in cui crescono i movimenti estremisti.",
      "Nell’agosto 1923 diventa cancelliere Gustav Stresemann. Mette fine alla resistenza passiva e introduce una nuova moneta stabile, il Rentenmark. Nel 1924 il piano Dawes, dal nome di un finanziere americano, porta prestiti dagli Stati Uniti e rate più leggere per le riparazioni.",
      "Come ministro degli Esteri Stresemann riavvicina la Germania ai vincitori. Nel 1925 firma il trattato di Locarno, che riconosce i confini occidentali. Nel 1926 la Germania entra nella Società delle Nazioni. Dal 1924 al 1929 il paese vive anni di ripresa. Ma la ripresa è fragile, perché dipende dai prestiti americani. Se i prestiti si fermano, l’economia tedesca crolla di nuovo.",
    ],
    title: "La Germania nella miseria: la Ruhr e l’iperinflazione",
    unit,
  }),
  topic({
    after: ["s07.miseria"],
    id: "s07.hitler",
    items: [
      recall(
        "s07.hitler.paese",
        "In quale paese era nato Adolf Hitler?",
        "Austria",
        [
          "in Austria",
          "l’Austria",
          "Impero austro-ungarico",
          "Impero austroungarico",
          "Austria-Ungheria",
        ]
      ),
      recall(
        "s07.hitler.sa",
        "Con quale sigla sono note le Squadre d’assalto naziste, dette anche camicie brune?",
        "SA",
        ["le SA"]
      ),
      recall(
        "s07.hitler.putsch",
        "In quale città Hitler tentò un colpo di Stato nel novembre 1923?",
        "Monaco",
        ["Monaco di Baviera", "a Monaco", "a Monaco di Baviera"]
      ),
      recall(
        "s07.hitler.libro",
        "Come si intitola il libro che Hitler scrisse in carcere dopo il colpo di Stato fallito?",
        "Mein Kampf",
        ["il Mein Kampf", "La mia battaglia"]
      ),
      recall(
        "s07.hitler.spazio",
        "Con quale espressione Hitler indicava i territori dell’Europa orientale che la Germania doveva conquistare?",
        "Spazio vitale",
        ["lo spazio vitale", "Lebensraum", "il Lebensraum"]
      ),
      recall(
        "s07.hitler.razza",
        "Come chiamavano i nazisti la presunta razza superiore a cui sarebbero appartenuti i tedeschi?",
        "Razza ariana",
        ["la razza ariana", "ariana", "ariani", "gli ariani"]
      ),
      recall(
        "s07.hitler.antisemitismo",
        "Come si chiama l’odio contro gli ebrei, che è al centro del programma di Hitler?",
        "Antisemitismo",
        ["l’antisemitismo"]
      ),
      explain(
        "s07.hitler.programma",
        "Qual è il programma politico che Hitler espone nel Mein Kampf?",
        "Hitler vuole cancellare il trattato di Versailles, riarmare la Germania e riunire tutti i tedeschi in un solo Stato. Alla base c’è il razzismo: la razza ariana, a cui apparterrebbero i tedeschi, sarebbe superiore alle altre. Gli ebrei sono indicati come il nemico, colpevoli della sconfitta e della crisi: è l’antisemitismo. Altri nemici sono i comunisti e i popoli slavi. La Germania deve conquistare a est, a danno degli slavi, il suo spazio vitale. La democrazia va sostituita con lo Stato di un capo unico.",
        [
          [
            "razzismo",
            "Dice che il programma si fonda sul razzismo e sull’antisemitismo",
          ],
          [
            "espansione",
            "Nomina lo spazio vitale a est o la riunione di tutti i tedeschi in un grande Stato",
          ],
        ],
        [
          [
            "versailles",
            "Ricorda il rifiuto del trattato di Versailles e il riarmo",
          ],
          [
            "capo",
            "Ricorda il rifiuto della democrazia e l’idea del capo unico",
          ],
          [
            "nemici",
            "Ricorda che anche comunisti e slavi sono indicati come nemici",
          ],
        ]
      ),
      explain(
        "s07.hitler.monaco",
        "Che cosa fu il putsch di Monaco e quale lezione ne trasse Hitler?",
        "Nel novembre 1923, nel pieno della crisi della Ruhr e dell’iperinflazione, Hitler tenta a Monaco un colpo di Stato, sul modello della marcia su Roma. La polizia lo ferma e Hitler è arrestato. La condanna è leggera: cinque anni, ma ne sconta solo nove mesi, e in carcere scrive il Mein Kampf. Il processo lo rende famoso in tutta la Germania. Hitler capisce che il potere va conquistato per via legale, con i voti, senza rinunciare alla violenza delle SA.",
        [
          [
            "fallimento",
            "Dice che fu un colpo di Stato fallito, a Monaco nel 1923",
          ],
          [
            "legale",
            "Dice che Hitler decise poi di arrivare al potere per via legale, con le elezioni",
          ],
        ],
        [
          ["modello", "Ricorda il modello della marcia su Roma di Mussolini"],
          ["pena", "Ricorda la pena leggera o la notorietà data dal processo"],
          ["libro", "Ricorda che in carcere Hitler scrive il Mein Kampf"],
        ]
      ),
    ],
    lesson: [
      "Adolf Hitler nasce in Austria nel 1889. Si trasferisce a Monaco di Baviera e combatte nella Grande Guerra come volontario nell’esercito tedesco. Vive la sconfitta del 1918 come un tradimento. Dopo la guerra entra in politica nei gruppi di estrema destra di Monaco.",
      "Nel 1920 nasce a Monaco il Partito nazionalsocialista tedesco dei lavoratori, detto nazista. Hitler ne diventa il capo nel 1921. Il simbolo è la svastica, o croce uncinata. Il partito ha squadre armate, le SA (Squadre d’assalto) o camicie brune. Imitano le camicie nere di Mussolini. Tra i loro capi c’è Ernst Röhm.",
      "L’8 e il 9 novembre 1923, in piena crisi, Hitler tenta a Monaco un putsch, cioè un colpo di Stato. Con lui c’è il generale Ludendorff. Vuole ripetere la marcia su Roma. La polizia lo ferma. Hitler è condannato a cinque anni, ma resta in carcere solo nove mesi. Il processo però lo rende famoso in tutta la Germania.",
      "In carcere scrive il Mein Kampf («La mia battaglia»), pubblicato nel 1925-1926. Il libro contiene il suo programma. La Germania deve stracciare il trattato di Versailles, riarmarsi e riunire tutti i tedeschi in un solo grande Stato.",
      "Al centro c’è il razzismo. Per Hitler le razze non sono uguali: la razza superiore è quella ariana, e i tedeschi ne sono i più puri. Gli ebrei sono il nemico: Hitler li accusa della sconfitta e della miseria. Questo odio per gli ebrei si chiama antisemitismo. Hitler offre così un colpevole a chi ha perso tutto. Altri nemici sono i comunisti e i popoli slavi.",
      "La Germania ha bisogno di uno «spazio vitale» (Lebensraum): terre da conquistare a est, a danno degli slavi. La democrazia va abolita: il popolo deve obbedire a un solo capo. Dopo il putsch fallito Hitler cambia metodo. Punta al potere per via legale, con i voti, senza rinunciare alla violenza delle SA.",
    ],
    title: "Hitler, il Partito nazista e il Mein Kampf",
    unit,
  }),
  topic({
    after: ["s07.hitler"],
    id: "s07.cancelliere",
    items: [
      recall(
        "s07.cancelliere.anno",
        "In che anno Hitler diventa cancelliere?",
        "1933"
      ),
      recall(
        "s07.cancelliere.hindenburg",
        "Quale presidente della Repubblica nominò Hitler cancelliere?",
        "Paul von Hindenburg",
        [
          "Hindenburg",
          "von Hindenburg",
          "Paul Hindenburg",
          "il maresciallo Hindenburg",
          "maresciallo Hindenburg",
          "il maresciallo von Hindenburg",
          "il presidente Hindenburg",
        ]
      ),
      recall(
        "s07.cancelliere.disoccupati",
        "Circa quanti milioni di disoccupati ha la Germania al culmine della crisi, tra il 1932 e il 1933?",
        "6 milioni",
        [
          "6",
          "sei",
          "sei milioni",
          "circa 6 milioni",
          "circa sei milioni",
          "oltre 6 milioni",
          "6 milioni di disoccupati",
          "sei milioni di disoccupati",
          "6 000 000",
          "6000000",
        ]
      ),
      recall(
        "s07.cancelliere.primo",
        "In che anno il Partito nazista diventa il primo partito tedesco, con il 37% dei voti?",
        "1932"
      ),
      recall(
        "s07.cancelliere.crisi",
        "In che anno crolla la Borsa di Wall Street, dando inizio alla crisi che travolge la Germania?",
        "1929"
      ),
      explain(
        "s07.cancelliere.ascesa",
        "Perché la crisi del 1929 portò Hitler al potere?",
        "La ripresa tedesca dipendeva dai prestiti americani. Dopo il crollo di Wall Street i capitali vengono ritirati: le fabbriche chiudono e i disoccupati arrivano a 6 milioni. I governi tagliano spese e salari e non risolvono nulla. Operai senza lavoro e ceto medio impoverito si rivolgono ai partiti estremi. Hitler promette lavoro, ordine e la fine di Versailles, e indica dei colpevoli. I nazisti passano dal 2,6% del 1928 al 37% del 1932 e nel gennaio 1933 Hindenburg, spinto dai conservatori, nomina Hitler cancelliere.",
        [
          [
            "disoccupazione",
            "Dice che la crisi causa una disoccupazione di massa e la sfiducia nei partiti democratici",
          ],
          [
            "voti",
            "Dice che i voti nazisti crescono fino a fare del partito il primo della Germania",
          ],
        ],
        [
          ["prestiti", "Ricorda il ritiro dei capitali americani"],
          [
            "promesse",
            "Ricorda le promesse di Hitler: lavoro, ordine, fine di Versailles",
          ],
          [
            "nomina",
            "Ricorda la nomina a cancelliere da parte di Hindenburg nel 1933",
          ],
        ]
      ),
      explain(
        "s07.cancelliere.legale",
        "Hitler prese il potere con un colpo di Stato? Spiega come divenne cancelliere.",
        "No. Hitler arriva al governo in modo formalmente legale. Il suo partito è il primo alle elezioni del 1932, anche se non ha la maggioranza assoluta. Il Parlamento è paralizzato e i governi durano poco. Industriali, militari e politici conservatori convincono il presidente Hindenburg a nominarlo cancelliere, il 30 gennaio 1933. Pensano di poterlo controllare e di usarlo contro i comunisti. Intanto però le SA usano la violenza nelle strade contro gli avversari.",
        [
          [
            "legale",
            "Dice che Hitler è nominato cancelliere dal presidente, in modo legale, dopo i successi elettorali",
          ],
          [
            "conservatori",
            "Dice che i conservatori lo appoggiano pensando di poterlo controllare",
          ],
        ],
        [
          [
            "maggioranza",
            "Precisa che i nazisti non avevano la maggioranza assoluta",
          ],
          ["violenza", "Ricorda la violenza delle SA"],
          ["data", "Ricorda la data: 30 gennaio 1933"],
        ]
      ),
    ],
    lesson: [
      "Negli anni di Stresemann i nazisti contano poco: nel 1928 hanno il 2,6% dei voti. Dal 1925 il presidente della Repubblica è il vecchio maresciallo Paul von Hindenburg, eroe di guerra e monarchico.",
      "Tutto cambia con la crisi del 1929. Dopo il crollo di Wall Street gli americani ritirano i loro prestiti. Le fabbriche tedesche chiudono. I disoccupati sono circa 2 milioni nel 1929 e circa 6 milioni tra il 1932 e il 1933.",
      "Il cancelliere Brüning taglia le spese dello Stato e i salari. La crisi peggiora. Non ha una maggioranza in Parlamento e governa con i decreti del presidente, grazie all’articolo 48. La democrazia è già svuotata.",
      "Chi ha perso il lavoro o i risparmi vota per i partiti estremi: comunisti e nazisti. Hitler promette lavoro, ordine e la fine di Versailles. Dà la colpa della crisi agli ebrei, ai comunisti e ai partiti di Weimar. Nel 1930 i nazisti sono il secondo partito. Nel luglio 1932 sono il primo, con il 37% dei voti.",
      "Nel 1932 Hitler si candida anche a presidente, ma vince ancora Hindenburg. Il paese però è ingovernabile. Nelle strade le SA si scontrano ogni giorno con i comunisti. Industriali, militari e conservatori temono la rivoluzione e pensano di poter usare Hitler.",
      "Il 30 gennaio 1933 Hindenburg nomina Hitler cancelliere, cioè capo del governo. È un governo di coalizione con i conservatori, convinti di tenerlo sotto controllo. Hitler arriva così al potere in modo legale. Non ha ancora la maggioranza assoluta.",
    ],
    title: "Dalla crisi del 1929 a Hitler cancelliere",
    unit,
  }),
  topic({
    after: ["s07.cancelliere"],
    id: "s07.reichstag",
    items: [
      recall(
        "s07.reichstag.nome",
        "Come si chiama il Parlamento tedesco, il cui palazzo a Berlino fu incendiato il 27 febbraio 1933?",
        "Reichstag",
        ["il Reichstag"]
      ),
      recall(
        "s07.reichstag.colpevoli",
        "Quale partito fu accusato dai nazisti dell’incendio del Reichstag?",
        "Partito comunista",
        [
          "il Partito comunista",
          "comunisti",
          "i comunisti",
          "Partito comunista tedesco",
          "il Partito comunista tedesco",
          "KPD",
          "la KPD",
        ]
      ),
      recall(
        "s07.reichstag.pieni-poteri",
        "Come si chiama la legge del marzo 1933 che trasferì al governo di Hitler il potere di fare le leggi?",
        "Legge dei pieni poteri",
        [
          "la legge dei pieni poteri",
          "pieni poteri",
          "legge sui pieni poteri",
          "la legge sui pieni poteri",
          "legge delega",
          "decreto dei pieni poteri",
          "il decreto dei pieni poteri",
        ]
      ),
      recall(
        "s07.reichstag.termine",
        "Con quale termine, accanto ad «allineamento», si indica il processo che dal 1933 rende nazista tutto lo Stato e la società tedesca?",
        "Nazificazione",
        [
          "la nazificazione",
          "nazificazione della Germania",
          "la nazificazione della Germania",
          "Gleichschaltung",
        ]
      ),
      recall(
        "s07.reichstag.contrari",
        "Quale partito fu il solo a votare contro la legge dei pieni poteri?",
        "Partito socialdemocratico",
        [
          "il Partito socialdemocratico",
          "socialdemocratici",
          "i socialdemocratici",
          "Partito socialdemocratico tedesco",
          "il Partito socialdemocratico tedesco",
          "SPD",
          "la SPD",
          "socialisti",
          "i socialisti",
        ]
      ),
      recall(
        "s07.reichstag.dachau",
        "Come si chiama il primo campo di concentramento nazista, aperto nel 1933 vicino a Monaco?",
        "Dachau",
        ["a Dachau"]
      ),
      recall(
        "s07.reichstag.libri",
        "In che anno avvenne il rogo dei libri organizzato dai nazisti?",
        "1933"
      ),
      explain(
        "s07.reichstag.incendio",
        "Che cosa accadde dopo l’incendio del Reichstag e perché fu decisivo?",
        "La sera del 27 febbraio 1933 il palazzo del Parlamento brucia. Viene arrestato un comunista olandese e i nazisti accusano i comunisti di preparare una rivoluzione. Il giorno dopo un decreto d’emergenza, firmato da Hindenburg, sospende le libertà di stampa, di parola, di riunione e di associazione. La polizia può arrestare senza limiti: migliaia di oppositori finiscono in carcere. È decisivo perché da quel momento le garanzie della Costituzione non valgono più, e non torneranno.",
        [
          [
            "accusa",
            "Dice che i nazisti accusarono i comunisti e ne approfittarono per colpire gli oppositori",
          ],
          [
            "liberta",
            "Dice che un decreto d’emergenza sospese le libertà fondamentali",
          ],
        ],
        [
          ["data", "Colloca l’incendio nel febbraio 1933"],
          ["arresti", "Ricorda gli arresti di massa degli oppositori"],
          ["hindenburg", "Ricorda che il decreto fu firmato da Hindenburg"],
        ]
      ),
      explain(
        "s07.reichstag.nazificazione",
        "Spiega come, nel 1933, Hitler trasformò la Germania in una dittatura a partito unico.",
        "Dopo il decreto d’emergenza Hitler fa nuove elezioni e a marzo ottiene dal Parlamento la legge dei pieni poteri: il governo può fare le leggi da solo. Solo i socialdemocratici votano contro; i comunisti sono già stati arrestati. Poi comincia la nazificazione, o «allineamento»: sindacati sciolti, partiti vietati, giornali e radio controllati, funzionari non graditi licenziati, autonomia delle regioni cancellata. A luglio il Partito nazista è l’unico partito ammesso. Per gli oppositori si aprono i primi campi di concentramento.",
        [
          [
            "poteri",
            "Nomina la legge dei pieni poteri, che dà al governo il potere legislativo",
          ],
          [
            "unico",
            "Dice che partiti e sindacati sono soppressi e resta solo il Partito nazista",
          ],
        ],
        [
          ["stampa", "Ricorda il controllo di stampa, radio e cultura"],
          [
            "campi",
            "Ricorda i primi campi di concentramento per gli oppositori",
          ],
          ["termine", "Usa il termine nazificazione o allineamento"],
        ]
      ),
    ],
    lesson: [
      "Appena cancelliere, Hitler fa indire nuove elezioni per il 5 marzo 1933. Pochi giorni prima, la sera del 27 febbraio, il Reichstag va a fuoco. È il palazzo del Parlamento, a Berlino. Sul posto viene arrestato un comunista olandese, Marinus van der Lubbe.",
      "I nazisti accusano subito i comunisti: dicono che l’incendio è il segnale di una rivoluzione. Il giorno dopo Hindenburg firma un decreto d’emergenza. Sono le «leggi eccezionali». Sospendono le libertà di stampa, di parola, di riunione e di associazione. La polizia può arrestare chiunque. Migliaia di comunisti e socialisti finiscono in carcere.",
      "Si vota in un clima di terrore. I nazisti ottengono il 44% dei voti: molti, ma non la maggioranza assoluta. Hitler fa allora arrestare i deputati comunisti. Il 23 marzo il Parlamento approva la legge dei pieni poteri: il governo può fare le leggi da solo. Votano contro solo i socialdemocratici. Il Parlamento non conta più.",
      "Comincia la nazificazione della Germania, detta «allineamento»: ogni parte dello Stato e della società deve diventare nazista. I sindacati sono sciolti e lo sciopero è vietato. I partiti sono soppressi: dal luglio 1933 è ammesso solo il Partito nazista. Le regioni perdono la loro autonomia. I funzionari ebrei o non graditi sono licenziati.",
      "Giornali, radio, scuola e cultura passano sotto il controllo del partito. Il 10 maggio 1933 a Berlino e in altre città gli studenti nazisti bruciano in piazza migliaia di libri di autori ebrei, socialisti o pacifisti. È il rogo dei libri.",
      "Per gli oppositori nascono i primi campi di concentramento, detti Lager. Il primo è Dachau, vicino a Monaco, aperto nel 1933. In pochi mesi la Repubblica di Weimar è finita: la Germania è una dittatura.",
    ],
    title: "L’incendio del Reichstag e la nazificazione della Germania",
    unit,
  }),
  topic({
    after: ["s07.reichstag"],
    id: "s07.reich",
    items: [
      recall(
        "s07.reich.notte",
        "Come è chiamata la notte del 30 giugno 1934 in cui Hitler fece uccidere i capi delle SA?",
        "Notte dei lunghi coltelli",
        ["la notte dei lunghi coltelli"]
      ),
      recall(
        "s07.reich.rohm",
        "Come si chiamava il capo delle SA ucciso nel 1934 per ordine di Hitler?",
        "Ernst Röhm",
        ["Röhm", "Rohm", "Ernst Rohm", "Roehm", "Ernst Roehm"]
      ),
      recall(
        "s07.reich.fuhrer",
        "Quale titolo, che significa «guida», prende Hitler nel 1934?",
        "Führer",
        ["Fuhrer", "il Führer", "il Fuhrer", "Fuehrer"]
      ),
      recall(
        "s07.reich.anno",
        "In che anno muore Hindenburg e Hitler diventa anche capo dello Stato?",
        "1934"
      ),
      recall(
        "s07.reich.himmler",
        "Chi era il capo delle SS?",
        "Heinrich Himmler",
        ["Himmler"]
      ),
      recall(
        "s07.reich.gestapo",
        "Come si chiamava la polizia segreta di Stato nazista?",
        "Gestapo",
        ["la Gestapo"]
      ),
      recall(
        "s07.reich.nome",
        "Con quale nome, che significa «terzo impero», è chiamata la Germania di Hitler?",
        "Terzo Reich",
        ["il Terzo Reich", "III Reich", "il III Reich", "3 Reich"]
      ),
      explain(
        "s07.reich.coltelli",
        "Che cosa fu la notte dei lunghi coltelli e perché Hitler la volle?",
        "Il 30 giugno 1934 Hitler fa uccidere dalle SS Ernst Röhm e i principali capi delle SA, insieme ad altri avversari. Le SA erano state utili per conquistare il potere, ma ora sono un problema. Röhm chiede una «seconda rivoluzione» contro i ricchi e vuole che le SA diventino il nuovo esercito. Questo spaventa i generali e gli industriali. Eliminando le SA, Hitler si assicura l’appoggio dell’esercito e delle classi dirigenti. Mostra anche che nessuno, neppure nel partito, è al sicuro.",
        [
          [
            "fatto",
            "Dice che Hitler fece uccidere Röhm e i capi delle SA nel 1934",
          ],
          [
            "esercito",
            "Spiega lo scopo: ottenere l’appoggio dell’esercito e delle classi dirigenti",
          ],
        ],
        [
          ["ss", "Dice che la strage fu compiuta dalle SS"],
          [
            "rivoluzione",
            "Ricorda le richieste di Röhm: seconda rivoluzione, esercito popolare",
          ],
          [
            "paura",
            "Dice che il massacro eliminò ogni opposizione interna al partito",
          ],
        ]
      ),
      explain(
        "s07.reich.terrore",
        "Con quali strumenti Hitler instaurò il terrore in Germania?",
        "Il terrore si fonda su tre strumenti. Le SS di Himmler, corpo scelto fedele solo a Hitler. La Gestapo, la polizia segreta, che arresta, tortura e uccide senza rispondere ai giudici. I campi di concentramento, gestiti dalle SS, dove sono chiusi senza processo oppositori politici e poi ebrei, zingari, omosessuali, testimoni di Geova. Il cittadino non ha più diritti davanti allo Stato. Le spie e le denunce dei vicini fanno sì che nessuno osi parlare.",
        [
          ["polizia", "Nomina le SS o la Gestapo"],
          [
            "campi",
            "Nomina i campi di concentramento, dove si finiva senza processo",
          ],
        ],
        [
          [
            "diritti",
            "Dice che il cittadino non ha più diritti né protezione dei giudici",
          ],
          [
            "categorie",
            "Indica chi veniva internato, oltre agli oppositori politici",
          ],
          ["himmler", "Nomina Himmler"],
        ]
      ),
    ],
    lesson: [
      "Nel 1934 a Hitler restano due ostacoli: le SA e il presidente Hindenburg. Le SA sono ormai milioni. Il loro capo, Ernst Röhm, vuole una «seconda rivoluzione» contro i ricchi. Vuole anche che le SA diventino il nuovo esercito tedesco. Generali e industriali sono allarmati.",
      "Hitler sceglie l’esercito, perché gli serve l’appoggio dei generali e degli industriali. Nella notte del 30 giugno 1934 fa uccidere Röhm e i capi delle SA, e con loro altri avversari. È la «notte dei lunghi coltelli». A eseguire gli omicidi sono le SS. Da allora nessuno, neppure nel partito, osa più opporsi a Hitler.",
      "Il 2 agosto 1934 muore Hindenburg. Hitler unisce le cariche di cancelliere e di capo dello Stato e comanda le forze armate. Prende il titolo di Führer, cioè «guida». I soldati giurano fedeltà a lui in persona. Nasce il Terzo Reich, il «terzo impero», dopo quello medievale e quello del 1871.",
      "Il Terzo Reich è uno Stato totalitario. C’è un solo partito e un solo capo, che decide tutto. Lo slogan è: «Un popolo, un impero, una guida». Il cittadino non ha diritti davanti allo Stato.",
      "Hitler governa con il terrore. Le SS («squadre di protezione»), nate come sua guardia personale, sono guidate da Heinrich Himmler. La Gestapo è la polizia segreta di Stato, creata nel 1933. Arresta, tortura e uccide senza rispondere ai giudici. Dal 1934 anche la Gestapo è agli ordini di Himmler.",
      "Le SS gestiscono i campi di concentramento. Vi finiscono senza processo comunisti, socialisti e sindacalisti. Poi anche ebrei, zingari, omosessuali, testimoni di Geova. Basta una denuncia per essere arrestati. La paura fa tacere quasi tutti.",
    ],
    title: "Nasce il Terzo Reich: il Führer e il terrore",
    unit,
  }),
  topic({
    after: ["s07.reich"],
    id: "s07.economia",
    items: [
      recall(
        "s07.economia.schacht",
        "Quale ministro dell’Economia guidò il rilancio dell’economia tedesca dal 1934?",
        "Hjalmar Schacht",
        ["Schacht"]
      ),
      recall(
        "s07.economia.autostrade",
        "Quale grande rete di strade, simbolo dei lavori pubblici nazisti, fu costruita per dare lavoro ai disoccupati?",
        "Autostrade",
        [
          "le autostrade",
          "rete autostradale",
          "la rete autostradale",
          "autostrada",
          "autostrade tedesche",
          "le autostrade tedesche",
          "Autobahn",
        ]
      ),
      recall(
        "s07.economia.volkswagen",
        "Quale fabbrica di automobili, il cui nome significa «auto del popolo», nasce per volontà di Hitler?",
        "Volkswagen",
        ["la Volkswagen"]
      ),
      explain(
        "s07.economia.politica",
        "Spiega la politica economica del nazismo e i suoi risultati.",
        "Lo Stato dirige l’economia senza abolire la proprietà privata. Finanzia grandi lavori pubblici, come le autostrade, che danno lavoro a milioni di disoccupati. Protegge il mercato interno e punta a dipendere il meno possibile dall’estero. Soprattutto avvia il riarmo: le commesse militari diventano il motore dell’industria e favoriscono i grandi gruppi. I disoccupati, 6 milioni nel 1933, quasi scompaiono entro il 1938. Il prezzo è alto: sindacati sciolti, sciopero vietato, salari bloccati e un’economia costruita per la guerra.",
        [
          [
            "lavori",
            "Nomina i lavori pubblici o il riarmo come motori della ripresa",
          ],
          [
            "disoccupazione",
            "Dice che la disoccupazione crolla fino quasi a sparire",
          ],
        ],
        [
          [
            "dirigismo",
            "Dice che lo Stato dirige l’economia e favorisce la grande industria",
          ],
          [
            "lavoratori",
            "Ricorda il prezzo per i lavoratori: niente sindacati, niente sciopero, salari bloccati",
          ],
          ["guerra", "Dice che l’economia è orientata alla guerra"],
        ]
      ),
    ],
    lesson: [
      "Nel 1933 la Germania ha 6 milioni di disoccupati. Hitler ha promesso lavoro, e su questo si gioca il consenso. Lo Stato prende la guida dell’economia, ma lascia le fabbriche ai proprietari. Dal 1934 il piano è affidato al ministro dell’Economia Hjalmar Schacht.",
      "La prima mossa sono i lavori pubblici: autostrade, piazze, grandi edifici, case. Milioni di uomini tornano a lavorare. Il regime protegge il mercato interno con i dazi, perché vuole dipendere il meno possibile dall’estero. Compra materie prime dai paesi balcanici e vende loro prodotti finiti.",
      "La spinta più forte viene dal riarmo, vietato da Versailles. Dal 1936 le commesse di armi sono al centro della produzione. Ci guadagnano soprattutto i grandi gruppi industriali. Nel 1938 la disoccupazione è quasi scomparsa. Ma è un’economia costruita per la guerra.",
      "I lavoratori pagano un prezzo. Non ci sono più sindacati né diritto di sciopero, e i salari sono bloccati. Operai e padroni sono riuniti nel Fronte tedesco del lavoro, controllato dal partito. Alla fine degli anni Trenta Hitler fa nascere la Volkswagen, l’«auto del popolo»: una fabbrica di automobili a basso prezzo.",
    ],
    title: "La politica economica del nazismo",
    unit,
  }),
  topic({
    after: ["s07.economia"],
    id: "s07.consenso",
    items: [
      recall(
        "s07.economia.goebbels",
        "Chi era il ministro della Propaganda del Terzo Reich?",
        "Joseph Goebbels",
        ["Goebbels", "Josef Goebbels", "Paul Joseph Goebbels"]
      ),
      recall(
        "s07.economia.gioventu",
        "Come si chiamava l’organizzazione nazista che inquadrava i ragazzi tedeschi?",
        "Gioventù hitleriana",
        [
          "la Gioventù hitleriana",
          "Hitlerjugend",
          "la Hitlerjugend",
          "Hitler-Jugend",
          "la Hitler-Jugend",
        ]
      ),
      recall(
        "s07.economia.olimpiadi",
        "In quale città si tennero le Olimpiadi del 1936, usate dal regime come vetrina?",
        "Berlino",
        ["a Berlino"]
      ),
      explain(
        "s07.economia.consenso",
        "Come ottenne il nazismo il consenso dei tedeschi?",
        "Il consenso non nasce solo dalla paura. Il regime dà lavoro e sicurezza dopo anni di miseria. Restituisce orgoglio nazionale: il riarmo cancella l’umiliazione di Versailles. La propaganda di Goebbels controlla radio, cinema, stampa e organizza grandi adunate che esaltano il Führer. I giovani sono educati nella Gioventù hitleriana. I lavoratori sono inquadrati nel Fronte tedesco del lavoro, che offre anche gite, sport e vacanze. Chi non è d’accordo tace, perché il dissenso porta nei campi.",
        [
          [
            "lavoro",
            "Dice che il lavoro ritrovato e la ripresa economica diedero consenso",
          ],
          [
            "propaganda",
            "Nomina la propaganda o l’inquadramento della società (giovani, lavoratori)",
          ],
        ],
        [
          [
            "orgoglio",
            "Ricorda l’orgoglio nazionale e la rivincita su Versailles",
          ],
          ["goebbels", "Nomina Goebbels o il culto del Führer"],
          ["paura", "Ricorda che il consenso convive con la repressione"],
        ]
      ),
    ],
    lesson: [
      "Il regime nazista non si regge solo sul terrore: molti tedeschi lo appoggiano davvero. La prima ragione è il lavoro. La ripresa economica fa quasi sparire la disoccupazione e dà sicurezza dopo anni di miseria. I lavoratori sono inquadrati nel Fronte tedesco del lavoro, che ha preso il posto dei sindacati. Il Fronte organizza anche il tempo libero: gite, sport, vacanze a basso costo.",
      "Il consenso è costruito anche dalla propaganda. La dirige Joseph Goebbels, ministro della Propaganda. Controlla radio, cinema, giornali, arte. Le grandi adunate di Norimberga e le Olimpiadi di Berlino del 1936 mostrano una Germania forte e unita attorno al Führer.",
      "I giovani sono inquadrati fin da bambini nella Gioventù hitleriana, dove imparano obbedienza e razzismo. Così il regime si prepara una generazione fedele.",
      "Il riarmo dà ai tedeschi orgoglio nazionale: è la rivincita su Versailles. Lavoro, orgoglio e propaganda danno a Hitler un consenso reale e largo. Ma il consenso convive con la repressione. Chi non è d’accordo tace per paura, perché il dissenso porta nei campi di concentramento.",
    ],
    title: "Il consenso: propaganda e inquadramento della società",
    unit,
  }),
  topic({
    after: ["s07.reich"],
    id: "s07.chiese",
    items: [
      recall(
        "s07.chiese.concordato",
        "In che anno la Santa Sede firmò un concordato con la Germania di Hitler?",
        "1933"
      ),
      recall(
        "s07.chiese.papa",
        "Quale papa condannò il nazismo con un’enciclica nel 1937?",
        "Pio XI",
        ["papa Pio XI", "Pio undicesimo", "papa Pio undicesimo", "Pio 11"]
      ),
      recall(
        "s07.chiese.enciclica",
        "Come si intitola l’enciclica del 1937, scritta in tedesco, che condanna il nazismo?",
        "Mit brennender Sorge",
        [
          "la Mit brennender Sorge",
          "Con viva preoccupazione",
          "Con bruciante preoccupazione",
          "Con cocente preoccupazione",
          "Con ardente preoccupazione",
          "Con viva ansia",
        ]
      ),
      recall(
        "s07.chiese.centro",
        "Come si chiamava il partito dei cattolici tedeschi, sciolto nel 1933?",
        "Centro",
        [
          "il Centro",
          "Zentrum",
          "lo Zentrum",
          "Partito del Centro",
          "il Partito del Centro",
          "Partito di Centro",
          "il Partito di Centro",
          "Centro cattolico",
          "il Centro cattolico",
        ]
      ),
      recall(
        "s07.chiese.confessante",
        "Come si chiama il movimento protestante che si oppose al controllo nazista sulla Chiesa evangelica?",
        "Chiesa confessante",
        ["la Chiesa confessante"]
      ),
      recall(
        "s07.chiese.niemoller",
        "Quale pastore protestante, tra i fondatori della Chiesa confessante, fu arrestato nel 1937 e chiuso in un campo di concentramento?",
        "Martin Niemöller",
        [
          "Niemöller",
          "Niemoller",
          "Martin Niemoller",
          "Niemoeller",
          "Martin Niemoeller",
        ]
      ),
      explain(
        "s07.chiese.atteggiamento",
        "Quale fu l’atteggiamento delle Chiese cristiane verso il nazismo?",
        "All’inizio le Chiese sottovalutano il nazismo e cercano un accordo. Nel 1933 la Santa Sede firma un concordato: il regime promette libertà di culto e rispetto delle scuole e delle associazioni cattoliche, la Chiesa rinuncia all’attività politica e il partito del Centro si scioglie. Hitler non rispetta i patti, e nel 1937 Pio XI lo denuncia con l’enciclica Mit brennender Sorge. Tra i protestanti il regime impone un «vescovo del Reich» fedele a Hitler. Una minoranza reagisce con la Chiesa confessante del pastore Niemöller, che finisce in un campo. Nel complesso l’opposizione delle Chiese fu limitata.",
        [
          [
            "accordo",
            "Dice che all’inizio le Chiese cercarono un accordo, per esempio con il concordato del 1933",
          ],
          [
            "opposizione",
            "Dice che in seguito ci furono condanne o opposizioni: l’enciclica del 1937 o la Chiesa confessante",
          ],
        ],
        [
          ["limiti", "Dice che l’opposizione fu limitata o di minoranza"],
          [
            "protestanti",
            "Distingue la situazione dei protestanti da quella dei cattolici",
          ],
          ["centro", "Ricorda lo scioglimento del partito del Centro"],
          ["violazioni", "Dice che Hitler non rispettò il concordato"],
        ]
      ),
    ],
    lesson: [
      "Il nazismo esalta la razza, la forza e il culto del capo. Sono idee opposte al messaggio cristiano di fratellanza e di aiuto ai deboli. Eppure all’inizio le Chiese tedesche sottovalutano il pericolo e cercano un accordo con il regime.",
      "Il 20 luglio 1933 la Santa Sede firma un concordato con la Germania. Un concordato è un accordo tra la Chiesa e uno Stato. Il regime promette libertà di culto e rispetto per scuole e associazioni cattoliche. In cambio il clero resta fuori dalla politica. Il Centro, il partito dei cattolici, si scioglie.",
      "Per Hitler è un successo: il suo governo ottiene un riconoscimento internazionale. Ma non rispetta i patti. Limita le scuole cattoliche, scioglie le associazioni giovanili e perseguita i sacerdoti che protestano.",
      "Il 14 marzo 1937 papa Pio XI risponde con l’enciclica Mit brennender Sorge («Con viva preoccupazione»). È scritta in tedesco e viene letta nelle chiese della Germania. Denuncia le violazioni del concordato e condanna il culto della razza, dello Stato e del Führer.",
      "Anche tra i protestanti molti accettano il regime. Hitler vuole una sola Chiesa evangelica ai suoi ordini e le mette a capo un «vescovo del Reich», il pastore Ludwig Müller. Una minoranza rifiuta e fonda la Chiesa confessante. Uno dei fondatori, il pastore Martin Niemöller, è arrestato nel 1937 e chiuso in un campo di concentramento.",
      "Nel complesso le Chiese difendono soprattutto la propria autonomia. Singoli sacerdoti e pastori si oppongono con coraggio, ma manca una protesta forte e comune contro il regime e contro la persecuzione degli ebrei.",
    ],
    title: "L’atteggiamento delle Chiese",
    unit,
  }),
  topic({
    after: ["s07.hitler", "s07.reich"],
    id: "s07.ebrei",
    items: [
      recall(
        "s07.ebrei.norimberga",
        "In che anno furono approvate le leggi di Norimberga?",
        "1935"
      ),
      recall(
        "s07.ebrei.cittadinanza",
        "Quale diritto fondamentale, che lega una persona al proprio Stato, le leggi di Norimberga tolsero agli ebrei tedeschi?",
        "Cittadinanza",
        [
          "la cittadinanza",
          "cittadinanza tedesca",
          "la cittadinanza tedesca",
          "diritto di cittadinanza",
        ]
      ),
      recall(
        "s07.ebrei.cristalli",
        "Come è chiamata la notte tra il 9 e il 10 novembre in cui i nazisti devastarono negozi e sinagoghe degli ebrei in tutta la Germania?",
        "Notte dei cristalli",
        ["la Notte dei cristalli", "Kristallnacht", "la Kristallnacht"]
      ),
      recall(
        "s07.ebrei.anno",
        "In che anno avvenne la Notte dei cristalli?",
        "1938"
      ),
      recall(
        "s07.ebrei.pogrom",
        "Con quale parola di origine russa si indica un’aggressione violenta di massa contro gli ebrei?",
        "Pogrom",
        ["il pogrom", "un pogrom"]
      ),
      recall(
        "s07.ebrei.boicottaggio",
        "In che anno i nazisti organizzarono il primo boicottaggio dei negozi degli ebrei e li esclusero dagli impieghi pubblici?",
        "1933"
      ),
      explain(
        "s07.ebrei.leggi",
        "Che cosa stabilirono le leggi di Norimberga?",
        "Le leggi di Norimberga, approvate nel settembre 1935, trasformano l’antisemitismo in legge dello Stato. Tolgono agli ebrei la cittadinanza tedesca: non sono più cittadini, ma sudditi senza diritti politici. Vietano i matrimoni e le relazioni tra ebrei e tedeschi «ariani», in nome della purezza del sangue. Chi è ebreo lo decide la discendenza, non la religione. Gli ebrei sono così esclusi e isolati dalla società. Molti emigrano, altri restano pensando che il peggio sia passato.",
        [
          [
            "cittadinanza",
            "Dice che gli ebrei persero la cittadinanza o i diritti politici",
          ],
          [
            "matrimoni",
            "Dice che furono vietati matrimoni e relazioni tra ebrei e non ebrei",
          ],
        ],
        [
          ["anno", "Colloca le leggi nel 1935"],
          [
            "sangue",
            "Spiega che il criterio è razziale, di sangue, e non religioso",
          ],
          [
            "esclusione",
            "Dice che lo scopo era escludere gli ebrei dalla società tedesca",
          ],
        ]
      ),
      explain(
        "s07.ebrei.tappe",
        "Descrivi le tappe della persecuzione degli ebrei in Germania dal 1933 al 1938.",
        "La persecuzione cresce per gradi. Nel 1933 i nazisti boicottano i negozi degli ebrei e li cacciano dagli impieghi pubblici, dalle università e dai giornali. Nel 1935 le leggi di Norimberga tolgono loro la cittadinanza e vietano i matrimoni misti. Nel novembre 1938, con la Notte dei cristalli, si passa alla violenza aperta: sinagoghe incendiate, negozi distrutti, almeno cento morti e circa 30 000 ebrei deportati nei campi. Dopo, i loro beni sono confiscati. Si va dalla discriminazione all’esclusione e poi alla violenza.",
        [
          ["norimberga", "Nomina le leggi di Norimberga del 1935"],
          [
            "cristalli",
            "Nomina la Notte dei cristalli del 1938 e ne descrive le violenze",
          ],
        ],
        [
          [
            "inizio",
            "Ricorda le prime misure del 1933: boicottaggio o esclusione dagli impieghi",
          ],
          [
            "gradi",
            "Dice che la persecuzione fu progressiva: dalla discriminazione alla violenza",
          ],
          ["beni", "Ricorda la confisca dei beni o le deportazioni nei campi"],
        ]
      ),
      explain(
        "s07.ebrei.bilancio",
        "Come riuscì Hitler, in pochi anni, a trasformare la Germania da repubblica democratica a Stato totalitario? Indica le cause e le tappe principali.",
        "Le cause stanno nella debolezza della Repubblica di Weimar. Nasce dalla sconfitta, firma l’umiliante trattato di Versailles ed è colpita da due crisi: l’iperinflazione del 1923 e la disoccupazione dopo il 1929. Hitler sfrutta rabbia e paura: promette lavoro e rivincita e indica negli ebrei i colpevoli. Arriva al governo legalmente nel gennaio 1933, con l’aiuto dei conservatori. Poi distrugge la democrazia in pochi mesi: decreto dopo l’incendio del Reichstag, legge dei pieni poteri, partito unico. Nel 1934 elimina le SA e diventa Führer. Il regime si regge sul terrore di SS e Gestapo, ma anche sul consenso dato dal lavoro e dalla propaganda. Il razzismo diventa legge con Norimberga e violenza aperta con la Notte dei cristalli.",
        [
          [
            "cause",
            "Indica le cause: Versailles, debolezza di Weimar e crisi economica",
          ],
          [
            "tappe",
            "Indica almeno due tappe del 1933-1934: cancelliere, incendio del Reichstag, pieni poteri, partito unico, Führer",
          ],
        ],
        [
          ["legale", "Dice che Hitler arrivò al potere per via legale"],
          ["terrore", "Dice che il regime unì terrore e consenso"],
          [
            "razzismo",
            "Ricorda la persecuzione degli ebrei come parte essenziale del regime",
          ],
          [
            "conservatori",
            "Ricorda la responsabilità dei conservatori che lo appoggiarono",
          ],
        ]
      ),
    ],
    lesson: [
      "L’odio per gli ebrei, cioè l’antisemitismo, è al centro del nazismo fin dal Mein Kampf. Per Hitler gli ebrei non sono una religione ma una razza, che rovina la purezza della razza ariana. Appena al potere, il regime passa dalle parole ai fatti.",
      "Nel 1933 le SA organizzano il boicottaggio dei negozi degli ebrei. Nello stesso anno una legge li esclude dagli impieghi pubblici. Non possono più insegnare nelle università né lavorare come giornalisti.",
      "Il 15 settembre 1935 arrivano le leggi di Norimberga. Tolgono agli ebrei la cittadinanza tedesca: da cittadini diventano sudditi, senza diritti politici. Vietano i matrimoni e le relazioni tra ebrei e «ariani». A decidere chi è ebreo è la discendenza, non la fede. Gli ebrei sono esclusi dalla vita del paese.",
      "Molti ebrei, soprattutto i più ricchi, lasciano la Germania. Altri non possono o non vogliono partire: pensano che peggio di così non possa andare.",
      "Nel novembre 1938 un giovane ebreo uccide a Parigi un diplomatico tedesco. È il pretesto. Nella notte tra il 9 e il 10 novembre, per ordine del ministro della Propaganda Goebbels, i nazisti scatenano un pogrom in tutta la Germania. Un pogrom è un’aggressione di massa contro gli ebrei. Sinagoghe incendiate, negozi distrutti, case saccheggiate. Le vetrine in frantumi danno il nome alla «Notte dei cristalli».",
      "I morti sono almeno cento. Circa 30 000 ebrei sono arrestati e deportati nei campi di concentramento. Nei mesi seguenti gli ebrei perdono case e beni, confiscati dal regime. La discriminazione per legge è diventata violenza aperta.",
    ],
    title: "Le leggi di Norimberga e la Notte dei cristalli",
    unit,
  }),
];
