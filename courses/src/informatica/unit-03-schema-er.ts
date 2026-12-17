import type { Diagram } from "@diploma/course-format";

import {
  askDiagram,
  askNumber,
  askWord,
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
 * Unit 3: the E/R diagram. One idea per topic: entities, attributes, key,
 * relationships, then the two numbers of a cardinality. Cardinalities follow
 * the (min,max) notation beside the entity: how many times one instance of
 * that entity takes part.
 */

const UNIT = "Lo schema E/R";

const FASI = "inf.er.fasi";
const ENTITA = "inf.er.entita";
const ATTRIBUTI = "inf.er.attributi";
const CHIAVE = "inf.er.chiave";
const ASSOCIAZIONI = "inf.er.associazioni";
const MASSIMA = "inf.er.massima";
const MINIMA = "inf.er.minima";
const LETTURA = "inf.er.lettura";
const ATTRIBUTI_ASSOCIAZIONE = "inf.er.attributi-associazione";
const RICORSIVA = "inf.er.ricorsiva";
const DUE_LEGAMI = "inf.er.due-legami";
const NN_ENTITA = "inf.er.nn-entita";
const SPECIALIZZAZIONE = "inf.er.specializzazione";
const TESTO = "inf.er.testo";
const CASO = "inf.er.caso";
const TEORIA = "inf.er.teoria";

/** An exercise answered with a whole diagram. */
const draw = (request: string, expected: Diagram): Exercise => ({
  prompt: paragraphs(request),
  steps: [askDiagram("Disegna lo schema", expected)],
});

/** The ways to write each kind of relationship. */
const ONE_TO_N = ["uno a molti", "1 a N", "1N", "1:N", "uno a N"];
const N_TO_N = ["molti a molti", "N a N", "NN", "N:N", "N:M", "NM", "M:N"];
const ONE_TO_ONE = ["uno a uno", "1 a 1", "11", "1:1"];

const kindOf = {
  "1:1": ONE_TO_ONE,
  "1:N": [...ONE_TO_N, "N:1", "N1", "molti a uno"],
  "N:N": N_TO_N,
} as const;

/** An exercise on the kind of a relationship, with the two counts that decide it. */
const classify = (
  request: string,
  first: readonly [question: string, answer: "1" | "N"],
  second: readonly [question: string, answer: "1" | "N"],
  kind: keyof typeof kindOf
): Exercise => {
  const side = ([question, answer]: typeof first) =>
    askWord(
      `${question} Scrivi 1 o N.`,
      answer,
      answer === "1" ? ["uno", "una"] : ["molti", "molte", "più"]
    );

  return {
    prompt: [text(request)],
    steps: [
      side(first),
      side(second),
      askWord("Di che tipo è l’associazione?", kind, kindOf[kind]),
    ],
  };
};

const yesNo = (question: string, answer: "no" | "sì") =>
  askWord(`${question} Scrivi sì o no.`, answer);

const classeStudente = diagram(
  [
    entity("Classe", ["id"], ["nome", "aula"]),
    entity("Studente", ["matricola"], ["nome", "cognome"]),
  ],
  [link("frequenta", ["Studente", "1,1"], ["Classe", "0,N"])]
);

export const schemaEr = [
  theory({
    after: ["inf.db.funzioni", "inf.sel.date"],
    id: FASI,
    items: [
      recall(
        `${FASI}.prima`,
        "Qual è la prima fase della progettazione di un database, dopo l’analisi?",
        "progettazione concettuale",
        ["concettuale", "la progettazione concettuale"]
      ),
      recall(
        `${FASI}.logico`,
        "Quale schema contiene le tabelle con le chiavi, senza il codice SQL?",
        "schema logico",
        ["logico", "lo schema logico", "schema relazionale"]
      ),
      explain(
        `${FASI}.fasi`,
        "Quali sono le tre fasi della progettazione di un database? Che cosa produce ognuna?",
        "La progettazione concettuale produce lo schema E/R, che descrive la realtà. La progettazione logica lo trasforma in tabelle con le chiavi. La progettazione fisica crea le tabelle nel DBMS con il codice SQL.",
        [
          ["concettuale", "La fase concettuale produce lo schema E/R"],
          ["logica", "La fase logica produce lo schema delle tabelle"],
          [
            "fisica",
            "La fase fisica realizza il database nel DBMS, con il codice SQL",
          ],
        ],
        [["ordine", "Le fasi sono in quest’ordine"]]
      ),
    ],
    lesson: [
      text("Un database si progetta prima di crearlo. Le fasi sono tre."),
      table(
        ["fase", "che cosa produce"],
        [
          ["concettuale", "lo schema E/R, un disegno"],
          ["logica", "le tabelle con le chiavi"],
          ["fisica", "il codice SQL nel DBMS"],
        ]
      ),
      text("Prima c’è l’analisi: leggi il testo e capisci quali dati servono."),
      text(
        "Lo schema E/R descrive la realtà. Non dipende dal DBMS che userai."
      ),
      text("La seconda prova chiede tutte e tre le fasi, in quest’ordine."),
    ],
    title: "Le tre fasi della progettazione",
    unit: UNIT,
  }),

  skill({
    example: {
      prompt: [
        text(
          "Un negozio vuole gestire i clienti e i prodotti. Di ogni cliente salva il nome. Di ogni prodotto salva il prezzo. Quali sono le entità?"
        ),
      ],
      steps: [
        [
          text(
            "Cerco le cose di cui il negozio salva dei dati: i clienti e i prodotti."
          ),
        ],
        [
          text(
            "Nome e prezzo non sono entità. Sono dati di un cliente e di un prodotto."
          ),
        ],
        [
          text("Le entità si scrivono al singolare, in un rettangolo."),
          schema(diagram([entity("Cliente", []), entity("Prodotto", [])])),
        ],
      ],
    },
    exercises: [
      draw(
        "Una biblioteca vuole gestire i libri. Disegna l’entità.",
        diagram([entity("Libro", [])])
      ),
      draw(
        "Una scuola vuole gestire gli studenti e le classi. Disegna le entità.",
        diagram([entity("Studente", [], [], ["Alunno"]), entity("Classe", [])])
      ),
      {
        prompt: [
          text(
            "Un medico salva i pazienti. Di ogni paziente salva nome, telefono e data di nascita."
          ),
        ],
        steps: [
          askNumber("Quante entità servono?", 1),
          yesNo("Telefono è un’entità?", "no"),
        ],
      },
      draw(
        "Un’officina vuole gestire i clienti, le auto e le riparazioni. Disegna le entità.",
        diagram([
          entity("Cliente", []),
          entity("Auto", [], [], ["Automobile", "Macchina"]),
          entity("Riparazione", []),
        ])
      ),
      {
        prompt: [
          text(
            "Un cinema salva i film, con titolo e durata. Salva anche le sale, con numero e posti."
          ),
        ],
        steps: [
          askNumber("Quante entità servono?", 2),
          yesNo("Film è un’entità?", "sì"),
          yesNo("Durata è un’entità?", "no"),
        ],
      },
      draw(
        "Un ospedale vuole salvare i medici e i reparti. Di ogni medico serve il cognome. Di ogni reparto serve il piano. Disegna solo le entità.",
        diagram([entity("Medico", [], [], ["Dottore"]), entity("Reparto", [])])
      ),
      {
        prompt: [
          text(
            "Un’agenzia affitta case. Salva le case, con indirizzo e prezzo. Salva i proprietari e gli inquilini, con nome e telefono. L’agenzia è una sola."
          ),
        ],
        steps: [
          askNumber("Quante entità servono?", 3),
          yesNo("Agenzia è un’entità?", "no"),
        ],
      },
      draw(
        "Un sito raccoglie ricette. Gli utenti si registrano e pubblicano le ricette. Ogni ricetta usa degli ingredienti. Disegna solo le entità.",
        diagram([
          entity("Utente", []),
          entity("Ricetta", []),
          entity("Ingrediente", []),
        ])
      ),
    ],
    id: ENTITA,
    lesson: [
      text("Un’entità è un tipo di cosa di cui vuoi salvare dei dati."),
      text("Esempi: Cliente, Libro, Corso. Si disegna con un rettangolo."),
      schema(diagram([entity("Cliente", []), entity("Libro", [])])),
      text("Il nome è al singolare: Cliente, non Clienti."),
      text(
        "Un singolo cliente, per esempio Anna, è un’istanza dell’entità Cliente."
      ),
      text(
        "Per trovare le entità cerca i nomi nel testo. Chiediti: ne salvo più di uno? Ha dei dati suoi? Se sì, è un’entità."
      ),
      text(
        "Un solo valore, come il prezzo, non è un’entità. E non lo è l’azienda che usa il database, perché è una sola."
      ),
    ],
    needs: [FASI],
    title: "Le entità",
    unit: UNIT,
  }),

  skill({
    contains: [[ENTITA, 1]],
    example: {
      prompt: [
        text(
          "Una palestra salva i soci con nome, cognome e data di nascita. Salva i corsi con titolo e giorno. Disegna lo schema."
        ),
      ],
      steps: [
        [text("Le entità sono Socio e Corso.")],
        [
          text("Metto ogni dato nella sua entità. Il giorno è del corso."),
          schema(
            diagram([
              entity("Socio", [], ["nome", "cognome", "data_nascita"]),
              entity("Corso", [], ["titolo", "giorno"]),
            ])
          ),
        ],
      ],
    },
    exercises: [
      draw(
        "Di ogni libro servono titolo e anno. Disegna l’entità con gli attributi.",
        diagram([entity("Libro", [], ["titolo", "anno"])])
      ),
      draw(
        "Di ogni dipendente servono nome, cognome e stipendio. Disegna l’entità con gli attributi.",
        diagram([entity("Dipendente", [], ["nome", "cognome", "stipendio"])])
      ),
      {
        prompt: [
          text("Un negozio salva i clienti con nome, email e data di nascita."),
        ],
        steps: [
          askNumber("Quanti attributi ha Cliente?", 3),
          yesNo("Conviene aggiungere l’attributo età?", "no"),
        ],
      },
      draw(
        "Un cinema salva i film con titolo e durata. Salva le sale con numero e posti. Disegna entità e attributi.",
        diagram([
          entity("Film", [], ["titolo", "durata"]),
          entity("Sala", [], ["numero", "posti"]),
        ])
      ),
      {
        prompt: [
          text(
            "Un hotel salva le camere. Di ogni camera servono numero, piano e prezzo. Di ogni cliente servono nome e telefono."
          ),
        ],
        steps: [
          askWord("A quale entità appartiene il piano?", "Camera", [
            "camere",
            "stanza",
          ]),
          askNumber("Quanti attributi ci sono in tutto?", 5),
        ],
      },
      draw(
        "Un’officina salva le auto con targa, marca e modello. Salva i clienti con nome e telefono. Disegna entità e attributi.",
        diagram([
          entity("Auto", [], ["marca", "modello"], ["Automobile", "Macchina"]),
          entity("Cliente", [], ["nome", "telefono"]),
        ])
      ),
      {
        prompt: [
          text(
            "Un negozio salva gli acquisti con prezzo unitario, pezzi e data."
          ),
        ],
        steps: [
          yesNo(
            "Il totale si calcola dagli altri dati. Conviene salvarlo?",
            "no"
          ),
          askNumber("Quanti attributi servono?", 3),
        ],
      },
      draw(
        "Una casa editrice salva gli autori con nome, cognome e nazione. Salva i libri con titolo, pagine e prezzo. Salva le collane con nome e genere. Disegna entità e attributi.",
        diagram([
          entity("Autore", [], ["nome", "cognome", "nazione"]),
          entity("Libro", [], ["titolo", "pagine", "prezzo"]),
          entity("Collana", [], ["nome", "genere"]),
        ])
      ),
    ],
    id: ATTRIBUTI,
    lesson: [
      text(
        "Un attributo è un dato di un’entità. Si scrive dentro il rettangolo."
      ),
      schema(diagram([entity("Cliente", [], ["nome", "email", "citta"])])),
      text("Ogni attributo contiene un valore solo."),
      text(
        "L’indirizzo si divide: via, civico, città. Così puoi cercare per città."
      ),
      text(
        "Non salvare ciò che si calcola. L’età cambia ogni anno: salva la data di nascita."
      ),
      text("L’insieme dei valori possibili di un attributo si chiama dominio."),
    ],
    needs: [ENTITA],
    title: "Gli attributi",
    unit: UNIT,
  }),

  skill({
    contains: [
      [ATTRIBUTI, 1],
      [ENTITA, 0.5],
    ],
    example: {
      prompt: [
        text(
          "Di ogni studente servono nome, cognome e matricola. Scegli la chiave e disegna lo schema."
        ),
      ],
      steps: [
        [
          text(
            "Due studenti possono avere lo stesso nome e cognome. Non vanno bene."
          ),
        ],
        [
          text(
            "La matricola è diversa per ogni studente. È la chiave primaria."
          ),
          schema(
            diagram([entity("Studente", ["matricola"], ["nome", "cognome"])])
          ),
        ],
      ],
    },
    exercises: [
      draw(
        "Di ogni auto servono targa, marca e colore. Disegna l’entità e segna la chiave.",
        diagram([
          entity(
            "Auto",
            ["targa"],
            ["marca", "colore"],
            ["Automobile", "Macchina"]
          ),
        ])
      ),
      draw(
        "Di ogni libro servono isbn, titolo e anno. L’isbn è il codice del libro. Disegna l’entità e segna la chiave.",
        diagram([entity("Libro", ["isbn"], ["titolo", "anno"])])
      ),
      {
        prompt: [
          table(
            ["codice_fiscale", "nome", "cognome", "citta"],
            [
              ["NREANN80", "Anna", "Neri", "Siena"],
              ["RSSANN91", "Anna", "Rossi", "Siena"],
              ["NRELCU85", "Luca", "Neri", "Pisa"],
            ],
            "Persona"
          ),
        ],
        steps: [
          askWord("Quale attributo è la chiave primaria?", "codice_fiscale", [
            "codicefiscale",
          ]),
          yesNo("Nome potrebbe essere la chiave?", "no"),
        ],
      },
      draw(
        "Di ogni cliente servono nome e telefono. Nessuno dei due identifica il cliente. Aggiungi la chiave artificiale id e disegna l’entità.",
        diagram([entity("Cliente", ["id"], ["nome", "telefono"])])
      ),
      {
        prompt: [
          text(
            "Un cinema ha più sale. Ogni posto ha una fila e un numero. Nella stessa sala la coppia fila e numero non si ripete."
          ),
        ],
        steps: [
          yesNo("La fila da sola identifica un posto della sala?", "no"),
          askNumber(
            "Quanti attributi servono, insieme, per identificare un posto della sala?",
            2
          ),
        ],
      },
      draw(
        "Una scuola salva i professori con codice fiscale, nome e cognome. Salva le aule con numero e posti. Il numero è diverso per ogni aula. Chiama l’attributo codice_fiscale. Disegna lo schema con le chiavi.",
        diagram([
          entity(
            "Professore",
            ["codice_fiscale"],
            ["nome", "cognome"],
            ["Docente", "Insegnante"]
          ),
          entity("Aula", ["numero"], ["posti"]),
        ])
      ),
      {
        prompt: [
          text(
            "Di ogni utente di un sito servono email, password e nome. Due utenti non possono avere la stessa email. Si può cambiare email quando si vuole."
          ),
        ],
        steps: [
          askWord("Quale attributo è diverso per ogni utente?", "email", [
            "l’email",
            "e-mail",
            "mail",
          ]),
          yesNo(
            "La chiave non dovrebbe cambiare. Conviene aggiungere un id?",
            "sì"
          ),
        ],
      },
      draw(
        "Un negozio salva i prodotti con codice a barre, nome e prezzo. Salva i fornitori con partita iva, nome e città. Chiama le chiavi codice e partita_iva. Disegna lo schema.",
        diagram([
          {
            attributes: [
              {
                also: ["codice_a_barre", "codice_barre"],
                key: true,
                name: "codice",
              },
              { name: "nome" },
              { name: "prezzo" },
            ],
            name: "Prodotto",
          },
          entity("Fornitore", ["partita_iva"], ["nome", "citta"]),
        ])
      ),
    ],
    id: CHIAVE,
    lesson: [
      text("La chiave primaria identifica ogni istanza di un’entità."),
      text(
        "Ha tre regole. È sempre presente. Non si ripete. Non dovrebbe cambiare."
      ),
      text("Nello schema è sottolineata."),
      schema(diagram([entity("Auto", ["targa"], ["marca", "colore"])])),
      text(
        "Se nessun attributo va bene, aggiungi un numero: id. È una chiave artificiale."
      ),
      text("A volte serve più di un attributo insieme. È una chiave composta."),
    ],
    needs: [ATTRIBUTI],
    title: "La chiave primaria",
    unit: UNIT,
  }),

  skill({
    contains: [[CHIAVE, 0.5]],
    example: {
      prompt: [
        text(
          "In una scuola gli studenti frequentano le classi. I professori insegnano nelle classi. Quali associazioni ci sono?"
        ),
      ],
      steps: [
        [
          text(
            "Cerco i verbi. Frequentano unisce Studente e Classe. Insegnano unisce Professore e Classe."
          ),
        ],
        [
          text("Le associazioni sono due."),
          schema(
            diagram(
              [
                entity("Studente", []),
                entity("Classe", []),
                entity("Professore", []),
              ],
              [
                link("frequenta", ["Studente", "1,1"], ["Classe", "1,N"]),
                link("insegna", ["Professore", "0,N"], ["Classe", "1,N"]),
              ]
            )
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Un autore scrive libri.")],
        steps: [
          askWord("Quale verbo dà il nome all’associazione?", "scrive", [
            "scrivere",
          ]),
          askNumber("Quante entità unisce?", 2),
        ],
      },
      {
        prompt: [text("Un cliente fa ordini. Un ordine contiene prodotti.")],
        steps: [
          askNumber("Quante entità ci sono?", 3),
          askNumber("Quante associazioni ci sono?", 2),
        ],
      },
      {
        prompt: [
          text("Un medico visita i pazienti. Un medico lavora in un reparto."),
        ],
        steps: [
          askWord("Quale entità ha due associazioni?", "Medico", ["il medico"]),
          yesNo("Paziente e Reparto sono uniti da un’associazione?", "no"),
        ],
      },
      {
        prompt: [
          text(
            "Un utente di un sito di musica crea playlist. Una playlist contiene canzoni. Una canzone è cantata da un artista."
          ),
        ],
        steps: [
          askNumber("Quante entità ci sono?", 4),
          askNumber("Quante associazioni ci sono?", 3),
          askWord("Quale entità sta tra Playlist e Artista?", "Canzone", [
            "la canzone",
            "canzoni",
            "brano",
          ]),
        ],
      },
      {
        prompt: [
          text(
            "Uno studente mette in Libro l’attributo nome_autore. Nello schema c’è anche l’entità Autore."
          ),
        ],
        steps: [
          yesNo(
            "Il legame tra Libro e Autore va scritto come attributo?",
            "no"
          ),
          askWord("Con che cosa si rappresenta il legame?", "associazione", [
            "un’associazione",
            "con un’associazione",
            "relazione",
          ]),
        ],
      },
      {
        prompt: [
          text(
            "In un aeroporto un volo parte da una città. Un volo usa un aereo. Un passeggero prenota un volo."
          ),
        ],
        steps: [
          askNumber("Quante entità ci sono?", 4),
          askWord("Quale entità è unita a tutte le altre?", "Volo", [
            "il volo",
          ]),
        ],
      },
    ],
    id: ASSOCIAZIONI,
    lesson: [
      text(
        "Un’associazione è un legame tra due entità. Si disegna con un rombo."
      ),
      schema(classeStudente),
      text("Il nome è spesso un verbo: frequenta, scrive, acquista."),
      text(
        "Per trovare le associazioni cerca i verbi che uniscono due entità."
      ),
      text(
        "I numeri sulle linee sono le cardinalità. Le studi nei prossimi argomenti."
      ),
      text(
        "Errore tipico: mettere in Studente l’attributo id_classe. Nello schema E/R il legame è solo il rombo. La chiave esterna arriva dopo, con le tabelle."
      ),
    ],
    needs: [CHIAVE],
    title: "Le associazioni",
    unit: UNIT,
  }),

  skill({
    contains: [[ASSOCIAZIONI, 1]],
    example: {
      prompt: [
        text(
          "Uno studente sta in una classe. In una classe ci sono molti studenti. Di che tipo è l’associazione?"
        ),
      ],
      steps: [
        [text("Prendo uno studente. Quante classi ha al massimo? Una: 1.")],
        [text("Prendo una classe. Quanti studenti ha al massimo? Molti: N.")],
        [text("Un lato dà 1 e l’altro dà N. L’associazione è 1:N.")],
      ],
    },
    exercises: [
      classify(
        "Una persona ha un solo passaporto. Un passaporto è di una sola persona.",
        ["Quanti passaporti ha una persona, al massimo?", "1"],
        ["Di quante persone è un passaporto, al massimo?", "1"],
        "1:1"
      ),
      classify(
        "Una madre può avere molti figli. Un figlio ha una sola madre.",
        ["Quanti figli ha una madre, al massimo?", "N"],
        ["Quante madri ha un figlio, al massimo?", "1"],
        "1:N"
      ),
      classify(
        "Un attore recita in molti film. In un film recitano molti attori.",
        ["In quanti film recita un attore, al massimo?", "N"],
        ["Quanti attori ha un film, al massimo?", "N"],
        "N:N"
      ),
      classify(
        "Un cliente fa molti ordini. Un ordine è di un solo cliente.",
        ["Quanti ordini fa un cliente, al massimo?", "N"],
        ["Di quanti clienti è un ordine, al massimo?", "1"],
        "1:N"
      ),
      classify(
        "Un reparto ha un solo direttore. Un direttore dirige un solo reparto.",
        ["Quanti direttori ha un reparto, al massimo?", "1"],
        ["Quanti reparti dirige un direttore, al massimo?", "1"],
        "1:1"
      ),
      classify(
        "Una ricetta usa più ingredienti. Il sale è in tante ricette.",
        ["Quanti ingredienti ha una ricetta, al massimo?", "N"],
        ["In quante ricette sta un ingrediente, al massimo?", "N"],
        "N:N"
      ),
      classify(
        "Un hotel salva le prenotazioni. Ogni prenotazione riguarda una camera. La stessa camera si prenota in periodi diversi.",
        ["Quante camere ha una prenotazione, al massimo?", "1"],
        ["Quante prenotazioni ha una camera, al massimo?", "N"],
        "1:N"
      ),
      classify(
        "Un professore insegna più materie. La stessa materia può avere professori diversi, in classi diverse.",
        ["Quante materie insegna un professore, al massimo?", "N"],
        ["Quanti professori ha una materia, al massimo?", "N"],
        "N:N"
      ),
    ],
    id: MASSIMA,
    lesson: [
      text(
        "La cardinalità massima dice a quante istanze dell’altra entità si può collegare un’istanza."
      ),
      text("Conta solo se è una o se sono molte. Molte si scrive N."),
      text(
        "Fai sempre due domande, una per lato. Prendi una sola istanza e conta le altre."
      ),
      table(
        ["le due risposte", "tipo", "esempio"],
        [
          ["1 e 1", "1:1", "persona e passaporto"],
          ["1 e N", "1:N", "classe e studenti"],
          ["N e N", "N:N", "attori e film"],
        ]
      ),
    ],
    needs: [ASSOCIAZIONI],
    title: "La cardinalità massima: 1:1, 1:N, N:N",
    unit: UNIT,
  }),

  skill({
    contains: [[MASSIMA, 1]],
    example: {
      prompt: [
        text(
          "Un cliente può fare molti ordini, o nessuno. Ogni ordine è di un cliente. Disegna l’associazione fa tra Cliente e Ordine."
        ),
      ],
      steps: [
        [
          text(
            "Lato Cliente: un cliente fa da zero a molti ordini. Scrivo (0,N) vicino a Cliente."
          ),
        ],
        [
          text(
            "Lato Ordine: un ordine ha sempre un cliente e uno solo. Scrivo (1,1) vicino a Ordine."
          ),
          schema(
            diagram(
              [entity("Cliente", []), entity("Ordine", [])],
              [link("fa", ["Cliente", "0,N"], ["Ordine", "1,1"])]
            )
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          text("Ogni studente deve stare in una classe, e in una sola."),
        ],
        steps: [
          askWord("Qual è la minima dalla parte di Studente?", "1", ["uno"]),
          askWord("Qual è la massima dalla parte di Studente?", "1", ["uno"]),
        ],
      },
      {
        prompt: [
          text(
            "Un socio può iscriversi a più corsi. Può anche non iscriversi a nessuno."
          ),
        ],
        steps: [
          askWord("Qual è la minima dalla parte di Socio?", "0", ["zero"]),
          askWord("Qual è la massima dalla parte di Socio?", "N", ["molti"]),
        ],
      },
      draw(
        "Ogni città sta in una sola regione. Ogni regione ha almeno una città, e di solito molte. Disegna Citta, Regione e la loro associazione.",
        diagram(
          [entity("Citta", []), entity("Regione", [])],
          [link("sta", ["Citta", "1,1"], ["Regione", "1,N"])]
        )
      ),
      draw(
        "Un prodotto può avere una garanzia, oppure nessuna. Ogni garanzia è di un solo prodotto. Disegna Prodotto, Garanzia e la loro associazione.",
        diagram(
          [entity("Prodotto", []), entity("Garanzia", [])],
          [link("ha", ["Prodotto", "0,1"], ["Garanzia", "1,1"])]
        )
      ),
      draw(
        "Un attore recita in uno o più film. Un film può avere molti attori. Un cartone animato non ne ha nessuno. Disegna Attore, Film e la loro associazione.",
        diagram(
          [entity("Attore", []), entity("Film", [])],
          [link("recita", ["Attore", "1,N"], ["Film", "0,N"])]
        )
      ),
      draw(
        "Un dipendente lavora in un solo reparto, sempre. Un reparto appena creato può non avere ancora dipendenti. Di solito ne ha molti. Disegna Dipendente, Reparto e la loro associazione.",
        diagram(
          [entity("Dipendente", [], [], ["Impiegato"]), entity("Reparto", [])],
          [link("lavora", ["Dipendente", "1,1"], ["Reparto", "0,N"])]
        )
      ),
      draw(
        "Un’auto aziendale può essere data a un dipendente, o restare libera. Un dipendente riceve al massimo un’auto, e molti non la ricevono. Disegna Auto, Dipendente e la loro associazione.",
        diagram(
          [
            entity("Auto", [], [], ["Automobile", "Macchina"]),
            entity("Dipendente", [], [], ["Impiegato"]),
          ],
          [link("assegnata", ["Auto", "0,1"], ["Dipendente", "0,1"])]
        )
      ),
      draw(
        "Un utente può scrivere recensioni su un ristorante. Ogni recensione è di un solo utente e riguarda un solo ristorante. Ci sono utenti e ristoranti senza recensioni. Disegna Utente, Recensione, Ristorante e le due associazioni.",
        diagram(
          [
            entity("Utente", []),
            entity("Recensione", []),
            entity("Ristorante", []),
          ],
          [
            link("scrive", ["Utente", "0,N"], ["Recensione", "1,1"]),
            link("riguarda", ["Recensione", "1,1"], ["Ristorante", "0,N"]),
          ]
        )
      ),
    ],
    id: MINIMA,
    lesson: [
      text(
        "La cardinalità minima dice se il legame è obbligatorio. 1 vuol dire obbligatorio. 0 vuol dire facoltativo."
      ),
      text("Si scrive insieme alla massima, tra parentesi: (minima, massima)."),
      table(
        ["scrittura", "si legge"],
        [
          ["(0,1)", "nessuno o uno"],
          ["(1,1)", "uno, sempre"],
          ["(0,N)", "nessuno, uno o molti"],
          ["(1,N)", "almeno uno"],
        ]
      ),
      text(
        "La coppia sta vicino all’entità da cui parti. Conta quante volte una sua istanza partecipa."
      ),
      text(
        "Le parole utili: «può» vuol dire 0. «Deve» e «ogni» vogliono dire 1."
      ),
    ],
    needs: [MASSIMA],
    title: "La cardinalità minima: obbligatoria o facoltativa",
    unit: UNIT,
  }),

  skill({
    contains: [[MINIMA, 1]],
    example: {
      prompt: [
        text("Scrivi le regole di lettura di questa associazione."),
        schema(classeStudente),
      ],
      steps: [
        [
          text(
            "Parto da Studente. Vicino c’è (1,1). Ogni studente deve frequentare una sola classe."
          ),
        ],
        [
          text(
            "Parto da Classe. Vicino c’è (0,N). Ogni classe può essere frequentata da uno o più studenti."
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          schema(
            diagram(
              [entity("Cliente", []), entity("Ordine", [])],
              [link("fa", ["Cliente", "0,N"], ["Ordine", "1,1"])]
            )
          ),
        ],
        steps: [
          askWord(
            "Ogni cliente … fare uno o più ordini. Scrivi può o deve.",
            "può"
          ),
          askWord(
            "Ogni ordine … essere fatto da un solo cliente. Scrivi può o deve.",
            "deve"
          ),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [entity("Autore", []), entity("Libro", [])],
              [link("scrive", ["Autore", "1,N"], ["Libro", "1,N"])]
            )
          ),
        ],
        steps: [
          yesNo("Un libro può avere due autori?", "sì"),
          yesNo("Un libro può non avere autori?", "no"),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [entity("Corso", []), entity("Istruttore", [])],
              [link("tiene", ["Corso", "0,1"], ["Istruttore", "0,N"])]
            )
          ),
        ],
        steps: [
          yesNo("Un corso può non avere un istruttore?", "sì"),
          yesNo("Un corso può avere due istruttori?", "no"),
          yesNo("Un istruttore può tenere tre corsi?", "sì"),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [entity("Medico", []), entity("Paziente", [])],
              [link("cura", ["Medico", "0,N"], ["Paziente", "1,1"])]
            )
          ),
        ],
        steps: [
          yesNo("Un paziente può avere due medici?", "no"),
          yesNo("Un medico può non avere pazienti?", "sì"),
          askWord("Di che tipo è l’associazione?", "1:N", kindOf["1:N"]),
        ],
      },
      draw(
        "Le regole di lettura sono due. Ogni film deve essere proiettato in una o più sale. Ogni sala può proiettare uno o più film. Disegna Film, Sala e l’associazione.",
        diagram(
          [entity("Film", []), entity("Sala", [])],
          [link("proiettato", ["Film", "1,N"], ["Sala", "0,N"])]
        )
      ),
      draw(
        "Le regole di lettura sono due. Ogni contratto deve essere firmato da un solo dipendente. Ogni dipendente deve firmare un solo contratto. Disegna Contratto, Dipendente e l’associazione.",
        diagram(
          [entity("Contratto", []), entity("Dipendente", [])],
          [link("firma", ["Contratto", "1,1"], ["Dipendente", "1,1"])]
        )
      ),
    ],
    id: LETTURA,
    lesson: [
      text("Ogni associazione si legge in due frasi, una per verso."),
      text(
        "La minima sceglie il verbo. Con 1 scrivi «deve». Con 0 scrivi «può»."
      ),
      text(
        "La massima sceglie la quantità. Con 1 scrivi «un solo». Con N scrivi «uno o più»."
      ),
      text("Esempio con (0,N) vicino a Cliente:"),
      text("Ogni cliente può fare uno o più ordini."),
      text(
        "Le regole di lettura servono a controllare lo schema. Se una frase suona falsa, la cardinalità è sbagliata."
      ),
    ],
    needs: [MINIMA],
    title: "Le regole di lettura",
    unit: UNIT,
  }),

  skill({
    contains: [[MINIMA, 1]],
    example: {
      prompt: [
        text(
          "Gli studenti danno esami delle materie. Di ogni esame serve il voto. Dove va il voto?"
        ),
      ],
      steps: [
        [
          text(
            "Non va in Studente: uno studente ha molti voti. Non va in Materia: una materia ha molti voti."
          ),
        ],
        [
          text(
            "Il voto riguarda la coppia studente e materia. È un attributo dell’associazione."
          ),
          schema(
            diagram(
              [
                entity("Studente", ["matricola"], ["nome"]),
                entity("Materia", ["id"], ["nome"]),
              ],
              [link("esame", ["Studente", "0,N"], ["Materia", "0,N"], ["voto"])]
            )
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          text(
            "Un socio si iscrive a più corsi, e ogni corso ha più soci. Serve la data di ogni iscrizione."
          ),
        ],
        steps: [
          yesNo("La data va in Socio?", "no"),
          yesNo("La data va in Corso?", "no"),
          yesNo("La data va nell’associazione?", "sì"),
        ],
      },
      {
        prompt: [
          text(
            "Un attore recita in più film con ruoli diversi. Un film ha più attori, un titolo e un anno."
          ),
        ],
        steps: [
          askWord("Quale dato è un attributo dell’associazione?", "ruolo", [
            "il ruolo",
            "ruoli",
          ]),
        ],
      },
      draw(
        "Un socio si iscrive a nessuno o molti corsi. Un corso ha nessuno o molti soci. Serve la data di iscrizione. Disegna Socio, Corso e l’associazione con l’attributo data.",
        diagram(
          [entity("Socio", []), entity("Corso", [])],
          [link("iscrizione", ["Socio", "0,N"], ["Corso", "0,N"], ["data"])]
        )
      ),
      draw(
        "Una ricetta usa uno o più ingredienti. Un ingrediente può stare in molte ricette, o in nessuna. Di ogni ingrediente di una ricetta serve la quantita. Disegna Ricetta, Ingrediente e l’associazione.",
        diagram(
          [entity("Ricetta", []), entity("Ingrediente", [])],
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
      draw(
        "Un ordine contiene uno o più prodotti. Un prodotto può stare in molti ordini, o in nessuno. Servono i pezzi di ogni prodotto nell’ordine. L’ordine ha numero, che è la chiave, e data. Il prodotto ha codice, che è la chiave, e nome. Disegna lo schema.",
        diagram(
          [
            entity("Ordine", ["numero"], ["data"]),
            entity("Prodotto", ["codice"], ["nome"]),
          ],
          [link("contiene", ["Ordine", "1,N"], ["Prodotto", "0,N"], ["pezzi"])]
        )
      ),
      draw(
        "Un impiegato può lavorare a molti progetti, o a nessuno. Un progetto ha almeno un impiegato. Servono le ore e il ruolo di ogni impiegato in ogni progetto. L’impiegato ha id, che è la chiave, e nome. Il progetto ha id, che è la chiave, e titolo. Disegna lo schema.",
        diagram(
          [
            entity("Impiegato", ["id"], ["nome"], ["Dipendente"]),
            entity("Progetto", ["id"], ["titolo"]),
          ],
          [
            link(
              "lavora",
              ["Impiegato", "0,N"],
              ["Progetto", "1,N"],
              ["ore", "ruolo"]
            ),
          ]
        )
      ),
    ],
    id: ATTRIBUTI_ASSOCIAZIONE,
    lesson: [
      text("Anche un’associazione può avere attributi."),
      text(
        "Succede quando un dato riguarda la coppia, e non una sola delle due entità."
      ),
      text(
        "Esempio: la data di iscrizione. Non è del socio, perché ha più iscrizioni. Non è del corso, perché ha più iscritti."
      ),
      schema(
        diagram(
          [
            entity("Socio", ["id"], ["nome"]),
            entity("Corso", ["id"], ["titolo"]),
          ],
          [link("iscrizione", ["Socio", "0,N"], ["Corso", "0,N"], ["data"])]
        )
      ),
      text(
        "Serve quasi sempre nelle associazioni N:N. Nella 1:N il dato può stare nell’entità dal lato 1."
      ),
    ],
    needs: [MINIMA],
    title: "Gli attributi di un’associazione",
    unit: UNIT,
  }),

  skill({
    contains: [[MINIMA, 1]],
    example: {
      prompt: [
        text(
          "Ogni impiegato può avere un capo, che è un altro impiegato. Un capo può avere molti sottoposti. Disegna lo schema."
        ),
      ],
      steps: [
        [
          text(
            "Il capo è anche lui un impiegato. Non serve una nuova entità Capo."
          ),
        ],
        [
          text("L’associazione parte da Impiegato e torna a Impiegato."),
          text(
            "Come sottoposto ha al massimo un capo: (0,1). Come capo ha da zero a molti sottoposti: (0,N)."
          ),
          schema(
            diagram(
              [entity("Impiegato", ["id"], ["nome"])],
              [link("dirige", ["Impiegato", "0,N"], ["Impiegato", "0,1"])]
            )
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Un utente di un social segue altri utenti.")],
        steps: [
          askNumber("Quante entità servono?", 1),
          yesNo("L’associazione è ricorsiva?", "sì"),
        ],
      },
      {
        prompt: [text("Un cliente segue un negozio su un sito.")],
        steps: [
          askNumber("Quante entità servono?", 2),
          yesNo("L’associazione è ricorsiva?", "no"),
        ],
      },
      draw(
        "Un utente può seguire molti altri utenti, o nessuno. Può essere seguito da molti, o da nessuno. Disegna Utente e l’associazione segue.",
        diagram(
          [entity("Utente", [])],
          [link("segue", ["Utente", "0,N"], ["Utente", "0,N"])]
        )
      ),
      draw(
        "Una categoria può stare dentro una sola categoria più grande, o in nessuna. Una categoria può contenerne molte, o nessuna. Disegna Categoria, con id come chiave e nome, e l’associazione contiene.",
        diagram(
          [entity("Categoria", ["id"], ["nome"])],
          [link("contiene", ["Categoria", "0,N"], ["Categoria", "0,1"])]
        )
      ),
      draw(
        "Un film può essere il seguito di un solo altro film, o di nessuno. Un film può avere al massimo un seguito. Disegna Film, con id come chiave e titolo, e l’associazione seguito.",
        diagram(
          [entity("Film", ["id"], ["titolo"])],
          [link("seguito", ["Film", "0,1"], ["Film", "0,1"])]
        )
      ),
      draw(
        "Un prodotto è fatto di altri prodotti, o di nessuno. Un prodotto può far parte di molti prodotti, o di nessuno. Serve la quantita di ogni pezzo. Disegna Prodotto, con codice come chiave e nome, e l’associazione composto.",
        diagram(
          [entity("Prodotto", ["codice"], ["nome"])],
          [
            link(
              "composto",
              ["Prodotto", "0,N"],
              ["Prodotto", "0,N"],
              ["quantita"]
            ),
          ]
        )
      ),
    ],
    id: RICORSIVA,
    lesson: [
      text(
        "Un’associazione può unire un’entità a se stessa. Si dice ricorsiva."
      ),
      text("Esempio: un impiegato dirige altri impiegati."),
      schema(
        diagram(
          [entity("Impiegato", ["id"], ["nome"])],
          [link("dirige", ["Impiegato", "0,N"], ["Impiegato", "0,1"])]
        )
      ),
      text(
        "Le due linee sono due ruoli. Qui un ruolo è il capo e l’altro è il sottoposto."
      ),
      text("Per le cardinalità fai le solite due domande, una per ruolo."),
      text("Nell’editor scegli la stessa entità in tutti e due i campi."),
    ],
    needs: [MINIMA],
    title: "Le associazioni ricorsive",
    unit: UNIT,
  }),

  skill({
    contains: [[MINIMA, 1]],
    example: {
      prompt: [
        text(
          "Un volo parte da un aeroporto e arriva in un aeroporto. Disegna lo schema."
        ),
      ],
      steps: [
        [
          text(
            "Le entità sono Volo e Aeroporto. I legami sono due, con significati diversi: parte e arriva."
          ),
        ],
        [
          text("Disegno due rombi tra le stesse entità."),
          schema(
            diagram(
              [entity("Volo", ["codice"]), entity("Aeroporto", ["sigla"])],
              [
                link("parte", ["Volo", "1,1"], ["Aeroporto", "0,N"]),
                link("arriva", ["Volo", "1,1"], ["Aeroporto", "0,N"]),
              ]
            )
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          text(
            "Una partita ha una squadra di casa e una squadra ospite. Tutte e due sono squadre del campionato."
          ),
        ],
        steps: [
          askNumber("Quante entità servono?", 2),
          askNumber("Quante associazioni servono?", 2),
        ],
      },
      {
        prompt: [
          text(
            "Un reparto ha molti dipendenti. Uno dei dipendenti dirige il reparto."
          ),
        ],
        steps: [
          askNumber("Quante associazioni ci sono tra Reparto e Dipendente?", 2),
          yesNo("Serve l’entità Direttore?", "no"),
        ],
      },
      draw(
        "Una partita ha sempre una squadra di casa e una squadra ospite. Una squadra gioca molte partite, o nessuna, sia in casa sia fuori. Disegna Partita, Squadra e le associazioni casa e ospite.",
        diagram(
          [entity("Partita", []), entity("Squadra", [])],
          [
            link("casa", ["Partita", "1,1"], ["Squadra", "0,N"]),
            link("ospite", ["Partita", "1,1"], ["Squadra", "0,N"]),
          ]
        )
      ),
      draw(
        "Un messaggio ha sempre un mittente e un destinatario, che sono utenti. Un utente invia e riceve molti messaggi, o nessuno. Disegna Messaggio, con id come chiave e testo, Utente, con id come chiave e nome, e le associazioni invia e riceve.",
        diagram(
          [
            entity("Messaggio", ["id"], ["testo"]),
            entity("Utente", ["id"], ["nome"]),
          ],
          [
            link("invia", ["Messaggio", "1,1"], ["Utente", "0,N"]),
            link("riceve", ["Messaggio", "1,1"], ["Utente", "0,N"]),
          ]
        )
      ),
      draw(
        "Ogni dipendente lavora in un solo reparto. Ogni reparto ha almeno un dipendente. Ogni reparto è diretto da un solo dipendente. Un dipendente dirige al massimo un reparto. Disegna Dipendente, Reparto e le associazioni lavora e dirige.",
        diagram(
          [entity("Dipendente", [], [], ["Impiegato"]), entity("Reparto", [])],
          [
            link("lavora", ["Dipendente", "1,1"], ["Reparto", "1,N"]),
            link("dirige", ["Dipendente", "0,1"], ["Reparto", "1,1"]),
          ]
        )
      ),
      draw(
        "In un sito di annunci ogni annuncio è pubblicato da un solo utente. Un utente può pubblicare molti annunci, o nessuno. Un utente può salvare molti annunci tra i preferiti, o nessuno. Un annuncio può essere salvato da molti utenti, o da nessuno. Disegna Utente, Annuncio e le associazioni pubblica e salva.",
        diagram(
          [entity("Utente", []), entity("Annuncio", [])],
          [
            link("pubblica", ["Utente", "0,N"], ["Annuncio", "1,1"]),
            link("salva", ["Utente", "0,N"], ["Annuncio", "0,N"]),
          ]
        )
      ),
    ],
    id: DUE_LEGAMI,
    lesson: [
      text(
        "Due entità possono avere più di un legame. Ogni legame ha il suo rombo e le sue cardinalità."
      ),
      schema(
        diagram(
          [entity("Partita", ["id"]), entity("Squadra", ["id"], ["nome"])],
          [
            link("casa", ["Partita", "1,1"], ["Squadra", "0,N"]),
            link("ospite", ["Partita", "1,1"], ["Squadra", "0,N"]),
          ]
        )
      ),
      text(
        "Chiediti se il verbo è lo stesso. Pubblicare un annuncio e salvarlo sono due fatti diversi. Servono due associazioni."
      ),
      text("Dai a ogni associazione un nome chiaro, così non si confondono."),
    ],
    needs: [MINIMA],
    title: "Due associazioni tra le stesse entità",
    unit: UNIT,
  }),

  skill({
    contains: [[ATTRIBUTI_ASSOCIAZIONE, 1]],
    example: {
      prompt: [
        text(
          "Un cliente prenota camere di hotel. Può prenotare la stessa camera più volte, in date diverse. Disegna lo schema."
        ),
      ],
      steps: [
        [
          text(
            "Con un’associazione N:N la coppia cliente e camera esiste una volta sola. Qui invece si ripete."
          ),
        ],
        [
          text(
            "Allora la prenotazione diventa un’entità, con la sua chiave e le sue date."
          ),
          schema(
            diagram(
              [
                entity("Cliente", ["id"], ["nome"]),
                entity("Prenotazione", ["id"], ["arrivo", "partenza"]),
                entity("Camera", ["numero"]),
              ],
              [
                link("fa", ["Cliente", "0,N"], ["Prenotazione", "1,1"]),
                link("riguarda", ["Prenotazione", "1,1"], ["Camera", "0,N"]),
              ]
            )
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          text(
            "Un lettore prende in prestito dei libri. Può prendere lo stesso libro due volte, in mesi diversi."
          ),
        ],
        steps: [
          yesNo("La coppia lettore e libro può ripetersi?", "sì"),
          yesNo("Prestito deve essere un’entità?", "sì"),
        ],
      },
      {
        prompt: [
          text(
            "Uno studente sceglie i corsi di recupero. Può scegliere ogni corso una volta sola. Serve solo la data della scelta."
          ),
        ],
        steps: [
          yesNo("La coppia studente e corso può ripetersi?", "no"),
          yesNo("Basta un’associazione con l’attributo data?", "sì"),
        ],
      },
      draw(
        "Un lettore può fare molti prestiti, o nessuno. Un libro può essere prestato molte volte, o mai. Ogni prestito è di un lettore e di un libro. Del prestito servono id, che è la chiave, e data. Disegna Lettore, Prestito, Libro e le due associazioni.",
        diagram(
          [
            entity("Lettore", []),
            entity("Prestito", ["id"], ["data"]),
            entity("Libro", []),
          ],
          [
            link("fa", ["Lettore", "0,N"], ["Prestito", "1,1"]),
            link("riguarda", ["Prestito", "1,1"], ["Libro", "0,N"]),
          ]
        )
      ),
      draw(
        "Un medico visita molti pazienti, anche più volte lo stesso. Ogni visita ha id, che è la chiave, data e diagnosi. Ogni visita è di un medico e di un paziente. Possono esserci medici e pazienti senza visite. Disegna Medico, Visita, Paziente e le due associazioni.",
        diagram(
          [
            entity("Medico", [], [], ["Dottore"]),
            entity("Visita", ["id"], ["data", "diagnosi"]),
            entity("Paziente", []),
          ],
          [
            link("esegue", ["Medico", "0,N"], ["Visita", "1,1"]),
            link("riceve", ["Visita", "1,1"], ["Paziente", "0,N"]),
          ]
        )
      ),
      draw(
        "Un utente noleggia bici. Ogni noleggio ha id, che è la chiave, inizio e fine. Ogni noleggio è di un utente e di una bici. Un utente e una bici possono avere molti noleggi, o nessuno. L’utente ha id, che è la chiave, e nome. La bici ha codice, che è la chiave. Disegna lo schema.",
        diagram(
          [
            entity("Utente", ["id"], ["nome"], ["Cliente"]),
            entity("Noleggio", ["id"], ["inizio", "fine"]),
            entity("Bici", ["codice"], [], ["Bicicletta"]),
          ],
          [
            link("fa", ["Utente", "0,N"], ["Noleggio", "1,1"]),
            link("usa", ["Noleggio", "1,1"], ["Bici", "0,N"]),
          ]
        )
      ),
      draw(
        "Un cliente compra biglietti per gli spettacoli, anche più biglietti per lo stesso. Ogni biglietto ha numero, che è la chiave, e prezzo. È di un solo cliente e vale per un solo spettacolo. Lo spettacolo ha id, che è la chiave, titolo e data. Il cliente ha id, che è la chiave, e nome. Clienti e spettacoli possono non avere biglietti. Disegna lo schema.",
        diagram(
          [
            entity("Cliente", ["id"], ["nome"]),
            entity("Biglietto", ["numero"], ["prezzo"]),
            entity("Spettacolo", ["id"], ["titolo", "data"]),
          ],
          [
            link("compra", ["Cliente", "0,N"], ["Biglietto", "1,1"]),
            link("vale", ["Biglietto", "1,1"], ["Spettacolo", "0,N"]),
          ]
        )
      ),
    ],
    id: NN_ENTITA,
    lesson: [
      text(
        "In un’associazione N:N ogni coppia esiste una volta sola. Anna è iscritta a Yoga, oppure no."
      ),
      text(
        "A volte la stessa coppia si ripete. Anna prende in prestito lo stesso libro due volte."
      ),
      text(
        "Allora il legame diventa un’entità: Prestito. Ha la sua chiave e due associazioni 1:N."
      ),
      schema(
        diagram(
          [
            entity("Lettore", ["id"]),
            entity("Prestito", ["id"], ["data"]),
            entity("Libro", ["isbn"]),
          ],
          [
            link("fa", ["Lettore", "0,N"], ["Prestito", "1,1"]),
            link("riguarda", ["Prestito", "1,1"], ["Libro", "0,N"]),
          ]
        )
      ),
      text(
        "La domanda da fare è una: la stessa coppia può ripetersi? Se sì, serve un’entità."
      ),
    ],
    needs: [ATTRIBUTI_ASSOCIAZIONE],
    title: "Quando un’associazione diventa un’entità",
    unit: UNIT,
  }),

  theory({
    after: [NN_ENTITA],
    id: SPECIALIZZAZIONE,
    items: [
      recall(
        `${SPECIALIZZAZIONE}.padre`,
        "Persona si divide in Studente e Docente. Come si chiama l’entità Persona?",
        "entità padre",
        [
          "padre",
          "superentità",
          "entità genitore",
          "genitore",
          "entità generale",
          "superclasse",
        ]
      ),
      recall(
        `${SPECIALIZZAZIONE}.eredita`,
        "Come si dice quando le entità figlie ricevono gli attributi del padre?",
        "ereditarietà",
        ["eredità", "ereditano", "ereditare", "l’ereditarietà"]
      ),
      explain(
        `${SPECIALIZZAZIONE}.tabelle`,
        "Che cos’è una generalizzazione? In quali modi si traduce in tabelle?",
        "Una generalizzazione collega un’entità padre a entità figlie, che ereditano i suoi attributi. Si traduce in tre modi: una sola tabella con un campo tipo, una tabella per ogni figlia, oppure una tabella per il padre e una per ogni figlia.",
        [
          [
            "definizione",
            "Un’entità padre raccoglie ciò che le figlie hanno in comune, e le figlie ereditano i suoi attributi",
          ],
          [
            "modi",
            "Indica almeno due modi per tradurla: una tabella unica con il tipo, una tabella per ogni figlia, oppure padre e figlie in tabelle separate",
          ],
        ],
        [["esempio", "Fa un esempio, come Persona con Studente e Docente"]]
      ),
    ],
    lesson: [
      text(
        "Studente e Docente hanno dati in comune: nome, cognome, data di nascita."
      ),
      text(
        "Puoi creare un’entità padre, Persona, con i dati comuni. Studente e Docente sono le figlie."
      ),
      text(
        "Le figlie ereditano gli attributi del padre. In più hanno i propri: la matricola, lo stipendio."
      ),
      text(
        "Andare dalle figlie al padre si chiama generalizzazione. Il verso opposto è la specializzazione."
      ),
      text(
        "Le tabelle non hanno padri e figlie. I modi per tradurle sono tre."
      ),
      table(
        ["modo", "risultato"],
        [
          ["una tabella sola", "Persona con un campo tipo"],
          ["una per figlia", "Studente e Docente, con i dati comuni ripetuti"],
          ["padre e figlie", "Persona, Studente e Docente collegate"],
        ]
      ),
    ],
    title: "Generalizzazione e specializzazione",
    unit: UNIT,
  }),

  skill({
    contains: [
      [MINIMA, 1],
      [CHIAVE, 1],
      [NN_ENTITA, 0.5],
    ],
    example: {
      prompt: paragraphs(
        "Una scuola ha classi, con id, nome e aula. Ogni studente ha matricola e nome, e sta in una sola classe. Ogni classe ha almeno uno studente. Ogni studente riceve voti, o nessuno. Di ogni voto servono id e valore. Disegna lo schema."
      ),
      steps: [
        [
          text(
            "Entità e attributi: Classe (id, nome, aula), Studente (matricola, nome), Voto (id, valore)."
          ),
        ],
        [text("Associazioni: Studente sta in Classe. Studente riceve Voto.")],
        [
          text("Cardinalità: faccio due domande per ogni associazione."),
          schema(
            diagram(
              [
                entity("Classe", ["id"], ["nome", "aula"]),
                entity("Studente", ["matricola"], ["nome"]),
                entity("Voto", ["id"], ["valore"]),
              ],
              [
                link("sta", ["Studente", "1,1"], ["Classe", "1,N"]),
                link("riceve", ["Studente", "0,N"], ["Voto", "1,1"]),
              ]
            )
          ),
        ],
      ],
    },
    exercises: [
      draw(
        "Un negozio ha clienti, con id e nome. Un cliente può fare molti ordini, o nessuno. Un ordine ha numero e data, ed è di un solo cliente. Ogni ordine ha una sola consegna, sempre. Una consegna ha id e indirizzo, ed è di un solo ordine. La chiave di Ordine è numero. Disegna lo schema.",
        diagram(
          [
            entity("Cliente", ["id"], ["nome"]),
            entity("Ordine", ["numero"], ["data"]),
            entity("Consegna", ["id"], ["indirizzo"]),
          ],
          [
            link("fa", ["Cliente", "0,N"], ["Ordine", "1,1"]),
            link("ha", ["Ordine", "1,1"], ["Consegna", "1,1"]),
          ]
        )
      ),
      draw(
        "Una casa editrice ha autori, con id e nome. Un autore scrive uno o più libri. Un libro ha isbn e titolo, e ha uno o più autori. Ogni libro sta in una sola collana. Una collana ha id e nome, e può essere ancora vuota. Disegna lo schema.",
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
      draw(
        "Un’officina ha clienti, con id e telefono. Un cliente ha una o più auto. Un’auto ha targa e modello, ed è di un solo cliente. Un’auto può avere molte riparazioni, o nessuna. Una riparazione ha id, data e costo, e riguarda una sola auto. Disegna lo schema.",
        diagram(
          [
            entity("Cliente", ["id"], ["telefono"]),
            entity("Auto", ["targa"], ["modello"], ["Automobile", "Macchina"]),
            entity("Riparazione", ["id"], ["data", "costo"]),
          ],
          [
            link("possiede", ["Cliente", "1,N"], ["Auto", "1,1"]),
            link("riguarda", ["Riparazione", "1,1"], ["Auto", "0,N"]),
          ]
        )
      ),
      draw(
        "In una palestra un istruttore, con id e nome, tiene molti corsi, o nessuno. Un corso ha id e titolo. Può non avere ancora un istruttore, e non ne ha mai più di uno. Un socio, con id e nome, si iscrive a molti corsi, o a nessuno. Un corso può avere molti soci, o nessuno. Serve la data di iscrizione. Disegna lo schema.",
        diagram(
          [
            entity("Istruttore", ["id"], ["nome"]),
            entity("Corso", ["id"], ["titolo"]),
            entity("Socio", ["id"], ["nome"]),
          ],
          [
            link("tiene", ["Istruttore", "0,N"], ["Corso", "0,1"]),
            link("iscrizione", ["Socio", "0,N"], ["Corso", "0,N"], ["data"]),
          ]
        )
      ),
      draw(
        "Un cinema ha sale, con numero e posti. Ha film, con id e titolo. Una proiezione, con id, data e ora, mostra un solo film in una sola sala. Lo stesso film passa più volte nella stessa sala. Film e sale possono non avere proiezioni. La chiave di Sala è numero. Disegna lo schema.",
        diagram(
          [
            entity("Sala", ["numero"], ["posti"]),
            entity("Film", ["id"], ["titolo"]),
            entity("Proiezione", ["id"], ["data", "ora"]),
          ],
          [
            link("in", ["Proiezione", "1,1"], ["Sala", "0,N"]),
            link("mostra", ["Proiezione", "1,1"], ["Film", "0,N"]),
          ]
        )
      ),
      draw(
        "Un’azienda ha reparti, con id e nome. Ogni impiegato, con id e nome, lavora in un solo reparto. Un reparto ha almeno un impiegato. Un impiegato può avere un solo capo, che è un impiegato, o nessuno. Un capo dirige molti impiegati. Gli impiegati lavorano ai progetti, con id e titolo. Un impiegato ha molti progetti, o nessuno. Un progetto ha almeno un impiegato. Servono le ore. Disegna lo schema.",
        diagram(
          [
            entity("Reparto", ["id"], ["nome"]),
            entity("Impiegato", ["id"], ["nome"], ["Dipendente"]),
            entity("Progetto", ["id"], ["titolo"]),
          ],
          [
            link("lavora", ["Impiegato", "1,1"], ["Reparto", "1,N"]),
            link("dirige", ["Impiegato", "0,N"], ["Impiegato", "0,1"]),
            link(
              "partecipa",
              ["Impiegato", "0,N"],
              ["Progetto", "1,N"],
              ["ore"]
            ),
          ]
        )
      ),
    ],
    id: TESTO,
    lesson: [
      text("Per passare dal testo allo schema segui sempre lo stesso ordine."),
      text("1. Cerca i nomi. Decidi quali sono entità e quali attributi."),
      text("2. Scegli la chiave di ogni entità."),
      text(
        "3. Cerca i verbi. Ogni verbo che unisce due entità è un’associazione."
      ),
      text(
        "4. Per ogni associazione fai le due domande e scrivi le cardinalità."
      ),
      text("5. Metti gli attributi delle associazioni."),
      text("6. Rileggi lo schema ad alta voce con le regole di lettura."),
    ],
    needs: [NN_ENTITA, LETTURA],
    title: "Dal testo allo schema: tre entità",
    unit: UNIT,
  }),

  skill({
    contains: [[TESTO, 1]],
    example: {
      prompt: paragraphs(
        "Una biblioteca presta libri. Di ogni libro servono isbn e titolo. Un libro è scritto da uno o più autori, con id e nome. La biblioteca ha più copie di un libro, con codice e stato. Un lettore, con tessera e nome, prende in prestito le copie. Di ogni prestito servono id, inizio e fine."
      ),
      steps: [
        [
          text(
            "Attenzione: il lettore porta a casa una copia, non il libro in generale. Servono due entità: Libro e Copia."
          ),
        ],
        [
          text(
            "La stessa copia va allo stesso lettore più volte. Prestito è un’entità."
          ),
        ],
        [
          schema(
            diagram(
              [
                entity("Autore", ["id"], ["nome"]),
                entity("Libro", ["isbn"], ["titolo"]),
                entity("Copia", ["codice"], ["stato"]),
                entity("Prestito", ["id"], ["inizio", "fine"]),
                entity("Lettore", ["tessera"], ["nome"]),
              ],
              [
                link("scrive", ["Autore", "1,N"], ["Libro", "1,N"]),
                link("copia di", ["Copia", "1,1"], ["Libro", "0,N"]),
                link("riguarda", ["Prestito", "1,1"], ["Copia", "0,N"]),
                link("fa", ["Lettore", "0,N"], ["Prestito", "1,1"]),
              ]
            )
          ),
        ],
      ],
    },
    exercises: [
      draw(
        "Un sito vende prodotti. Un prodotto ha codice e nome, e sta in una sola categoria. Una categoria ha id e nome, e può essere vuota. Un cliente, con id ed email, fa molti ordini, o nessuno. Un ordine ha numero e data, ed è di un solo cliente. Un ordine contiene uno o più prodotti. Un prodotto può stare in molti ordini, o in nessuno. Servono i pezzi. La chiave di Prodotto è codice, quella di Ordine è numero. Disegna lo schema.",
        diagram(
          [
            entity("Prodotto", ["codice"], ["nome"]),
            entity("Categoria", ["id"], ["nome"]),
            entity("Cliente", ["id"], ["email"], ["Utente"]),
            entity("Ordine", ["numero"], ["data"]),
          ],
          [
            link("appartiene", ["Prodotto", "1,1"], ["Categoria", "0,N"]),
            link("fa", ["Cliente", "0,N"], ["Ordine", "1,1"]),
            link("contiene", ["Ordine", "1,N"], ["Prodotto", "0,N"], ["pezzi"]),
          ]
        )
      ),
      draw(
        "Un ospedale ha reparti, con id e nome. Ogni medico, con matricola e cognome, lavora in un solo reparto. Un reparto ha almeno un medico. Un paziente, con codice fiscale e cognome, riceve molte visite, o nessuna. Una visita, con id e data, è di un solo medico e di un solo paziente. Un medico può non avere visite. Chiama la chiave di Paziente codice_fiscale. Disegna lo schema.",
        diagram(
          [
            entity("Reparto", ["id"], ["nome"]),
            entity("Medico", ["matricola"], ["cognome"], ["Dottore"]),
            entity("Paziente", ["codice_fiscale"], ["cognome"]),
            entity("Visita", ["id"], ["data"]),
          ],
          [
            link("lavora", ["Medico", "1,1"], ["Reparto", "1,N"]),
            link("esegue", ["Medico", "0,N"], ["Visita", "1,1"]),
            link("riceve", ["Paziente", "0,N"], ["Visita", "1,1"]),
          ]
        )
      ),
      draw(
        "Un torneo di calcio ha squadre, con id e nome. Un giocatore, con id e cognome, gioca in una sola squadra. Una squadra ha almeno un giocatore. Una partita, con id e data, ha sempre una squadra di casa e una ospite. Una squadra può giocare molte partite, o nessuna. Un giocatore può segnare in molte partite, o in nessuna. Una partita può non avere marcatori. Servono i gol di ogni giocatore in ogni partita. Disegna lo schema.",
        diagram(
          [
            entity("Squadra", ["id"], ["nome"]),
            entity("Giocatore", ["id"], ["cognome"]),
            entity("Partita", ["id"], ["data"]),
          ],
          [
            link("gioca", ["Giocatore", "1,1"], ["Squadra", "1,N"]),
            link("casa", ["Partita", "1,1"], ["Squadra", "0,N"]),
            link("ospite", ["Partita", "1,1"], ["Squadra", "0,N"]),
            link("segna", ["Giocatore", "0,N"], ["Partita", "0,N"], ["gol"]),
          ]
        )
      ),
      draw(
        "Un sito pubblica articoli, con id, titolo e data. Ogni articolo è scritto da un solo utente. Un utente, con id e nome, può scrivere molti articoli, o nessuno. Ogni articolo ha una o più parole chiave. Una parola chiave, con id e testo, può stare in molti articoli, o in nessuno. Un commento, con id e testo, è di un solo utente e di un solo articolo. Utenti e articoli possono non avere commenti. Chiama l’entità ParolaChiave. Disegna lo schema.",
        diagram(
          [
            entity("Articolo", ["id"], ["titolo", "data"]),
            entity("Utente", ["id"], ["nome"]),
            entity("ParolaChiave", ["id"], ["testo"], ["Parola chiave", "Tag"]),
            entity("Commento", ["id"], ["testo"]),
          ],
          [
            link("scrive", ["Utente", "0,N"], ["Articolo", "1,1"]),
            link("ha", ["Articolo", "1,N"], ["ParolaChiave", "0,N"]),
            link("lascia", ["Utente", "0,N"], ["Commento", "1,1"]),
            link("riguarda", ["Commento", "1,1"], ["Articolo", "0,N"]),
          ]
        )
      ),
      draw(
        "Un magazzino di ricambi ha ricambi, con codice e descrizione. Un ricambio può essere adatto a molti modelli di auto, o a nessuno. Un modello, con id e nome, può avere molti ricambi, o nessuno. Un fornitore, con id e nome, vende uno o più ricambi. Un ricambio ha uno o più fornitori, ognuno con il suo prezzo. Ogni ricambio sta in un solo scaffale. Uno scaffale, con id e corridoio, può essere vuoto o contenerne molti. Disegna lo schema.",
        diagram(
          [
            entity("Ricambio", ["codice"], ["descrizione"]),
            entity("Modello", ["id"], ["nome"]),
            entity("Fornitore", ["id"], ["nome"]),
            entity("Scaffale", ["id"], ["corridoio"]),
          ],
          [
            link("adatto", ["Ricambio", "0,N"], ["Modello", "0,N"]),
            link(
              "vende",
              ["Fornitore", "1,N"],
              ["Ricambio", "1,N"],
              ["prezzo"]
            ),
            link("sta", ["Ricambio", "1,1"], ["Scaffale", "0,N"]),
          ]
        )
      ),
      draw(
        "Un comune organizza eventi, con id, titolo e data. Ogni evento si svolge in un solo luogo. Un luogo, con id, nome e posti, può ospitare molti eventi, o nessuno. Ogni evento è di un solo tipo. Un tipo, con id e nome, può non avere eventi. Un cittadino, con id ed email, prenota gli eventi, al massimo una volta ciascuno. Può non prenotare niente. Un evento può avere molte prenotazioni, o nessuna. Servono i posti prenotati e il giorno della prenotazione: chiamali posti e giorno. Disegna lo schema.",
        diagram(
          [
            entity("Evento", ["id"], ["titolo", "data"]),
            entity("Luogo", ["id"], ["nome", "posti"]),
            entity("Tipo", ["id"], ["nome"]),
            entity("Cittadino", ["id"], ["email"], ["Utente"]),
          ],
          [
            link("si svolge", ["Evento", "1,1"], ["Luogo", "0,N"]),
            link("è di", ["Evento", "1,1"], ["Tipo", "0,N"]),
            link(
              "prenota",
              ["Cittadino", "0,N"],
              ["Evento", "0,N"],
              ["posti", "giorno"]
            ),
          ]
        )
      ),
    ],
    id: CASO,
    lesson: [
      text(
        "Un caso lungo si affronta a pezzi. Leggi una frase, disegna, poi passa alla frase dopo."
      ),
      text("Controlla questi quattro punti, dove si sbaglia di più."),
      table(
        ["domanda", "se la risposta è sì"],
        [
          [
            "È la cosa in generale o un esemplare?",
            "due entità: Libro e Copia",
          ],
          ["La stessa coppia può ripetersi?", "serve un’entità"],
          ["C’è un legame tra cose uguali?", "associazione ricorsiva"],
          ["Il dato riguarda la coppia?", "attributo dell’associazione"],
        ]
      ),
      text(
        "Evita i giri inutili. Se da Voto arrivi a Studente e da Studente a Classe, non collegare Voto a Classe."
      ),
    ],
    needs: [TESTO, RICORSIVA, DUE_LEGAMI],
    title: "Dal testo allo schema: un caso completo",
    unit: UNIT,
  }),

  theory({
    after: [CASO, SPECIALIZZAZIONE],
    id: TEORIA,
    items: [
      recall(
        `${TEORIA}.rombo`,
        "Quale figura rappresenta un’associazione in uno schema E/R?",
        "rombo",
        ["il rombo", "un rombo"]
      ),
      recall(
        `${TEORIA}.rettangolo`,
        "Quale figura rappresenta un’entità in uno schema E/R?",
        "rettangolo",
        ["il rettangolo", "un rettangolo"]
      ),
      recall(
        `${TEORIA}.istanza`,
        "Anna Rossi è un cliente del negozio. Che cos’è rispetto all’entità Cliente?",
        "un’istanza",
        ["istanza", "una istanza", "occorrenza", "un’occorrenza"]
      ),
      explain(
        `${TEORIA}.modello`,
        "Che cos’è il modello E/R e quali sono i suoi elementi?",
        "Il modello E/R descrive la realtà con uno schema, prima di creare il database. I suoi elementi sono le entità, cioè le cose di cui salvo i dati, gli attributi, cioè i loro dati, e le associazioni, cioè i legami tra le entità.",
        [
          [
            "scopo",
            "Serve alla progettazione concettuale: descrive la realtà con uno schema",
          ],
          ["entita", "Le entità sono le cose di cui si salvano i dati"],
          ["attributi", "Gli attributi sono i dati di un’entità"],
          ["associazioni", "Le associazioni sono i legami tra entità"],
        ],
        [["chiave", "Ogni entità ha una chiave primaria che la identifica"]]
      ),
      explain(
        `${TEORIA}.cardinalita`,
        "Che cos’è la cardinalità di un’associazione? Fai un esempio per ogni tipo.",
        "La cardinalità dice a quante istanze di un’entità si collega un’istanza dell’altra. La minima dice se il legame è obbligatorio. La massima dice se è uno o molti. I tipi sono 1:1, come persona e passaporto, 1:N, come classe e studenti, N:N, come attori e film.",
        [
          [
            "definizione",
            "Dice quante istanze di un’entità si collegano a un’istanza dell’altra",
          ],
          [
            "tipi",
            "I tipi sono uno a uno, uno a molti e molti a molti, con esempi giusti",
          ],
        ],
        [
          [
            "minima",
            "La cardinalità minima dice se la partecipazione è obbligatoria o facoltativa",
          ],
        ]
      ),
    ],
    lesson: [
      text("All’orale parti dallo scopo, poi passa agli elementi."),
      text(
        "Lo scopo: il modello E/R descrive la realtà con un disegno, prima di creare le tabelle. È la progettazione concettuale."
      ),
      table(
        ["elemento", "figura", "esempio"],
        [
          ["entità", "rettangolo", "Cliente"],
          ["attributo", "nome nel rettangolo", "email"],
          ["associazione", "rombo", "acquista"],
        ]
      ),
      text(
        "Poi parla delle cardinalità. La minima dice se il legame è obbligatorio. La massima dice se è uno o molti."
      ),
      text(
        "Su alcuni libri gli attributi sono ovali attaccati al rettangolo. Il significato è lo stesso."
      ),
    ],
    title: "Il modello E/R all’orale",
    unit: UNIT,
  }),
];
