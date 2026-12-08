import { explain, recall, topic } from "./build.ts";

const unit = "L’Italia repubblicana";

/**
 * Last unit of the programme: Italy from 1945 to the economic boom. The
 * reconstruction, the 1946 referendum, the Constitution, the peace treaty,
 * the 1948 elections, the Western choice with centrism, and the boom.
 */
export const italiaRepubblicana = [
  topic({
    id: "s12.dopoguerra",
    items: [
      recall(
        "s12.dopoguerra.parri",
        "Chi guidò il primo governo dopo la Liberazione, da giugno a novembre 1945?",
        "Ferruccio Parri",
        ["Parri"]
      ),
      recall(
        "s12.dopoguerra.degasperi",
        "Quale democristiano diventò presidente del Consiglio nel dicembre 1945?",
        "Alcide De Gasperi",
        ["De Gasperi", "Degasperi", "Alcide Degasperi"]
      ),
      recall(
        "s12.dopoguerra.cln",
        "Che cosa significa la sigla CLN?",
        "Comitato di liberazione nazionale",
        [
          "il Comitato di liberazione nazionale",
          "Comitati di liberazione nazionale",
        ]
      ),
      recall(
        "s12.dopoguerra.dc",
        "Quale partito di massa raccoglieva il mondo cattolico?",
        "Democrazia cristiana",
        [
          "la Democrazia cristiana",
          "DC",
          "la DC",
          "Democrazia cristiana (DC)",
          "la Democrazia cristiana (DC)",
        ]
      ),
      recall(
        "s12.dopoguerra.togliatti",
        "Chi era il segretario del Partito comunista italiano nel dopoguerra?",
        "Palmiro Togliatti",
        ["Togliatti"]
      ),
      recall(
        "s12.dopoguerra.nenni",
        "Chi guidava il Partito socialista nel dopoguerra?",
        "Pietro Nenni",
        ["Nenni"]
      ),
      explain(
        "s12.dopoguerra.situazione",
        "In quali condizioni si trova l’Italia nel 1945 e chi la governa?",
        "Nel 1945 l’Italia è un paese sconfitto e distrutto: case, strade, ponti e ferrovie sono danneggiati, la produzione è crollata, i prezzi salgono e manca il lavoro. Il paese esce da vent’anni di dittatura e, nel Centro-Nord, da una guerra civile. Lo governano insieme i partiti antifascisti del CLN, in governi di unità nazionale. Il primo è guidato da Ferruccio Parri; dal dicembre 1945 il capo del governo è il democristiano Alcide De Gasperi.",
        [
          [
            "danni",
            "Dice che il paese è distrutto o in grave crisi economica: danni di guerra, disoccupazione o inflazione",
          ],
          [
            "unita",
            "Dice che governano insieme i partiti antifascisti, in governi di unità nazionale",
          ],
        ],
        [
          ["parri", "Nomina il governo Parri"],
          ["degasperi", "Nomina De Gasperi come capo del governo dal 1945"],
          ["dittatura", "Ricorda i vent’anni di dittatura o la guerra civile"],
        ]
      ),
      explain(
        "s12.dopoguerra.partiti",
        "Quali sono i partiti di massa dell’Italia del dopoguerra e che cosa rappresentano?",
        "I partiti di massa sono tre. La Democrazia cristiana, guidata da De Gasperi, raccoglie i cattolici ed è sostenuta dalla Chiesa; è l’erede del Partito popolare di don Sturzo. Il Partito comunista di Togliatti e il Partito socialista di Nenni rappresentano il movimento operaio. Sono partiti con moltissimi iscritti e con sedi in tutto il paese. Accanto a loro ci sono partiti più piccoli, come liberali, repubblicani e Partito d’Azione.",
        [
          ["tre", "Nomina DC, PCI e PSI"],
          [
            "basi",
            "Dice che la DC rappresenta i cattolici e che PCI e PSI rappresentano il movimento operaio",
          ],
        ],
        [
          ["capi", "Nomina almeno un capo: De Gasperi, Togliatti o Nenni"],
          [
            "minori",
            "Ricorda i partiti minori: liberali, repubblicani o azionisti",
          ],
          ["sturzo", "Collega la DC al Partito popolare di don Sturzo"],
        ]
      ),
    ],
    lesson: [
      "Nel 1945 l’Italia esce dalla guerra sconfitta e distrutta. I bombardamenti hanno colpito case, ponti, strade e ferrovie. La produzione è crollata, i prezzi salgono e molti non hanno lavoro.",
      "Ci sono anche ferite morali. Il paese esce da vent’anni di dittatura. Nel Centro-Nord la lotta contro i nazifascisti è stata anche una guerra civile tra italiani.",
      "A governare sono i partiti antifascisti, uniti nel CLN, il Comitato di liberazione nazionale. Si parla di governi di unità nazionale, perché questi partiti governano tutti insieme. Il primo, dal giugno 1945, è guidato da Ferruccio Parri, capo partigiano del Partito d’Azione. Parri vuole allontanare i fascisti dagli uffici pubblici, ma i partiti moderati lo giudicano troppo di sinistra. A novembre si dimette.",
      "Nel dicembre 1945 diventa presidente del Consiglio Alcide De Gasperi, capo della Democrazia cristiana. Guiderà i governi italiani fino al 1953. Comincia la ricostruzione del paese.",
      "La politica è ormai dominata da tre partiti di massa, cioè partiti con moltissimi iscritti e sedi ovunque. La Democrazia cristiana (DC) raccoglie i cattolici ed è sostenuta dalla Chiesa. È l’erede del Partito popolare di don Sturzo. Il Partito comunista (PCI), guidato da Palmiro Togliatti, e il Partito socialista (PSI), guidato da Pietro Nenni, rappresentano il movimento operaio.",
      "Ci sono poi partiti più piccoli: i liberali, i repubblicani, il Partito d’Azione. A destra nasce nel 1946 il Movimento sociale italiano, formato da nostalgici del fascismo. Per riportare la pace nel paese, nel giugno 1946 il ministro della Giustizia Togliatti firma un’amnistia: molti fascisti sotto processo o condannati tornano liberi.",
    ],
    title: "L’Italia nel 1945 e i governi di unità nazionale",
    unit,
  }),
  topic({
    after: ["s12.dopoguerra"],
    id: "s12.referendum",
    items: [
      recall(
        "s12.referendum.anno",
        "In che anno gli italiani scelsero con un referendum tra monarchia e repubblica?",
        "1946"
      ),
      recall(
        "s12.referendum.giorno",
        "In quale giorno e mese del 1946 si votò il referendum tra monarchia e repubblica? Oggi quel giorno è la festa della Repubblica.",
        "2 giugno",
        [
          "il 2 giugno",
          "due giugno",
          "il due giugno",
          "2 giugno 1946",
          "il 2 giugno 1946",
          "2 giugno del 1946",
          "il 2 giugno del 1946",
          "due giugno 1946",
          "il due giugno 1946",
          "due giugno del 1946",
          "il due giugno del 1946",
          "2/6",
          "2/6/1946",
          "02/06",
          "02/06/1946",
        ]
      ),
      recall(
        "s12.referendum.re",
        "Chi fu l’ultimo re d’Italia, partito per l’esilio dopo il referendum?",
        "Umberto II",
        [
          "Umberto secondo",
          "Umberto 2",
          "re Umberto II",
          "il re Umberto II",
          "Umberto II di Savoia",
          "Umberto di Savoia",
        ]
      ),
      recall(
        "s12.referendum.sud",
        "Quale parte d’Italia votò in maggioranza per la monarchia?",
        "Il Sud",
        [
          "Sud",
          "il Mezzogiorno",
          "Mezzogiorno",
          "il Meridione",
          "Meridione",
          "l’Italia meridionale",
          "Italia meridionale",
          "il Sud Italia",
          "Sud Italia",
          "al Sud",
          "il Centro-Sud",
          "Centro-Sud",
        ]
      ),
      recall(
        "s12.referendum.costituente",
        "Come si chiama l’assemblea, eletta lo stesso giorno del referendum, che doveva scrivere la Costituzione?",
        "Assemblea costituente",
        ["l’Assemblea costituente", "Costituente", "la Costituente"]
      ),
      recall(
        "s12.referendum.denicola",
        "Chi fu eletto dall’Assemblea costituente capo provvisorio dello Stato nel 1946?",
        "Enrico De Nicola",
        ["De Nicola", "Denicola", "Enrico Denicola"]
      ),
      recall(
        "s12.referendum.donne",
        "Quante donne furono elette all’Assemblea costituente?",
        "21",
        ["ventuno", "21 donne", "ventuno donne"]
      ),
      explain(
        "s12.referendum.cosa",
        "Che cosa accadde il 2 giugno 1946 e perché è una data importante?",
        "Il 2 giugno 1946 gli italiani votarono due volte. Con il referendum istituzionale scelsero tra monarchia e repubblica: vinse la repubblica con circa il 54% dei voti. Nello stesso giorno elessero l’Assemblea costituente, che doveva scrivere la nuova Costituzione. Erano le prime elezioni politiche libere dopo vent’anni di fascismo. Per la prima volta in un voto nazionale votarono anche le donne. Il re Umberto II lasciò l’Italia.",
        [
          [
            "repubblica",
            "Dice che con il referendum gli italiani scelsero la repubblica al posto della monarchia",
          ],
          [
            "donne",
            "Dice che votarono anche le donne, per la prima volta in un voto nazionale",
          ],
        ],
        [
          ["costituente", "Ricorda l’elezione dell’Assemblea costituente"],
          [
            "libere",
            "Dice che erano le prime elezioni politiche libere dopo il fascismo",
          ],
          [
            "esilio",
            "Ricorda l’esilio di Umberto II o la fine della monarchia",
          ],
          ["margine", "Dice che la vittoria non fu larga: circa il 54%"],
        ]
      ),
      explain(
        "s12.referendum.perche",
        "Perché nel 1946 la monarchia era messa in discussione e come si divise il paese nel voto?",
        "Per i partiti di sinistra la monarchia era colpevole quanto Mussolini. Vittorio Emanuele III aveva chiamato Mussolini al governo nel 1922 e poi aveva accettato la dittatura e l’entrata in guerra. Liberali e parte dei cattolici pensavano invece che la monarchia meritasse ancora fiducia. Per salvarla il re abdicò poco prima del voto in favore del figlio Umberto II. Il paese si divise: il Centro-Nord votò in maggioranza per la repubblica, il Sud per il re.",
        [
          [
            "colpe",
            "Dice che la monarchia era compromessa con il fascismo o responsabile della guerra",
          ],
          [
            "divisione",
            "Dice che il Centro-Nord votò repubblica e il Sud monarchia",
          ],
        ],
        [
          ["abdicazione", "Ricorda l’abdicazione di Vittorio Emanuele III"],
          [
            "difensori",
            "Dice che liberali e parte dei cattolici difendevano la monarchia",
          ],
        ]
      ),
    ],
    lesson: [
      "Finita la guerra, bisogna decidere la forma dello Stato. Per i partiti di sinistra la monarchia è colpevole quanto Mussolini. Il re Vittorio Emanuele III ha chiamato Mussolini al governo nel 1922. Poi ha accettato la dittatura e l’entrata in guerra. Liberali e parte dei cattolici pensano invece che la monarchia meriti ancora fiducia.",
      "Decidono i cittadini con un referendum istituzionale, cioè un voto diretto sulla forma dello Stato. Nel maggio 1946, poco prima del voto, Vittorio Emanuele III abdica, cioè rinuncia al trono, in favore del figlio Umberto II. Spera così di salvare la monarchia.",
      "Si vota il 2 giugno 1946. Votano tutti i maggiorenni, e per la prima volta in un voto nazionale votano anche le donne. Il diritto di voto è stato riconosciuto alle donne con un decreto del febbraio 1945. Nella primavera del 1946 le donne hanno già votato nelle elezioni comunali.",
      "Vince la repubblica, ma non di molto: circa il 54% contro il 46%, cioè circa 12,7 milioni di voti contro 10,7. Il Centro-Nord vota in maggioranza per la repubblica, il Sud per il re. Pochi giorni dopo, il 13 giugno, Umberto II parte per l’esilio: è l’ultimo re d’Italia. Il 2 giugno è oggi la festa della Repubblica.",
      "Nello stesso giorno gli italiani eleggono l’Assemblea costituente, che deve scrivere la nuova Costituzione. Sono le prime elezioni politiche libere dopo vent’anni di fascismo. La DC ottiene circa il 35% dei voti, i socialisti poco più del 20%, i comunisti circa il 19%. Tra gli eletti ci sono 21 donne.",
      "La Costituente elegge Enrico De Nicola capo provvisorio dello Stato. I partiti antifascisti continuano a governare insieme mentre scrivono la Costituzione.",
    ],
    title: "Il referendum del 2 giugno 1946 e l’Assemblea costituente",
    unit,
  }),
  topic({
    after: ["s12.referendum"],
    id: "s12.costituzione",
    items: [
      recall(
        "s12.costituzione.anno",
        "In che anno entrò in vigore la Costituzione della Repubblica italiana?",
        "1948"
      ),
      recall(
        "s12.costituzione.lavoro",
        "Completa l’articolo 1: «L’Italia è una Repubblica democratica, fondata sul…»",
        "lavoro",
        ["sul lavoro", "il lavoro"]
      ),
      recall(
        "s12.costituzione.guerra",
        "Quale articolo della Costituzione dice che l’Italia ripudia la guerra?",
        "Articolo 11",
        [
          "l’articolo 11",
          "11",
          "art. 11",
          "art 11",
          "undici",
          "articolo undici",
        ]
      ),
      explain(
        "s12.costituzione.principi",
        "Quali sono i principi fondamentali della Costituzione italiana e da quali culture politiche nascono?",
        "La Costituzione nasce dall’antifascismo e rifiuta ogni forma di dittatura. L’Italia è una repubblica democratica fondata sul lavoro e la sovranità appartiene al popolo. La Repubblica riconosce i diritti inviolabili della persona e l’uguaglianza di tutti i cittadini, e si impegna a renderla reale. L’articolo 11 ripudia la guerra. Nel testo si incontrano tre culture: quella liberale, con le libertà e la divisione dei poteri; quella cattolica, con la centralità della persona; quella socialista e comunista, con l’uguaglianza e i diritti sociali.",
        [
          [
            "democrazia",
            "Dice che l’Italia è una repubblica democratica in cui la sovranità appartiene al popolo",
          ],
          [
            "diritti",
            "Nomina almeno un principio tra diritti inviolabili della persona, uguaglianza, lavoro e ripudio della guerra",
          ],
        ],
        [
          ["antifascismo", "Dice che la Costituzione nasce dall’antifascismo"],
          [
            "culture",
            "Dice che vi contribuiscono culture diverse: liberale, cattolica, socialista e comunista",
          ],
          ["poteri", "Ricorda la divisione dei poteri"],
          ["sociali", "Ricorda i diritti sociali: istruzione, lavoro o salute"],
        ]
      ),
    ],
    lesson: [
      "L’Assemblea costituente lavora per circa un anno e mezzo. Approva la Costituzione il 22 dicembre 1947. La Costituzione entra in vigore il 1° gennaio 1948. È la legge fondamentale dello Stato: tutte le altre leggi devono rispettarla.",
      "La Costituzione nasce dall’antifascismo e rifiuta ogni dittatura. È un compromesso tra tre culture politiche. I liberali portano le libertà e la divisione dei poteri. I cattolici portano la centralità della persona. Socialisti e comunisti portano l’uguaglianza e i diritti sociali, come istruzione, lavoro e salute.",
      "La Costituzione si apre con dodici principi fondamentali. L’articolo 1 dice che l’Italia è una repubblica democratica fondata sul lavoro e che la sovranità appartiene al popolo. L’articolo 2 riconosce i diritti inviolabili della persona. L’articolo 3 afferma l’uguaglianza dei cittadini e impegna la Repubblica a renderla reale. L’articolo 11 ripudia la guerra.",
      "Uno dei punti più discussi è il rapporto con la Chiesa. L’articolo 7 conferma i Patti lateranensi, l’accordo del 1929 tra lo Stato fascista e la Chiesa. Passa anche con il voto dei comunisti, mentre i socialisti votano contro.",
    ],
    title: "La Costituzione: nascita e principi",
    unit,
  }),
  topic({
    after: ["s12.costituzione"],
    id: "s12.statuto",
    items: [
      recall(
        "s12.costituzione.articoli",
        "Quanti articoli ha la Costituzione italiana?",
        "139",
        ["centotrentanove", "139 articoli"]
      ),
      recall(
        "s12.costituzione.statuto",
        "Come si chiamava la carta concessa da Carlo Alberto nel 1848, in vigore in Italia prima della Costituzione?",
        "Statuto albertino",
        ["lo Statuto albertino", "Statuto", "lo Statuto"]
      ),
      recall(
        "s12.costituzione.rigida",
        "Con quale aggettivo si indica una costituzione che si può cambiare solo con una procedura speciale, più difficile di quella delle leggi?",
        "Rigida",
        ["costituzione rigida", "una costituzione rigida", "è rigida", "rigido"]
      ),
      recall(
        "s12.costituzione.flessibile",
        "Con quale aggettivo si indica una carta, come lo Statuto albertino, che si può cambiare con una legge ordinaria?",
        "Flessibile",
        [
          "costituzione flessibile",
          "una costituzione flessibile",
          "è flessibile",
          "carta flessibile",
        ]
      ),
      explain(
        "s12.costituzione.struttura",
        "Come è nata e come è organizzata la Costituzione italiana?",
        "La Costituzione fu scritta dall’Assemblea costituente, eletta il 2 giugno 1946, in circa un anno e mezzo di lavoro. Fu approvata il 22 dicembre 1947 ed entrò in vigore il 1° gennaio 1948. Ha 139 articoli. Si apre con i principi fondamentali, gli articoli da 1 a 12. La prima parte riguarda i diritti e i doveri dei cittadini. La seconda parte riguarda l’ordinamento della Repubblica: Parlamento, presidente della Repubblica, governo, magistratura, Regioni e Corte costituzionale.",
        [
          [
            "costituente",
            "Dice che fu scritta dall’Assemblea costituente ed entrò in vigore il 1° gennaio 1948",
          ],
          [
            "parti",
            "Distingue principi fondamentali, diritti e doveri dei cittadini e ordinamento della Repubblica",
          ],
        ],
        [
          ["numero", "Ricorda che gli articoli sono 139"],
          [
            "organi",
            "Nomina almeno due organi dello Stato: Parlamento, presidente della Repubblica, governo, magistratura, Corte costituzionale",
          ],
        ]
      ),
      explain(
        "s12.costituzione.confronto",
        "Confronta la Costituzione repubblicana con lo Statuto albertino.",
        "Lo Statuto albertino fu concesso dal re Carlo Alberto nel 1848: era un dono del sovrano. La Costituzione è stata scritta e votata da un’assemblea eletta dal popolo. Lo Statuto era flessibile: bastava una legge ordinaria per cambiarlo, e così il fascismo poté svuotarlo senza abolirlo. La Costituzione è rigida: si cambia solo con una procedura speciale, e la Corte costituzionale controlla le leggi. Nello Statuto il potere apparteneva soprattutto al re, nella Costituzione la sovranità appartiene al popolo. Inoltre la Costituzione aggiunge i diritti sociali e l’uguaglianza di tutti i cittadini.",
        [
          [
            "origine",
            "Dice che lo Statuto fu concesso dal re mentre la Costituzione è stata votata da un’assemblea eletta dal popolo",
          ],
          [
            "rigidita",
            "Dice che lo Statuto era flessibile e la Costituzione è rigida",
          ],
        ],
        [
          [
            "fascismo",
            "Ricorda che il fascismo svuotò lo Statuto senza abolirlo",
          ],
          ["sovranita", "Dice che la sovranità passa dal re al popolo"],
          ["sociali", "Ricorda i diritti sociali o l’uguaglianza"],
          ["corte", "Nomina la Corte costituzionale"],
        ]
      ),
    ],
    lesson: [
      "La Costituzione è scritta dall’Assemblea costituente, eletta dal popolo il 2 giugno 1946. Il lavoro dura circa un anno e mezzo. Il testo è approvato il 22 dicembre 1947 ed entra in vigore il 1° gennaio 1948.",
      "La Costituzione ha 139 articoli. I primi dodici sono i principi fondamentali. Dopo i principi vengono due parti. La prima parte tratta i diritti e i doveri dei cittadini. La seconda tratta l’ordinamento della Repubblica: Parlamento, presidente della Repubblica, governo, magistratura, Regioni e Corte costituzionale.",
      "Prima valeva lo Statuto albertino, concesso dal re Carlo Alberto nel 1848. Lo Statuto era un dono del sovrano e lasciava al re gran parte del potere. La Costituzione è invece scritta e votata da un’assemblea eletta dal popolo, e la sovranità appartiene al popolo. Inoltre aggiunge l’uguaglianza di tutti i cittadini e i diritti sociali, che lo Statuto non prevedeva.",
      "C’è un’altra differenza importante. Lo Statuto era flessibile: si poteva cambiare con una legge ordinaria, cioè una legge normale. Così il fascismo lo svuotò senza abolirlo. La Costituzione è rigida: si cambia solo con una procedura speciale, più lunga e difficile. Inoltre la Corte costituzionale controlla le leggi e cancella quelle contrarie alla Costituzione.",
    ],
    title:
      "La struttura della Costituzione e il confronto con lo Statuto albertino",
    unit,
  }),
  topic({
    after: ["s12.dopoguerra"],
    id: "s12.pace",
    items: [
      recall(
        "s12.pace.anno",
        "In che anno l’Italia firmò il trattato di pace con i vincitori della Seconda guerra mondiale?",
        "1947"
      ),
      recall(
        "s12.pace.citta",
        "In quale città fu firmato il trattato di pace?",
        "Parigi",
        ["a Parigi"]
      ),
      recall(
        "s12.pace.istria",
        "A quale Stato l’Italia dovette cedere l’Istria?",
        "Jugoslavia",
        [
          "la Jugoslavia",
          "Iugoslavia",
          "la Iugoslavia",
          "alla Jugoslavia",
          "alla Iugoslavia",
        ]
      ),
      recall(
        "s12.pace.francia",
        "A quale Stato l’Italia cedette Briga e Tenda?",
        "Francia",
        ["la Francia", "alla Francia"]
      ),
      recall(
        "s12.pace.trieste",
        "In che anno Trieste tornò sotto l’amministrazione italiana?",
        "1954"
      ),
      recall(
        "s12.pace.zonaa",
        "Come si chiamava la parte del territorio di Trieste controllata dagli Alleati, che comprendeva la città?",
        "Zona A",
        ["la zona A", "A"]
      ),
      explain(
        "s12.pace.condizioni",
        "Che cosa stabilì per l’Italia il trattato di pace del 1947?",
        "Il trattato fu firmato a Parigi il 10 febbraio 1947. L’Italia fu trattata come un paese sconfitto, anche se la Resistenza aveva combattuto contro i nazifascisti. Perse tutte le colonie. Cedette alla Francia Briga e Tenda, alla Grecia il Dodecaneso e alla Jugoslavia l’Istria, Fiume e Zara. Trieste e la zona vicina furono divise in una zona A, controllata dagli Alleati, e una zona B, controllata dalla Jugoslavia. Trieste tornò all’Italia solo nel 1954. L’Italia dovette anche pagare riparazioni.",
        [
          [
            "perdite",
            "Dice che l’Italia perse le colonie e territori al confine orientale: Istria, Fiume o Zara",
          ],
          ["vinto", "Dice che l’Italia fu trattata come un paese sconfitto"],
        ],
        [
          ["data", "Colloca il trattato a Parigi nel 1947"],
          ["trieste", "Spiega la divisione di Trieste in zona A e zona B"],
          ["ritorno", "Ricorda che Trieste tornò all’Italia nel 1954"],
          ["francia", "Ricorda Briga e Tenda cedute alla Francia"],
        ]
      ),
      explain(
        "s12.pace.perche",
        "Perché l’Italia fu trattata come un paese sconfitto, anche se dal 1943 aveva combattuto contro i nazifascisti?",
        "Per i vincitori contava soprattutto che l’Italia fascista aveva voluto la guerra. Nel 1940 era entrata in guerra accanto alla Germania e aveva attaccato Francia, Grecia e Jugoslavia. Dopo il 1943 il governo del re e la Resistenza avevano combattuto contro i nazifascisti, ma questo non bastò a cancellare le colpe. Inoltre Francia e Jugoslavia erano tra i vincitori, confinavano con l’Italia e chiedevano territori. A Parigi De Gasperi riconobbe le colpe del fascismo, ma ricordò che molti italiani avevano lottato per la libertà.",
        [
          [
            "aggressione",
            "Dice che l’Italia fascista era entrata in guerra accanto alla Germania o aveva aggredito altri paesi",
          ],
          [
            "nonbasta",
            "Dice che la lotta contro i nazifascisti dopo il 1943 non bastò a cancellare questa colpa",
          ],
        ],
        [
          [
            "confini",
            "Ricorda che Francia e Jugoslavia, paesi vincitori, chiedevano territori italiani",
          ],
          [
            "degasperi",
            "Ricorda la difesa dell’Italia fatta da De Gasperi a Parigi",
          ],
        ]
      ),
    ],
    lesson: [
      "Nel 1940 l’Italia fascista è entrata in guerra accanto alla Germania e ha attaccato Francia, Grecia e Jugoslavia. Dopo il 1943 il governo del re e la Resistenza hanno combattuto contro i nazifascisti. Ma per i vincitori questo non basta: l’Italia resta un paese sconfitto. Inoltre Francia e Jugoslavia sono tra i vincitori, confinano con l’Italia e chiedono territori.",
      "Le trattative si svolgono a Parigi nel 1946. Il presidente del Consiglio De Gasperi difende l’Italia. Non nasconde le colpe del fascismo, ma ricorda che molti italiani hanno lottato per la libertà.",
      "Il trattato di pace è firmato a Parigi il 10 febbraio 1947. L’Italia perde tutte le colonie. Cede alla Francia i paesi di Briga e Tenda, sulle Alpi, e alla Grecia le isole del Dodecaneso. Deve pagare riparazioni, cioè somme per i danni di guerra, e ridurre le forze armate.",
      "Le perdite più dolorose sono al confine orientale. L’Istria, Fiume e Zara passano alla Jugoslavia. Moltissimi italiani di quelle terre le lasciano e vanno a vivere in Italia: è l’esodo giuliano-dalmata, detto anche esodo istriano.",
      "Trieste resta contesa. Con la zona vicina è divisa in due parti: la zona A, controllata dagli Alleati, e la zona B, controllata dalla Jugoslavia. Nel 1954 la zona A, con Trieste, torna all’Italia. La zona B resta alla Jugoslavia.",
    ],
    title: "Il trattato di pace del 1947",
    unit,
  }),
  topic({
    after: ["s12.dopoguerra"],
    id: "s12.elezioni48",
    items: [
      recall(
        "s12.elezioni48.anno",
        "In che anno si tennero le prime elezioni politiche della Repubblica, vinte dalla DC?",
        "1948"
      ),
      recall(
        "s12.elezioni48.fronte",
        "Come si chiamava l’alleanza elettorale tra comunisti e socialisti nel 1948?",
        "Fronte popolare",
        [
          "il Fronte popolare",
          "Fronte democratico popolare",
          "il Fronte democratico popolare",
        ]
      ),
      recall(
        "s12.elezioni48.giorno",
        "In quale giorno e mese del 1948 si votò per il primo Parlamento della Repubblica?",
        "18 aprile",
        [
          "il 18 aprile",
          "18 aprile 1948",
          "il 18 aprile 1948",
          "18 aprile del 1948",
          "il 18 aprile del 1948",
          "diciotto aprile",
          "il diciotto aprile",
          "diciotto aprile 1948",
          "18/4",
          "18/4/1948",
          "18/04",
          "18/04/1948",
        ]
      ),
      recall(
        "s12.elezioni48.governo47",
        "In che anno De Gasperi formò il primo governo senza comunisti e socialisti?",
        "1947"
      ),
      recall(
        "s12.elezioni48.saragat",
        "Quale socialista riformista lasciò il Partito socialista nel gennaio 1947 e fondò il partito socialdemocratico?",
        "Giuseppe Saragat",
        ["Saragat"]
      ),
      recall(
        "s12.elezioni48.einaudi",
        "Quale liberale fu eletto presidente della Repubblica nel maggio 1948?",
        "Luigi Einaudi",
        ["Einaudi"]
      ),
      recall(
        "s12.elezioni48.attentato",
        "Quale capo politico fu ferito a colpi di pistola in un attentato il 14 luglio 1948?",
        "Palmiro Togliatti",
        ["Togliatti", "il segretario del PCI Palmiro Togliatti"]
      ),
      explain(
        "s12.elezioni48.rottura",
        "Perché nel 1947 finì l’unità dei partiti antifascisti?",
        "L’unità finì per effetto della Guerra fredda, lo scontro tra Stati Uniti e Unione Sovietica. La DC guardava agli Stati Uniti, comunisti e socialisti all’Unione Sovietica. I partiti erano divisi anche sull’economia: la DC voleva lasciare spazio al mercato, le sinistre volevano un ruolo forte dello Stato. Nel gennaio 1947 De Gasperi andò negli Stati Uniti a chiedere aiuti. Nello stesso periodo i socialisti si divisero e Saragat fondò il partito socialdemocratico. Nel maggio 1947 De Gasperi formò un governo senza comunisti e socialisti.",
        [
          [
            "guerrafredda",
            "Collega la rottura alla Guerra fredda, cioè allo scontro tra Stati Uniti e Unione Sovietica",
          ],
          [
            "esclusione",
            "Dice che nel 1947 De Gasperi formò un governo senza comunisti e socialisti",
          ],
        ],
        [
          ["viaggio", "Ricorda il viaggio di De Gasperi negli Stati Uniti"],
          ["scissione", "Ricorda la scissione socialista di Saragat"],
          ["economia", "Ricorda i contrasti sulla politica economica"],
        ]
      ),
      explain(
        "s12.elezioni48.voto",
        "Spiega come si svolsero e che cosa decisero le elezioni del 18 aprile 1948.",
        "Furono le prime elezioni del Parlamento repubblicano. Si scontrarono la DC di De Gasperi e il Fronte popolare, che univa comunisti e socialisti. La campagna elettorale fu durissima: era presentata come una scelta tra Occidente e comunismo. La DC ebbe l’appoggio della Chiesa e degli Stati Uniti. Vinse con circa il 48,5% dei voti e la maggioranza assoluta dei seggi alla Camera, mentre il Fronte si fermò a circa il 31%. Il voto fissò la collocazione dell’Italia nel blocco occidentale.",
        [
          [
            "vittoria",
            "Dice che vinse nettamente la DC contro il Fronte popolare di comunisti e socialisti",
          ],
          [
            "campo",
            "Dice che il voto confermò la scelta dell’Italia per il blocco occidentale",
          ],
        ],
        [
          [
            "appoggi",
            "Ricorda l’appoggio della Chiesa o degli Stati Uniti alla DC",
          ],
          ["numeri", "Dice che la DC ebbe circa il 48% dei voti"],
          [
            "clima",
            "Descrive la campagna elettorale come uno scontro durissimo",
          ],
        ]
      ),
    ],
    lesson: [
      "Scrivere la Costituzione è l’ultimo lavoro comune dei partiti antifascisti. Dal 1947 pesa anche in Italia la Guerra fredda, lo scontro tra Stati Uniti e Unione Sovietica. La DC guarda agli Stati Uniti. Comunisti e socialisti guardano all’Unione Sovietica. Quindi governare insieme diventa impossibile.",
      "I partiti sono divisi anche sull’economia. La DC vuole lasciare spazio al mercato. Le sinistre chiedono un ruolo forte dello Stato. Nel gennaio 1947 De Gasperi va negli Stati Uniti a chiedere aiuti per la ricostruzione.",
      "Nello stesso mese i socialisti si dividono. Giuseppe Saragat, riformista e contrario all’alleanza con i comunisti, lascia il Partito socialista. Fonda il partito socialdemocratico. Le sinistre sono così più deboli. Nel maggio 1947 De Gasperi forma un nuovo governo senza comunisti e socialisti. Finisce l’unità antifascista.",
      "Il 18 aprile 1948 si vota per il primo Parlamento della Repubblica. Da una parte c’è la DC. Dall’altra c’è il Fronte popolare, che unisce comunisti e socialisti. La campagna elettorale è durissima. La Chiesa e le parrocchie sostengono la DC, e così gli Stati Uniti.",
      "La DC vince con circa il 48,5% dei voti e la maggioranza assoluta dei seggi alla Camera. Il Fronte popolare si ferma a circa il 31%. Il voto conferma la scelta dell’Italia per il blocco occidentale, cioè per i paesi alleati degli Stati Uniti. A maggio il liberale Luigi Einaudi è eletto presidente della Repubblica.",
      "La tensione resta alta. Il 14 luglio 1948 uno studente di destra, Antonio Pallante, spara a Togliatti e lo ferisce gravemente. Scoppiano scioperi e proteste, e si teme una guerra civile. I capi comunisti, e Togliatti stesso, invitano alla calma.",
    ],
    title: "La fine dell’unità antifascista e le elezioni del 18 aprile 1948",
    unit,
  }),
  topic({
    after: ["s12.elezioni48"],
    id: "s12.centrismo",
    items: [
      recall(
        "s12.centrismo.marshall",
        "Come si chiama il piano di aiuti economici degli Stati Uniti all’Europa, di cui l’Italia beneficiò dal 1948 al 1952?",
        "Piano Marshall",
        ["il Piano Marshall", "Marshall", "ERP", "European Recovery Program"]
      ),
      recall(
        "s12.centrismo.nato",
        "In che anno l’Italia aderì al Patto atlantico, da cui nasce la NATO?",
        "1949"
      ),
      recall(
        "s12.centrismo.formula",
        "Con quale termine si indica la formula dei governi De Gasperi dal 1948 al 1953, formati dalla DC con i piccoli partiti di centro?",
        "Centrismo",
        ["il centrismo"]
      ),
      recall(
        "s12.centrismo.cassa",
        "Quale ente nacque nel 1950 per finanziare lo sviluppo del Sud?",
        "Cassa per il Mezzogiorno",
        [
          "la Cassa per il Mezzogiorno",
          "Cassa del Mezzogiorno",
          "la Cassa del Mezzogiorno",
          "Casmez",
        ]
      ),
      recall(
        "s12.centrismo.truffa",
        "Con quale nome le opposizioni chiamarono la legge elettorale del 1953?",
        "Legge truffa",
        ["la legge truffa", "truffa"]
      ),
      recall(
        "s12.centrismo.cee",
        "In che anno l’Italia fu tra i fondatori della Comunità economica europea (CEE)?",
        "1957"
      ),
      explain(
        "s12.centrismo.occidente",
        "In che modo l’Italia scelse il campo occidentale dopo la guerra?",
        "La scelta avvenne in più passi. Nel 1947 De Gasperi escluse le sinistre dal governo e cercò l’appoggio degli Stati Uniti. Dal 1948 l’Italia ricevette gli aiuti del piano Marshall, usati per macchinari, materie prime, cibo e infrastrutture. Le elezioni del 18 aprile 1948 confermarono questa linea. Nel 1949 l’Italia aderì al Patto atlantico, l’alleanza militare guidata dagli Stati Uniti da cui nasce la NATO. Comunisti e socialisti erano contrari. L’Italia sostenne anche l’unità europea: entrò nella CECA nel 1951 e fu tra i fondatori della CEE nel 1957.",
        [
          ["marshall", "Nomina il piano Marshall come aiuto americano"],
          [
            "nato",
            "Dice che nel 1949 l’Italia aderì al Patto atlantico o alla NATO",
          ],
        ],
        [
          ["voto", "Collega la scelta alle elezioni del 1948"],
          ["contrari", "Ricorda l’opposizione di comunisti e socialisti"],
          ["europa", "Ricorda l’impegno europeo: CECA o CEE"],
        ]
      ),
      explain(
        "s12.centrismo.cosa",
        "Che cosa fu il centrismo e quali furono le sue scelte principali?",
        "Il centrismo è la formula di governo degli anni 1948-1953. De Gasperi governò con la DC alleata ai piccoli partiti di centro: liberali, repubblicani e socialdemocratici. Restavano fuori le sinistre e l’estrema destra. In economia i governi frenarono l’inflazione e usarono gli aiuti del piano Marshall per la ricostruzione. Per il Sud vararono nel 1950 la riforma agraria e la Cassa per il Mezzogiorno. In politica estera scelsero il Patto atlantico e l’Europa. Il centrismo entrò in crisi nel 1953, quando la «legge truffa» non scattò.",
        [
          [
            "alleanza",
            "Dice che la DC governa con i piccoli partiti di centro, escludendo sinistre ed estrema destra",
          ],
          [
            "scelte",
            "Nomina almeno una scelta: ricostruzione con il piano Marshall, riforma agraria, Cassa per il Mezzogiorno o Patto atlantico",
          ],
        ],
        [
          ["anni", "Colloca il centrismo tra il 1948 e il 1953"],
          ["partiti", "Nomina liberali, repubblicani o socialdemocratici"],
          ["truffa", "Ricorda la crisi del 1953 con la legge truffa"],
        ]
      ),
    ],
    lesson: [
      "Dopo la vittoria del 1948 la DC potrebbe quasi governare da sola. De Gasperi preferisce allearsi con i piccoli partiti di centro: liberali, repubblicani e socialdemocratici. Restano fuori le sinistre e l’estrema destra. Questa formula si chiama centrismo. Con De Gasperi dura fino al 1953.",
      "In politica estera l’Italia sceglie l’Occidente. Riceve gli aiuti del piano Marshall, il programma americano per la ripresa dell’Europa. Tra il 1948 e il 1952 questi aiuti servono per macchinari, materie prime, cibo e infrastrutture.",
      "Nel 1949 l’Italia aderisce al Patto atlantico, l’alleanza militare guidata dagli Stati Uniti da cui nasce la NATO. Comunisti e socialisti sono contrari: temono una nuova guerra. De Gasperi sostiene anche l’unità europea. L’Italia entra nella CECA, la Comunità del carbone e dell’acciaio, nel 1951. Nel 1957, con i trattati di Roma, fonda con altri cinque paesi la CEE, la Comunità economica europea.",
      "In economia i governi vogliono prezzi stabili e conti in ordine. Questa linea frena l’inflazione, cioè l’aumento dei prezzi, ma provoca licenziamenti e scioperi. La polizia reprime spesso gli scioperi con durezza. Il piano INA-Casa del 1949 costruisce case popolari e dà lavoro.",
      "Al Sud i contadini occupano le terre incolte dei grandi proprietari. Quindi nel 1950 il governo vara la riforma agraria. La riforma distribuisce ai contadini una parte dei latifondi, cioè delle grandissime proprietà terriere. La terra data è però poca e poco fertile. Nello stesso anno nasce la Cassa per il Mezzogiorno, un ente che finanzia agricoltura e opere pubbliche nel Sud.",
      "Nel 1953 De Gasperi fa approvare una nuova legge elettorale. L’alleanza che supera la metà dei voti ottiene circa i due terzi dei seggi alla Camera. Le opposizioni la chiamano «legge truffa». Alle elezioni l’alleanza di governo si ferma poco sotto il 50% e il premio non scatta. De Gasperi lascia il governo e muore nel 1954.",
    ],
    title: "La scelta occidentale e il centrismo",
    unit,
  }),
  topic({
    after: ["s12.centrismo"],
    id: "s12.boom",
    items: [
      recall(
        "s12.boom.nome",
        "Con quale altra espressione si indica il boom economico italiano del 1958-1963?",
        "Miracolo economico",
        ["il miracolo economico", "miracolo economico italiano", "miracolo"]
      ),
      recall(
        "s12.boom.triangolo",
        "Come si chiama l’area tra Milano, Torino e Genova, cuore dell’industria italiana?",
        "Triangolo industriale",
        ["il triangolo industriale", "triangolo"]
      ),
      recall(
        "s12.boom.fiat",
        "Quale azienda automobilistica di Torino diventò il simbolo del boom?",
        "FIAT",
        ["la FIAT", "F.I.A.T.", "FIAT di Torino", "la FIAT di Torino"]
      ),
      recall(
        "s12.boom.cee",
        "Quale organizzazione europea, fondata nel 1957, aprì ai prodotti italiani un grande mercato senza dazi?",
        "CEE",
        [
          "la CEE",
          "Comunità economica europea",
          "la Comunità economica europea",
          "Mercato comune europeo",
          "MEC",
          "il Mercato comune",
          "Mercato comune",
        ]
      ),
      explain(
        "s12.boom.cause",
        "Che cosa fu il boom economico e quali furono le sue cause?",
        "Il boom, o miracolo economico, è la fortissima crescita dell’economia italiana tra il 1958 e il 1963. La produzione crebbe di oltre il 6% l’anno e l’Italia diventò un paese industriale. Le cause furono diverse. L’economia cresceva in tutto l’Occidente. La CEE, nata nel 1957, aprì un grande mercato alle esportazioni italiane. I salari bassi rendevano i prodotti italiani poco costosi. Lo Stato aiutò le imprese e costruì strade e autostrade, e il denaro in prestito costava poco. Crebbero soprattutto le industrie meccanica, dell’automobile, chimica e degli elettrodomestici.",
        [
          [
            "crescita",
            "Dice che fu una fortissima crescita economica e industriale tra la fine degli anni Cinquanta e l’inizio dei Sessanta",
          ],
          [
            "cause",
            "Indica almeno due cause tra mercato europeo, salari bassi, aiuto dello Stato e crescita internazionale",
          ],
        ],
        [
          ["anni", "Indica gli anni 1958-1963"],
          [
            "settori",
            "Nomina un settore trainante: automobile, chimica o elettrodomestici",
          ],
          ["cee", "Nomina la CEE o il Mercato comune"],
        ]
      ),
    ],
    lesson: [
      "Tra il 1958 e il 1963 l’economia italiana cresce a una velocità mai vista: oltre il 6% l’anno. Si parla di boom o di miracolo economico. In pochi anni l’Italia, ancora in gran parte agricola, diventa un paese industriale.",
      "Le cause sono diverse. In quegli anni cresce tutta l’economia occidentale. La CEE, nata nel 1957, apre ai prodotti italiani un grande mercato senza dazi, cioè senza tasse sulle merci importate. I salari italiani sono bassi, quindi le merci costano poco e si vendono bene all’estero. Lo Stato aiuta le imprese e costruisce strade e autostrade. Il denaro in prestito costa poco.",
      "Crescono soprattutto le industrie meccanica, chimica e petrolchimica. L’industria meccanica produce automobili ed elettrodomestici. Il cuore dello sviluppo è il triangolo industriale tra Milano, Torino e Genova. La FIAT di Torino produce automobili piccole e poco costose, come la 600 e la 500. Diventa il simbolo del boom e un’azienda di importanza mondiale.",
    ],
    title: "Il boom economico: crescita e cause",
    unit,
  }),
  topic({
    after: ["s12.boom"],
    id: "s12.societa",
    items: [
      recall(
        "s12.boom.tv",
        "In che anno la RAI cominciò le trasmissioni televisive?",
        "1954"
      ),
      recall(
        "s12.boom.centrosinistra",
        "Con quale nome si indicano i governi nati dal 1962, in cui la DC collabora con i socialisti?",
        "Centro-sinistra",
        [
          "centrosinistra",
          "il centro-sinistra",
          "il centrosinistra",
          "governi di centro-sinistra",
          "governi di centrosinistra",
          "centro sinistra",
          "il centro sinistra",
        ]
      ),
      recall(
        "s12.boom.cattedrali",
        "Con quale espressione furono chiamate le grandi industrie costruite al Sud, isolate dall’economia locale?",
        "Cattedrali nel deserto",
        [
          "le cattedrali nel deserto",
          "cattedrale nel deserto",
          "cattedrali del deserto",
        ]
      ),
      explain(
        "s12.boom.societa",
        "Come cambiò la società italiana negli anni del boom e quali squilibri rimasero?",
        "Milioni di persone lasciarono le campagne e il Sud per le città industriali del Nord, soprattutto Milano e Torino. Altri emigrarono in Svizzera, Germania e Belgio. I lavoratori dell’agricoltura diminuirono e quelli dell’industria aumentarono. Le famiglie cominciarono a comprare frigorifero, lavatrice, televisore e automobile: nacque la società dei consumi. Ma lo sviluppo fu diseguale. Il Nord si arricchì molto più del Sud. Le città crebbero in modo disordinato, con la speculazione edilizia. Mancavano case, scuole, ospedali e trasporti. Gli immigrati trovarono spesso alloggi poveri e diffidenza.",
        [
          [
            "migrazioni",
            "Parla della migrazione interna dal Sud e dalle campagne verso le città del Nord",
          ],
          [
            "squilibri",
            "Indica almeno uno squilibrio: divario tra Nord e Sud, crescita disordinata delle città o mancanza di servizi",
          ],
        ],
        [
          [
            "consumi",
            "Nomina i nuovi consumi: elettrodomestici, televisione o automobile",
          ],
          ["estero", "Ricorda l’emigrazione verso Svizzera, Germania o Belgio"],
          ["lavoro", "Dice che molti passarono dall’agricoltura all’industria"],
          [
            "accoglienza",
            "Ricorda le difficoltà di integrazione degli immigrati",
          ],
        ]
      ),
      explain(
        "s12.boom.bilancio",
        "Fai un bilancio dei primi vent’anni dell’Italia repubblicana, dal 1945 al boom economico.",
        "Nel 1945 l’Italia era un paese sconfitto, distrutto e appena uscito dalla dittatura. In pochi anni cambiò volto. Nel 1946 gli italiani e le italiane scelsero la repubblica. Nel 1948 entrò in vigore una Costituzione democratica, scritta insieme da tutti i partiti antifascisti. Con le elezioni del 1948, il piano Marshall e la NATO, l’Italia si collocò nel blocco occidentale sotto la guida della DC. Tra il 1958 e il 1963 il boom la trasformò da paese agricolo a paese industriale. Restarono però problemi aperti: il divario tra Nord e Sud, le città cresciute male, un paese diviso dalla Guerra fredda.",
        [
          [
            "democrazia",
            "Dice che l’Italia passò dalla dittatura e dalla sconfitta a una repubblica democratica con una Costituzione",
          ],
          [
            "sviluppo",
            "Dice che il boom trasformò l’Italia in un paese industriale",
          ],
        ],
        [
          [
            "occidente",
            "Ricorda la scelta occidentale: elezioni del 1948, piano Marshall o NATO",
          ],
          [
            "limiti",
            "Indica almeno un problema rimasto aperto, come il divario tra Nord e Sud",
          ],
          ["donne", "Ricorda il voto delle donne nel 1946"],
          [
            "unita",
            "Dice che la Costituzione fu scritta insieme dai partiti antifascisti",
          ],
        ]
      ),
    ],
    lesson: [
      "Tra il 1958 e il 1963 il boom economico trasforma l’Italia in un paese industriale. Cambia così anche la vita quotidiana. Nelle case entrano il frigorifero, la lavatrice e il televisore; la RAI trasmette dal 1954. Molte famiglie comprano l’automobile e vanno in vacanza. Nasce anche in Italia la società dei consumi.",
      "Milioni di persone si spostano, perché al Nord le fabbriche cercano operai e al Sud manca il lavoro. Lasciano le campagne e il Sud per le città del Nord, soprattutto Milano e Torino. Così i lavoratori dell’agricoltura diminuiscono e quelli dell’industria aumentano. Altri emigrano in Svizzera, Germania e Belgio. Gli immigrati trovano lavoro, ma spesso anche alloggi poveri e diffidenza.",
      "Lo sviluppo è diseguale. Il Nord si arricchisce molto più del Sud. Le grandi industrie costruite nel Mezzogiorno restano isolate: sono chiamate «cattedrali nel deserto». Le città crescono in disordine, con la speculazione edilizia: si costruisce in fretta e senza regole, per guadagnare. Mancano case, scuole, ospedali e trasporti pubblici.",
      "Per affrontare questi problemi servono riforme. La DC cerca allora l’accordo con i socialisti di Nenni. Nel 1962 nasce il primo governo di centro-sinistra, guidato dal democristiano Amintore Fanfani con l’appoggio esterno dei socialisti. Dal dicembre 1963 i socialisti entrano nel governo, guidato da Aldo Moro.",
    ],
    title: "La società del boom e il primo centro-sinistra",
    unit,
  }),
];
