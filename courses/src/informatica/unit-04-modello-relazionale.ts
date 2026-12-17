import {
  askNumber,
  askRelation,
  askWord,
  code,
  explain,
  paragraphs,
  recall,
  schema,
  skill,
  table,
  text,
  theory,
} from "./build.ts";
import type { Exercise } from "./build.ts";
import { diagram, entity, link } from "./er.ts";

/**
 * Unit 4: the relational model, and how an E/R diagram becomes tables. A
 * table of the logical schema is written `Name(key, column, column)`, with
 * the key first, because an answer cannot be underlined.
 */

const UNIT = "Il modello relazionale";

const RELAZIONE = "inf.rel.relazione";
const GRADO = "inf.rel.grado";
const CHIAVI = "inf.rel.chiavi";
const ESTERNA = "inf.rel.esterna";
const INTEGRITA = "inf.rel.integrita";
const REGOLE = "inf.rel.regole";
const DERIVA_ENTITA = "inf.rel.deriva-entita";
const DERIVA_1N = "inf.rel.deriva-1n";
const DERIVA_NN = "inf.rel.deriva-nn";
const DERIVA_11 = "inf.rel.deriva-11";
const DERIVA_RICORSIVA = "inf.rel.deriva-ricorsiva";
const DERIVA_CASO = "inf.rel.deriva-caso";

const GRADO_CARDINALITA = `${GRADO}.scambio`;
const LATO = `${DERIVA_1N}.lato`;

const yesNo = (question: string, answer: "no" | "sì") =>
  askWord(`${question} Scrivi sì o no.`, answer);

const citta = table(
  ["id", "nome", "regione"],
  [
    [1, "Arezzo", "Toscana"],
    [2, "Perugia", "Umbria"],
    [3, "Siena", "Toscana"],
    [4, "Rimini", "Emilia-Romagna"],
  ],
  "Citta"
);

const voli = table(
  ["codice", "partenza", "arrivo", "durata", "posti"],
  [
    ["AZ10", "Roma", "Milano", 70, 180],
    ["AZ22", "Firenze", "Catania", 95, 120],
  ],
  "Volo"
);

const classi = table(
  ["id", "nome"],
  [
    [1, "4A"],
    [2, "5A"],
    [3, "5B"],
  ],
  "Classe"
);

const studenti = table(
  ["matricola", "nome", "id_classe"],
  [
    [101, "Ada", 2],
    [102, "Leo", 2],
    [103, "Nina", 3],
  ],
  "Studente"
);

/** The two counts of one table, with the swap of the two as a trap. */
const measure = (
  block: Exercise["prompt"][number],
  degree: number,
  cardinality: number
): Exercise => ({
  prompt: [block],
  steps: [
    askWord("Qual è il grado?", String(degree), [], {
      answers: [String(cardinality)],
      id: GRADO_CARDINALITA,
    }),
    askWord("Qual è la cardinalità?", String(cardinality), [], {
      answers: [String(degree)],
      id: GRADO_CARDINALITA,
    }),
  ],
});

/** Says what the foreign keys must be called, so that the check can be exact. */
const named = (request: string, names: string) =>
  paragraphs(`${request} ${names}`);

export const modelloRelazionale = [
  theory({
    after: ["inf.er.teoria"],
    id: RELAZIONE,
    items: [
      recall(
        `${RELAZIONE}.tupla`,
        "Nel modello relazionale, come si chiama una riga?",
        "tupla",
        ["n-upla", "ennupla", "una tupla", "t-upla"]
      ),
      recall(
        `${RELAZIONE}.dominio`,
        "Come si chiama l’insieme dei valori che un attributo può avere?",
        "dominio",
        ["il dominio"]
      ),
      explain(
        `${RELAZIONE}.definizione`,
        "Che cos’è una relazione nel modello relazionale? Quali proprietà ha?",
        "Una relazione è una tabella. Le righe si chiamano tuple, le colonne attributi. Ogni cella contiene un solo valore, preso dal dominio della colonna. Non ci sono due righe uguali. L’ordine delle righe e delle colonne non conta.",
        [
          ["tabella", "Una relazione è una tabella con righe e colonne"],
          [
            "proprieta",
            "Indica almeno due proprietà: nessuna riga doppia, un solo valore per cella, ordine delle righe senza importanza",
          ],
        ],
        [
          ["nomi", "Usa i termini tupla e attributo"],
          ["dominio", "I valori di una colonna appartengono a un dominio"],
        ]
      ),
    ],
    lesson: [
      text(
        "Il modello relazionale mette tutti i dati in tabelle. Ogni tabella si chiama relazione."
      ),
      table(
        ["parola comune", "parola del modello"],
        [
          ["tabella", "relazione"],
          ["riga", "tupla"],
          ["colonna", "attributo"],
          ["valori possibili", "dominio"],
        ]
      ),
      text("Una relazione ha queste proprietà."),
      text(
        "Due righe non sono mai uguali. Ogni cella ha un solo valore. L’ordine delle righe non conta."
      ),
      text(
        "Attenzione: relazione e associazione sono cose diverse. L’associazione è il legame dello schema E/R."
      ),
      text("Il modello fu proposto da Edgar Codd nel 1970."),
    ],
    title: "Relazioni, tuple e attributi",
    unit: UNIT,
  }),

  skill({
    example: {
      prompt: [citta, text("Trova grado e cardinalità.")],
      steps: [
        [
          text(
            "Grado: conto le colonne. Sono id, nome, regione. Il grado è 3."
          ),
        ],
        [text("Cardinalità: conto le righe. La cardinalità è 4.")],
      ],
    },
    exercises: [
      measure(voli, 5, 2),
      measure(studenti, 3, 3),
      measure(classi, 2, 3),
      {
        prompt: [citta, text("Aggiungo una città.")],
        steps: [
          askWord("Quale numero cambia?", "cardinalità", ["la cardinalità"]),
          askNumber("Quanto vale adesso?", 5),
        ],
      },
      {
        prompt: [voli, text("Aggiungo la colonna aereo.")],
        steps: [
          askWord("Quale numero cambia?", "grado", ["il grado"]),
          askNumber("Quanto vale adesso?", 6),
        ],
      },
      {
        prompt: [
          text(
            "Una relazione ha grado 4 e cardinalità 10. Cancello 3 tuple e aggiungo 2 attributi."
          ),
        ],
        steps: [
          askNumber("Qual è il nuovo grado?", 6),
          askNumber("Qual è la nuova cardinalità?", 7),
        ],
      },
    ],
    id: GRADO,
    lesson: [
      text("Il grado è il numero di colonne."),
      text("La cardinalità è il numero di righe."),
      text(
        "Il grado cambia solo se modifichi la tabella. La cardinalità cambia ogni volta che aggiungi o cancelli una riga."
      ),
      text(
        "Attenzione: nello schema E/R la cardinalità è un’altra cosa. Lì conta i legami tra due entità."
      ),
    ],
    misconceptions: [
      {
        answer: "colonne",
        description: "Scambia il grado con la cardinalità di una relazione",
        id: GRADO_CARDINALITA,
        note: "Il grado conta le colonne. La cardinalità conta le righe.",
        question: "Il grado di una relazione conta le righe o le colonne?",
      },
    ],
    needs: [RELAZIONE],
    title: "Grado e cardinalità di una relazione",
    unit: UNIT,
  }),

  theory({
    after: [GRADO],
    id: CHIAVI,
    items: [
      recall(
        `${CHIAVI}.superchiave`,
        "Come si chiama un insieme di attributi che identifica ogni riga, anche se ne ha qualcuno di troppo?",
        "superchiave",
        ["una superchiave"]
      ),
      recall(
        `${CHIAVI}.candidata`,
        "Come si chiama una superchiave senza attributi inutili?",
        "chiave candidata",
        ["candidata", "una chiave candidata", "chiave"]
      ),
      explain(
        `${CHIAVI}.differenze`,
        "Che differenza c’è tra superchiave, chiave candidata e chiave primaria? Fai un esempio.",
        "Una superchiave è un insieme di attributi che identifica ogni riga. Una chiave candidata è una superchiave minima: se tolgo un attributo non identifica più. La chiave primaria è la candidata che scelgo. Per una persona, codice fiscale e nome insieme sono una superchiave; il solo codice fiscale è una candidata.",
        [
          ["superchiave", "La superchiave identifica ogni riga"],
          [
            "candidata",
            "La chiave candidata è una superchiave minima, senza attributi di troppo",
          ],
          [
            "primaria",
            "La chiave primaria è quella scelta tra le chiavi candidate",
          ],
        ],
        [["esempio", "Fa un esempio giusto"]]
      ),
    ],
    lesson: [
      table(
        ["matricola", "codice_fiscale", "nome", "cognome"],
        [
          [101, "MRTDAA", "Ada", "Moretti"],
          [102, "FBBLEO", "Leo", "Fabbri"],
        ],
        "Studente"
      ),
      text(
        "Una superchiave identifica ogni riga. Per esempio matricola e nome insieme. Il nome però è di troppo."
      ),
      text(
        "Una chiave candidata è una superchiave minima: se togli qualcosa non funziona più. Qui ce ne sono due: matricola e codice_fiscale."
      ),
      text("La chiave primaria è la candidata che scegli. Qui la matricola."),
      text(
        "Ogni tabella ha una sola chiave primaria. La chiave può essere composta da più colonne."
      ),
    ],
    title: "Superchiavi, chiavi candidate e chiave primaria",
    unit: UNIT,
  }),

  skill({
    example: {
      prompt: [
        classi,
        studenti,
        text("In quale classe è Nina? Qual è la chiave esterna?"),
      ],
      steps: [
        [text("Nella riga di Nina id_classe vale 3.")],
        [text("Cerco 3 nella colonna id di Classe. È la 5B.")],
        [
          text(
            "La chiave esterna è id_classe. Sta in Studente e punta a Classe."
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [classi, studenti],
        steps: [
          askWord("In quale classe è Leo?", "5A"),
          askWord("Quale classe non ha studenti?", "4A"),
        ],
      },
      {
        prompt: [
          table(
            ["id", "nome"],
            [
              [1, "Svevo"],
              [2, "Calvino"],
            ],
            "Autore"
          ),
          table(
            ["isbn", "titolo", "id_autore"],
            [
              ["A1", "La coscienza di Zeno", 1],
              ["A2", "Il barone rampante", 2],
              ["A3", "Le città invisibili", 2],
            ],
            "Libro"
          ),
        ],
        steps: [
          askWord("Quale colonna è la chiave esterna?", "id_autore", [
            "idautore",
          ]),
          askWord("In quale tabella sta?", "Libro"),
          askWord("A quale tabella punta?", "Autore"),
        ],
      },
      {
        prompt: [
          classi,
          studenti,
          text("Voglio aggiungere lo studente 104, Ivan, con id_classe 9."),
        ],
        steps: [
          yesNo("Il DBMS accetta la riga?", "no"),
          askWord("In quale tabella manca il valore 9?", "Classe"),
        ],
      },
      {
        prompt: [
          table(
            ["id", "nome", "id_istruttore"],
            [
              [1, "Yoga", 1],
              [2, "Boxe", null],
              [3, "Nuoto", 2],
            ],
            "Corso"
          ),
        ],
        steps: [
          askWord("Quale corso non ha un istruttore?", "Boxe"),
          yesNo("Una chiave esterna può essere NULL?", "sì"),
        ],
      },
      {
        prompt: [
          text("Le tabelle sono queste:"),
          code(
            "sql",
            "Cliente(id, nome)\nOrdine(numero, data, id_cliente)\nConsegna(id, indirizzo, numero_ordine)"
          ),
        ],
        steps: [
          askWord("Qual è la chiave esterna di Ordine?", "id_cliente", [
            "idcliente",
          ]),
          askWord("A quale tabella punta numero_ordine?", "Ordine"),
          yesNo("Cliente ha una chiave esterna?", "no"),
        ],
      },
      {
        prompt: [
          table(
            ["id", "nome"],
            [
              [1, "Audio"],
              [2, "Casa"],
            ],
            "Categoria"
          ),
          table(
            ["codice", "nome", "id_categoria"],
            [
              ["P1", "Cuffie", 1],
              ["P2", "Lampada", 2],
              ["P3", "Mouse", 5],
              ["P4", "Cassa", 1],
            ],
            "Prodotto"
          ),
        ],
        steps: [
          askWord(
            "Quale prodotto viola l’integrità referenziale? Scrivi il codice.",
            "P3",
            ["Mouse", "P3 Mouse"]
          ),
          yesNo("Due prodotti possono avere la stessa id_categoria?", "sì"),
        ],
      },
    ],
    id: ESTERNA,
    lesson: [
      text("La chiave esterna collega due tabelle."),
      classi,
      studenti,
      text(
        "La colonna id_classe di Studente contiene un valore della chiave di Classe. Ada ha 2, quindi sta in 5A."
      ),
      text(
        "Una chiave esterna può ripetersi: Ada e Leo hanno la stessa classe. Può anche essere NULL, se il legame è facoltativo."
      ),
      text(
        "Il valore deve esistere nell’altra tabella. È l’integrità referenziale."
      ),
    ],
    needs: [CHIAVI],
    title: "La chiave esterna",
    unit: UNIT,
  }),

  theory({
    after: [ESTERNA],
    id: INTEGRITA,
    items: [
      recall(
        `${INTEGRITA}.referenziale`,
        "Quale vincolo dice che una chiave esterna deve esistere nell’altra tabella?",
        "integrità referenziale",
        ["referenziale", "vincolo di integrità referenziale"]
      ),
      recall(
        `${INTEGRITA}.dominio`,
        "Un voto deve stare tra 1 e 10. Che tipo di vincolo è?",
        "vincolo di dominio",
        ["dominio", "di dominio", "vincolo di integrità di dominio"]
      ),
      explain(
        `${INTEGRITA}.tipi`,
        "Che cosa sono i vincoli di integrità? Quali tipi conosci?",
        "Sono regole che i dati devono rispettare. Il DBMS rifiuta le operazioni che le violano. I vincoli intrarelazionali riguardano una sola tabella: di dominio, di tupla, di chiave. I vincoli interrelazionali riguardano più tabelle: il principale è l’integrità referenziale.",
        [
          ["definizione", "Sono regole che i dati devono rispettare"],
          [
            "intra",
            "Alcuni vincoli riguardano una sola tabella, come quelli di dominio o di chiave",
          ],
          [
            "inter",
            "Altri riguardano più tabelle, come l’integrità referenziale",
          ],
        ],
        [["esempi", "Fa esempi concreti"]]
      ),
    ],
    lesson: [
      text(
        "Un vincolo di integrità è una regola sui dati. Se un’operazione la viola, il DBMS la rifiuta."
      ),
      text("I vincoli intrarelazionali riguardano una tabella sola."),
      table(
        ["vincolo", "esempio"],
        [
          ["di dominio", "il voto va da 1 a 10"],
          ["di tupla", "la fine viene dopo l’inizio"],
          ["di chiave", "la matricola non si ripete e non manca"],
        ]
      ),
      text("I vincoli interrelazionali riguardano più tabelle."),
      text(
        "Il più importante è l’integrità referenziale: ogni chiave esterna punta a una riga che esiste, oppure è NULL."
      ),
    ],
    title: "I vincoli di integrità",
    unit: UNIT,
  }),

  theory({
    after: [INTEGRITA],
    id: REGOLE,
    items: [
      recall(
        `${REGOLE}.cascade`,
        "Cancello una classe e il DBMS cancella anche i suoi studenti. Come si chiama questa regola in SQL?",
        "CASCADE",
        ["ON DELETE CASCADE", "a cascata", "cascata"]
      ),
      recall(
        `${REGOLE}.restrict`,
        "Quale regola impedisce di cancellare una riga che ha legami?",
        "RESTRICT",
        ["NO ACTION", "ON DELETE RESTRICT", "ON DELETE NO ACTION"]
      ),
      explain(
        `${REGOLE}.scelte`,
        "Cancello una riga a cui puntano altre righe. Che cosa può fare il DBMS?",
        "Può rifiutare la cancellazione, con RESTRICT. Può cancellare anche le righe collegate, con CASCADE. Può mettere NULL nelle chiavi esterne, con SET NULL. La regola si sceglie quando si crea la chiave esterna.",
        [
          ["rifiuta", "Può rifiutare l’operazione, con RESTRICT o NO ACTION"],
          ["cascata", "Può cancellare anche le righe collegate, con CASCADE"],
          ["null", "Può mettere NULL nella chiave esterna, con SET NULL"],
        ],
        [["esempio", "Fa un esempio"]]
      ),
    ],
    lesson: [
      text(
        "Esempio: Classe e Studente. Tre operazioni possono rompere il legame."
      ),
      text(
        "Inserire uno studente con una classe che non esiste. Il DBMS rifiuta."
      ),
      text("Cancellare una classe che ha studenti."),
      text("Cambiare l’id di una classe che ha studenti."),
      text("Negli ultimi due casi decide la regola che hai scelto."),
      table(
        ["regola", "che cosa succede agli studenti"],
        [
          ["RESTRICT", "niente: la cancellazione è vietata"],
          ["CASCADE", "sono cancellati anche loro"],
          ["SET NULL", "restano, con id_classe vuoto"],
        ]
      ),
      text("Senza indicazioni MySQL vieta l’operazione."),
    ],
    title: "Inserire, modificare, cancellare: che cosa succede ai legami",
    unit: UNIT,
  }),

  skill({
    example: {
      prompt: [
        schema(diagram([entity("Libro", ["isbn"], ["titolo", "anno"])])),
        text("Traduci l’entità in una tabella."),
      ],
      steps: [
        [text("L’entità diventa una tabella con lo stesso nome.")],
        [
          text("Gli attributi diventano colonne. Scrivo prima la chiave."),
          code("sql", "Libro(isbn, titolo, anno)"),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          schema(diagram([entity("Auto", ["targa"], ["marca", "colore"])])),
        ],
        steps: [askRelation("Auto", ["targa"], ["marca", "colore"])],
      },
      {
        prompt: [
          schema(
            diagram([
              entity("Film", ["id"], ["titolo", "durata"]),
              entity("Sala", ["numero"], ["posti"]),
            ])
          ),
        ],
        steps: [
          askRelation("Film", ["id"], ["titolo", "durata"]),
          askRelation("Sala", ["numero"], ["posti"]),
        ],
      },
      {
        prompt: paragraphs(
          "L’entità Cliente ha nome e indirizzo. Non c’è una chiave adatta, quindi aggiungi id. L’indirizzo si divide in via e citta."
        ),
        steps: [askRelation("Cliente", ["id"], ["nome", "via", "citta"])],
      },
      {
        prompt: paragraphs(
          "L’entità Posto di un teatro ha fila, numero e prezzo. La chiave è composta da fila e numero."
        ),
        steps: [
          askRelation("Posto", ["fila", "numero"], ["prezzo"]),
          askNumber("Quante colonne formano la chiave primaria?", 2),
        ],
      },
      {
        prompt: paragraphs(
          "Un cliente ha id, nome e uno o più numeri di telefono. Una cella contiene un solo valore."
        ),
        steps: [
          yesNo("Posso scrivere tutti i numeri nella stessa cella?", "no"),
          yesNo("Serve una seconda tabella Telefono?", "sì"),
          askRelation("Cliente", ["id"], ["nome"]),
        ],
      },
      {
        prompt: paragraphs(
          "L’entità Persona ha le figlie Studente e Docente. Persona ha id e nome. Studente ha anche la classe. Docente ha anche lo stipendio. Usa una tabella sola, con la colonna tipo per distinguerli."
        ),
        steps: [
          askRelation(
            "Persona",
            ["id"],
            ["nome", "tipo", "classe", "stipendio"]
          ),
          askWord(
            "Che valore ha stipendio nella riga di uno studente?",
            "NULL",
            ["nullo", "vuoto", "manca", "nessuno"]
          ),
        ],
      },
    ],
    id: DERIVA_ENTITA,
    lesson: [
      text(
        "La progettazione logica trasforma lo schema E/R in tabelle. Si comincia dalle entità."
      ),
      text(
        "Ogni entità diventa una tabella. Ogni attributo diventa una colonna."
      ),
      text("La tabella si scrive così:"),
      code("sql", "Cliente(id, nome, email)"),
      text(
        "Sul foglio sottolinea la chiave primaria. Qui non si può sottolineare, quindi scrivila per prima."
      ),
      text(
        "Se un attributo ha più valori, come i telefoni, serve una tabella a parte."
      ),
    ],
    needs: [ESTERNA, "inf.er.chiave"],
    title: "Dalle entità alle tabelle",
    unit: UNIT,
  }),

  skill({
    contains: [[DERIVA_ENTITA, 1]],
    example: {
      prompt: [
        schema(
          diagram(
            [
              entity("Classe", ["id"], ["nome"]),
              entity("Studente", ["matricola"], ["cognome"]),
            ],
            [link("frequenta", ["Studente", "1,1"], ["Classe", "0,N"])]
          )
        ),
        text("Traduci lo schema in tabelle."),
      ],
      steps: [
        [
          text("Faccio una tabella per ogni entità."),
          code("sql", "Classe(id, nome)\nStudente(matricola, cognome)"),
        ],
        [
          text(
            "Uno studente ha una sola classe. La chiave esterna va in Studente."
          ),
          code(
            "sql",
            "Classe(id, nome)\nStudente(matricola, cognome, id_classe)"
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: paragraphs(
          "Un autore scrive molti libri. Un libro ha un solo autore."
        ),
        steps: [
          askWord("In quale tabella va la chiave esterna?", "Libro", [], {
            answers: ["Autore"],
            id: LATO,
          }),
        ],
      },
      {
        prompt: paragraphs(
          "Un reparto ha molti dipendenti. Un dipendente lavora in un solo reparto."
        ),
        steps: [
          askWord("In quale tabella va la chiave esterna?", "Dipendente", [], {
            answers: ["Reparto"],
            id: LATO,
          }),
          askNumber("Quante tabelle servono in tutto?", 2),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Cliente", ["id"], ["nome"]),
                entity("Ordine", ["numero"], ["data"]),
              ],
              [link("fa", ["Cliente", "0,N"], ["Ordine", "1,1"])]
            )
          ),
          text("Chiama la chiave esterna id_cliente."),
        ],
        steps: [
          askRelation("Cliente", ["id"], ["nome"]),
          askRelation("Ordine", ["numero"], ["data", "id_cliente"]),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Istruttore", ["id"], ["nome"]),
                entity("Corso", ["id"], ["titolo"]),
              ],
              [link("tiene", ["Istruttore", "0,N"], ["Corso", "0,1"])]
            )
          ),
          text("Chiama la chiave esterna id_istruttore."),
        ],
        steps: [
          askRelation("Corso", ["id"], ["titolo", "id_istruttore"]),
          yesNo("La chiave esterna può essere NULL?", "sì"),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Citta", ["id"], ["nome"]),
                entity("Museo", ["id"], ["nome", "orario"]),
              ],
              [link("sta", ["Museo", "1,1"], ["Citta", "0,N"])]
            )
          ),
          text("Chiama la chiave esterna id_citta."),
        ],
        steps: [
          askRelation("Museo", ["id"], ["nome", "orario", "id_citta"]),
          yesNo("La chiave esterna può essere NULL?", "no"),
        ],
      },
      {
        prompt: named(
          "Una partita ha una squadra di casa e una squadra ospite. Partita ha id e data. Squadra ha id e nome.",
          "Chiama le chiavi esterne id_casa e id_ospite."
        ),
        steps: [
          askRelation("Partita", ["id"], ["data", "id_casa", "id_ospite"]),
          askRelation("Squadra", ["id"], ["nome"]),
        ],
      },
      {
        prompt: named(
          "Un utente scrive molti commenti. Un articolo riceve molti commenti. Un commento ha id e testo. È di un solo utente e di un solo articolo.",
          "Chiama le chiavi esterne id_utente e id_articolo."
        ),
        steps: [
          askNumber("Quante tabelle servono?", 3),
          askRelation(
            "Commento",
            ["id"],
            ["testo", "id_utente", "id_articolo"]
          ),
        ],
      },
      {
        prompt: named(
          "Un medico cura molti pazienti. Un paziente ha un solo medico. Serve la data in cui il paziente ha scelto il medico. Paziente ha id e nome.",
          "Chiama le colonne nuove id_medico e data_scelta."
        ),
        steps: [
          askWord("In quale tabella va la data della scelta?", "Paziente"),
          askRelation("Paziente", ["id"], ["nome", "id_medico", "data_scelta"]),
        ],
      },
    ],
    id: DERIVA_1N,
    lesson: [
      text(
        "Un’associazione 1:N non diventa una tabella. Diventa una chiave esterna."
      ),
      text(
        "La chiave esterna va dalla parte che ha un solo legame. Uno studente ha una sola classe, quindi va in Studente."
      ),
      code("sql", "Studente(matricola, cognome, id_classe)"),
      text(
        "Al contrario non funziona. Una classe ha molti studenti, e in una cella sta un valore solo."
      ),
      text(
        "Se la minima è 0, la chiave esterna può essere NULL. Se la minima è 1, è obbligatoria."
      ),
      text(
        "Se l’associazione ha attributi, vanno insieme alla chiave esterna."
      ),
    ],
    misconceptions: [
      {
        accept: ["figli", "nei figli", "nella tabella Figlio", "in Figlio"],
        answer: "Figlio",
        description: "Mette la chiave esterna nella tabella dal lato sbagliato",
        id: LATO,
        note: "La chiave esterna va dalla parte che ha un solo legame. Un figlio ha una sola madre, quindi id_madre va in Figlio.",
        question:
          "Una madre ha molti figli, un figlio ha una sola madre. In quale tabella va la chiave esterna, Madre o Figlio?",
      },
    ],
    needs: [DERIVA_ENTITA, "inf.er.massima"],
    title: "Tradurre un’associazione 1:N",
    unit: UNIT,
  }),

  skill({
    contains: [
      [DERIVA_1N, 0.5],
      [DERIVA_ENTITA, 1],
    ],
    example: {
      prompt: [
        schema(
          diagram(
            [
              entity("Socio", ["id"], ["nome"]),
              entity("Corso", ["id"], ["titolo"]),
            ],
            [link("iscrizione", ["Socio", "0,N"], ["Corso", "0,N"], ["data"])]
          )
        ),
        text("Traduci lo schema in tabelle."),
      ],
      steps: [
        [
          text("Faccio le tabelle delle entità."),
          code("sql", "Socio(id, nome)\nCorso(id, titolo)"),
        ],
        [
          text(
            "L’associazione è N:N. Serve una terza tabella con le due chiavi. La data va lì."
          ),
          code("sql", "Iscrizione(id_socio, id_corso, data)"),
        ],
        [
          text(
            "La chiave primaria è la coppia id_socio e id_corso. Ognuna delle due è anche chiave esterna."
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: paragraphs(
          "Un attore recita in molti film. Un film ha molti attori."
        ),
        steps: [
          askNumber("Quante tabelle servono?", 3),
          askNumber("Quante chiavi esterne ha la terza tabella?", 2),
        ],
      },
      {
        prompt: named(
          "Uno studente sceglie molti corsi. Un corso ha molti studenti. Studente e Corso hanno la chiave id.",
          "Chiama la terza tabella Scelta, con le colonne id_studente e id_corso."
        ),
        steps: [askRelation("Scelta", ["id_studente", "id_corso"])],
      },
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Ricetta", ["id"], ["nome"]),
                entity("Ingrediente", ["id"], ["nome"]),
              ],
              [
                link(
                  "usa",
                  ["Ricetta", "1,N"],
                  ["Ingrediente", "0,N"],
                  ["quantita"]
                ),
              ]
            )
          ),
          text("Le chiavi esterne sono id_ricetta e id_ingrediente."),
        ],
        steps: [
          askRelation("Usa", ["id_ricetta", "id_ingrediente"], ["quantita"]),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Ordine", ["numero"], ["data"]),
                entity("Prodotto", ["codice"], ["nome", "prezzo"]),
              ],
              [link("riga", ["Ordine", "1,N"], ["Prodotto", "0,N"], ["pezzi"])]
            )
          ),
          text("Le chiavi esterne sono numero_ordine e codice_prodotto."),
        ],
        steps: [
          askRelation("Prodotto", ["codice"], ["nome", "prezzo"]),
          askRelation("Riga", ["numero_ordine", "codice_prodotto"], ["pezzi"]),
        ],
      },
      {
        prompt: [
          table(
            ["id_socio", "id_corso", "data"],
            [
              [1, 1, "2027-01-08"],
              [1, 3, "2027-01-08"],
              [2, 1, "2027-02-14"],
            ],
            "Iscrizione"
          ),
          text("La chiave primaria è la coppia id_socio e id_corso."),
        ],
        steps: [
          yesNo("Il DBMS accetta la riga 2, 3, 2027-03-01?", "sì"),
          yesNo("Il DBMS accetta la riga 1, 3, 2027-05-01?", "no"),
        ],
      },
      {
        prompt: named(
          "Un utente ascolta molte canzoni, e la stessa canzone anche più volte. Serve l’ora di ogni ascolto.",
          "Ascolto è un’entità con chiave id. Le altre colonne sono ora, id_utente e id_canzone."
        ),
        steps: [
          yesNo(
            "La coppia id_utente e id_canzone può fare da chiave primaria?",
            "no"
          ),
          askRelation("Ascolto", ["id"], ["ora", "id_utente", "id_canzone"]),
        ],
      },
    ],
    id: DERIVA_NN,
    lesson: [
      text("Un’associazione N:N diventa una tabella nuova."),
      text("La tabella contiene le chiavi delle due entità."),
      code(
        "sql",
        "Socio(id, nome)\nCorso(id, titolo)\nIscrizione(id_socio, id_corso, data)"
      ),
      text(
        "La chiave primaria è la coppia delle due chiavi esterne. Così la stessa coppia non si ripete."
      ),
      text(
        "Gli attributi dell’associazione diventano colonne di questa tabella."
      ),
      text("Quindi due entità e un’associazione N:N danno tre tabelle."),
    ],
    needs: [DERIVA_1N, "inf.er.attributi-associazione"],
    title: "Tradurre un’associazione N:N",
    unit: UNIT,
  }),

  skill({
    contains: [[DERIVA_1N, 1]],
    example: {
      prompt: [
        text(
          "Ogni reparto ha sempre un direttore. Un dipendente dirige al massimo un reparto, e quasi tutti nessuno. Dove va la chiave esterna?"
        ),
      ],
      steps: [
        [
          text(
            "In Reparto: ogni reparto ha un direttore, quindi la colonna è sempre piena."
          ),
        ],
        [
          text(
            "In Dipendente la colonna sarebbe quasi sempre NULL. Scelgo Reparto."
          ),
          code("sql", "Dipendente(id, nome)\nReparto(id, nome, id_direttore)"),
        ],
        [
          text(
            "Un dipendente dirige un solo reparto. Quindi id_direttore non si deve ripetere."
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: paragraphs(
          "Ogni ordine ha sempre una fattura. Ogni fattura è di un solo ordine."
        ),
        steps: [
          askWord("Di che tipo è l’associazione?", "1:1", [
            "11",
            "uno a uno",
            "1 a 1",
          ]),
          yesNo("Serve una terza tabella?", "no"),
        ],
      },
      {
        prompt: paragraphs(
          "Un’auto aziendale ha sempre un dipendente. Un dipendente può non avere l’auto."
        ),
        steps: [
          askWord(
            "In quale tabella va la chiave esterna, se non vuoi valori NULL?",
            "Auto"
          ),
        ],
      },
      {
        prompt: named(
          "Ogni paziente ha una sola cartella clinica, con id e data. Ogni cartella è di un solo paziente. Un paziente appena arrivato può non averla ancora. Paziente ha id e nome.",
          "Chiama la chiave esterna id_paziente."
        ),
        steps: [
          askRelation("Cartella", ["id"], ["data", "id_paziente"]),
          askRelation("Paziente", ["id"], ["nome"]),
        ],
      },
      {
        prompt: [
          table(
            ["id", "nome", "id_direttore"],
            [
              [1, "Vendite", 4],
              [2, "Acquisti", 7],
              [3, "Tecnico", 4],
            ],
            "Reparto"
          ),
          text("Un dipendente può dirigere al massimo un reparto."),
        ],
        steps: [
          askNumber("Quale valore di id_direttore viola la regola?", 4),
          askWord(
            "Quale vincolo SQL impedisce valori ripetuti in una colonna?",
            "UNIQUE",
            ["unico", "univoco"]
          ),
        ],
      },
      {
        prompt: named(
          "Un negozio online ha prodotti, con codice e nome. Alcuni prodotti hanno una garanzia, con id e mesi. Ogni garanzia è di un solo prodotto.",
          "Chiama la chiave esterna codice_prodotto."
        ),
        steps: [
          askRelation("Garanzia", ["id"], ["mesi", "codice_prodotto"]),
          askNumber("Quante tabelle servono?", 2),
        ],
      },
      {
        prompt: paragraphs(
          "Una persona ha sempre un solo codice fiscale, che ha solo il codice. Il codice è sempre di una sola persona."
        ),
        steps: [
          yesNo("Conviene fare una tabella per il codice fiscale?", "no"),
          askWord(
            "Che cosa diventa il codice fiscale nella tabella Persona?",
            "colonna",
            ["una colonna", "attributo", "un attributo"]
          ),
        ],
      },
    ],
    id: DERIVA_11,
    lesson: [
      text(
        "Un’associazione 1:1 diventa una chiave esterna, come la 1:N. Questa volta puoi scegliere il lato."
      ),
      text(
        "Scegli il lato obbligatorio, quello con (1,1). Così la colonna non è mai NULL."
      ),
      text(
        "La chiave esterna deve essere anche unica: UNIQUE. Se si ripete, l’associazione diventa 1:N."
      ),
      text(
        "Se i due lati sono obbligatori e i dati sono pochi, puoi unire tutto in una tabella sola."
      ),
    ],
    needs: [DERIVA_1N, "inf.er.minima"],
    title: "Tradurre un’associazione 1:1",
    unit: UNIT,
  }),

  skill({
    contains: [
      [DERIVA_1N, 0.5],
      [DERIVA_NN, 0.5],
    ],
    example: {
      prompt: [
        schema(
          diagram(
            [entity("Impiegato", ["id"], ["nome"])],
            [link("dirige", ["Impiegato", "0,N"], ["Impiegato", "0,1"])]
          )
        ),
        text("Traduci lo schema in tabelle."),
      ],
      steps: [
        [
          text(
            "L’associazione è 1:N. Un impiegato ha al massimo un capo. La chiave esterna è una colonna di Impiegato."
          ),
        ],
        [
          text("La chiamo id_capo. Punta alla chiave id della stessa tabella."),
          code("sql", "Impiegato(id, nome, id_capo)"),
        ],
        [text("Chi non ha un capo ha id_capo NULL.")],
      ],
    },
    exercises: [
      {
        prompt: [
          table(
            ["id", "nome", "id_capo"],
            [
              [1, "Vera", null],
              [2, "Enzo", 1],
              [3, "Pia", 2],
              [4, "Ugo", 1],
            ],
            "Impiegato"
          ),
        ],
        steps: [
          askWord("Chi è il capo di Pia?", "Enzo"),
          askWord("Chi non ha un capo?", "Vera"),
          askNumber("Quanti impiegati dirige Vera?", 2),
        ],
      },
      {
        prompt: named(
          "Una categoria può stare dentro una sola categoria più grande. Categoria ha id e nome.",
          "Chiama la chiave esterna id_padre."
        ),
        steps: [
          askRelation("Categoria", ["id"], ["nome", "id_padre"]),
          askNumber("Quante tabelle servono?", 1),
        ],
      },
      {
        prompt: named(
          "Un utente segue molti utenti ed è seguito da molti. Utente ha id e nome.",
          "Chiama la seconda tabella Segue, con id_seguace e id_seguito."
        ),
        steps: [
          askNumber("Quante tabelle servono?", 2),
          askRelation("Segue", ["id_seguace", "id_seguito"]),
        ],
      },
      {
        prompt: named(
          "Un commento può essere la risposta a un solo altro commento. Commento ha id e testo.",
          "Chiama la chiave esterna id_risposta."
        ),
        steps: [
          askRelation("Commento", ["id"], ["testo", "id_risposta"]),
          yesNo("La chiave esterna può essere NULL?", "sì"),
        ],
      },
      {
        prompt: named(
          "Un prodotto è composto da altri prodotti. Lo stesso pezzo serve in molti prodotti. Serve la quantita.",
          "Chiama la seconda tabella Composto, con codice_intero e codice_pezzo."
        ),
        steps: [
          askRelation(
            "Composto",
            ["codice_intero", "codice_pezzo"],
            ["quantita"]
          ),
        ],
      },
      {
        prompt: named(
          "Una persona può essere sposata al massimo con un’altra persona. Persona ha id e nome.",
          "Chiama la chiave esterna id_coniuge."
        ),
        steps: [
          askRelation("Persona", ["id"], ["nome", "id_coniuge"]),
          askWord("Di che tipo è l’associazione?", "1:1", [
            "11",
            "uno a uno",
            "1 a 1",
          ]),
        ],
      },
    ],
    id: DERIVA_RICORSIVA,
    lesson: [
      text("Le regole non cambiano. Cambia solo che l’entità è una."),
      text(
        "Se è 1:N, aggiungi alla tabella una chiave esterna che punta alla tabella stessa."
      ),
      code("sql", "Impiegato(id, nome, id_capo)"),
      text(
        "Se è N:N, aggiungi una tabella con due chiavi esterne. Puntano tutte e due alla stessa tabella."
      ),
      code("sql", "Utente(id, nome)\nSegue(id_seguace, id_seguito)"),
      text("Dai alle due colonne nomi diversi, che dicono il ruolo."),
    ],
    needs: [DERIVA_NN, "inf.er.ricorsiva"],
    title: "Tradurre un’associazione ricorsiva",
    unit: UNIT,
  }),

  skill({
    contains: [
      [DERIVA_1N, 1],
      [DERIVA_NN, 1],
    ],
    example: {
      prompt: [
        schema(
          diagram(
            [
              entity("Istruttore", ["id"], ["nome"]),
              entity("Corso", ["id"], ["titolo"]),
              entity("Socio", ["id"], ["nome"]),
            ],
            [
              link("tiene", ["Istruttore", "0,N"], ["Corso", "1,1"]),
              link("iscrizione", ["Socio", "0,N"], ["Corso", "0,N"], ["data"]),
            ]
          )
        ),
        text("Traduci lo schema in tabelle."),
      ],
      steps: [
        [
          text("Entità: tre tabelle."),
          code(
            "sql",
            "Istruttore(id, nome)\nCorso(id, titolo)\nSocio(id, nome)"
          ),
        ],
        [
          text("Tiene è 1:N. La chiave esterna va in Corso."),
          code("sql", "Corso(id, titolo, id_istruttore)"),
        ],
        [
          text("Iscrizione è N:N. Aggiungo una tabella."),
          code("sql", "Iscrizione(id_socio, id_corso, data)"),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Autore", ["id"], ["nome"]),
                entity("Libro", ["isbn"], ["titolo"]),
                entity("Collana", ["id"], ["nome"]),
              ],
              [
                link("scrive", ["Autore", "1,N"], ["Libro", "1,N"]),
                link("sta", ["Libro", "1,1"], ["Collana", "0,N"]),
              ]
            )
          ),
          text("Le chiavi esterne sono id_autore, isbn e id_collana."),
        ],
        steps: [
          askNumber("Quante tabelle servono?", 4),
          askRelation("Libro", ["isbn"], ["titolo", "id_collana"]),
          askRelation("Scrive", ["id_autore", "isbn"]),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Cliente", ["id"], ["nome"]),
                entity("Auto", ["targa"], ["modello"]),
                entity("Riparazione", ["id"], ["data", "costo"]),
              ],
              [
                link("possiede", ["Cliente", "1,N"], ["Auto", "1,1"]),
                link("riguarda", ["Riparazione", "1,1"], ["Auto", "0,N"]),
              ]
            )
          ),
          text("Le chiavi esterne sono id_cliente e targa."),
        ],
        steps: [
          askRelation("Auto", ["targa"], ["modello", "id_cliente"]),
          askRelation("Riparazione", ["id"], ["data", "costo", "targa"]),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Medico", ["id"], ["nome"]),
                entity("Visita", ["id"], ["data"]),
                entity("Paziente", ["id"], ["nome"]),
              ],
              [
                link("esegue", ["Medico", "0,N"], ["Visita", "1,1"]),
                link("riceve", ["Paziente", "0,N"], ["Visita", "1,1"]),
              ]
            )
          ),
          text("Le chiavi esterne sono id_medico e id_paziente."),
        ],
        steps: [
          askNumber("Quante tabelle servono?", 3),
          askRelation("Visita", ["id"], ["data", "id_medico", "id_paziente"]),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Reparto", ["id"], ["nome"]),
                entity("Impiegato", ["id"], ["nome"]),
                entity("Progetto", ["id"], ["titolo"]),
              ],
              [
                link("sta", ["Impiegato", "1,1"], ["Reparto", "1,N"]),
                link("dirige", ["Impiegato", "0,N"], ["Impiegato", "0,1"]),
                link(
                  "lavora",
                  ["Impiegato", "0,N"],
                  ["Progetto", "1,N"],
                  ["ore"]
                ),
              ]
            )
          ),
          text(
            "Le chiavi esterne sono id_reparto, id_capo, id_impiegato e id_progetto."
          ),
        ],
        steps: [
          askNumber("Quante tabelle servono?", 4),
          askRelation("Impiegato", ["id"], ["nome", "id_reparto", "id_capo"]),
          askRelation("Lavora", ["id_impiegato", "id_progetto"], ["ore"]),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Sala", ["numero"], ["posti"]),
                entity("Proiezione", ["id"], ["data"]),
                entity("Film", ["id"], ["titolo"]),
                entity("Attore", ["id"], ["nome"]),
              ],
              [
                link("in", ["Proiezione", "1,1"], ["Sala", "0,N"]),
                link("mostra", ["Proiezione", "1,1"], ["Film", "0,N"]),
                link("recita", ["Attore", "1,N"], ["Film", "0,N"], ["ruolo"]),
              ]
            )
          ),
          text("Le chiavi esterne sono numero_sala, id_film e id_attore."),
        ],
        steps: [
          askNumber("Quante tabelle servono?", 5),
          askRelation("Proiezione", ["id"], ["data", "numero_sala", "id_film"]),
          askRelation("Recita", ["id_attore", "id_film"], ["ruolo"]),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Utente", ["id"], ["nome"]),
                entity("Annuncio", ["id"], ["titolo", "prezzo"]),
                entity("Categoria", ["id"], ["nome"]),
              ],
              [
                link("pubblica", ["Utente", "0,N"], ["Annuncio", "1,1"]),
                link("preferito", ["Utente", "0,N"], ["Annuncio", "0,N"]),
                link("appartiene", ["Annuncio", "1,1"], ["Categoria", "0,N"]),
              ]
            )
          ),
          text("Le chiavi esterne sono id_utente, id_categoria e id_annuncio."),
        ],
        steps: [
          askNumber("Quante tabelle servono?", 4),
          askRelation(
            "Annuncio",
            ["id"],
            ["titolo", "prezzo", "id_utente", "id_categoria"]
          ),
          askRelation("Preferito", ["id_utente", "id_annuncio"]),
        ],
      },
    ],
    id: DERIVA_CASO,
    lesson: [
      text("Per uno schema intero segui quest’ordine."),
      text("1. Scrivi una tabella per ogni entità."),
      text(
        "2. Per ogni 1:N aggiungi la chiave esterna dal lato con massima 1."
      ),
      text("3. Per ogni N:N aggiungi una tabella."),
      text("4. Per ogni 1:1 aggiungi una chiave esterna unica."),
      text("5. Conta: le tabelle sono le entità più le associazioni N:N."),
      text(
        "Nella seconda prova aggiungi per ogni tabella una riga che dice quali sono le chiavi esterne."
      ),
    ],
    needs: [DERIVA_NN, DERIVA_11, DERIVA_RICORSIVA],
    title: "Dallo schema E/R allo schema logico: casi completi",
    unit: UNIT,
  }),
];
