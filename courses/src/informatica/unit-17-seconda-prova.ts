import type { Diagram, Probe } from "@diploma/course-format";

import {
  askChange,
  askDiagram,
  askNumber,
  askPage,
  askQuery,
  askReason,
  askRelation,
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
 * Unit 17: the second paper itself. The cases are invented, with the shape of
 * the real ones. The same case goes from the diagram to the page, so each
 * topic starts from a story the learner already knows.
 */

const UNIT = "La seconda prova";

const TRACCIA = "inf.esame.traccia";
const IPOTESI = "inf.esame.ipotesi";
const ER = "inf.esame.er";
const LOGICO = "inf.esame.logico";
const DDL = "inf.esame.ddl";
const QUERY = "inf.esame.query";
const PAGINA = "inf.esame.pagina";
const QUESITI = "inf.esame.quesiti";
const COMPLETA = "inf.esame.completa";

type Page = Parameters<typeof askPage>[1];

const draw = (request: string, expected: Diagram): Exercise => ({
  prompt: paragraphs(request),
  steps: [askDiagram("Disegna lo schema", expected)],
});

const probe = (says: string, sql: string): Probe => ({ says, sql });

/** Adds one good row and reads it back, which needs every column to be there. */
const holds = (name: string, columns: string, row: string): Probe =>
  probe(
    `Controlla i nomi e i tipi: serve ${name}(${columns}).`,
    `INSERT INTO ${name} (${columns}) VALUES (${row}); SELECT ${columns} FROM ${name};`
  );

const create = (
  request: string,
  logical: string,
  setup: string,
  solution: string,
  probes: readonly [Probe, ...Probe[]]
): Exercise => ({
  prompt: [...paragraphs(request), code("sql", logical)],
  steps: [askChange("Scrivi il codice SQL", setup, solution, probes)],
});

const page = (
  request: string,
  logical: string,
  setup: string,
  solution: string,
  requests: Page["requests"],
  probes: NonNullable<Page["probes"]> = []
): Exercise => ({
  prompt: [...paragraphs(request), code("sql", logical)],
  steps: [
    askPage("Scrivi la pagina", {
      probes,
      requests,
      setup,
      solution: `<?php\n${solution}`,
    }),
  ],
});

/** The bike rental: the case of the worked examples and of the first exercises. */
const schemaBici = diagram(
  [
    entity("Stazione", ["id"], ["nome", "indirizzo"]),
    entity("Bici", ["id"], ["modello"], ["Bicicletta"]),
    entity("Utente", ["id"], ["nome", "email"]),
    entity("Noleggio", ["id"], ["data", "minuti"]),
  ],
  [
    link("sta", ["Bici", "0,1"], ["Stazione", "0,N"]),
    link("fa", ["Utente", "0,N"], ["Noleggio", "1,1"]),
    link("riguarda", ["Noleggio", "1,1"], ["Bici", "0,N"]),
  ]
);

const LOGICO_BICI =
  "Stazione(id, nome, indirizzo)\nBici(id, modello, id_stazione)\nUtente(id, nome, email)\nNoleggio(id, data, minuti, id_utente, id_bici)";

const stazione = `CREATE TABLE Stazione (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(30) NOT NULL,
  indirizzo VARCHAR(50) NOT NULL
);
INSERT INTO Stazione (nome, indirizzo) VALUES
  ('Centro', 'Piazza Grande 1'), ('Ospedale', 'Via Nenni 20'), ('Parco', 'Viale Verde 3');
`;

const bici = `${stazione}CREATE TABLE Bici (
  id INT AUTO_INCREMENT PRIMARY KEY,
  modello VARCHAR(20) NOT NULL,
  id_stazione INT,
  FOREIGN KEY (id_stazione) REFERENCES Stazione(id)
);
CREATE TABLE Utente (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(30) NOT NULL,
  email VARCHAR(40) NOT NULL UNIQUE
);
INSERT INTO Bici (modello, id_stazione) VALUES
  ('Città', 1), ('Elettrica', 1), ('Città', 2), ('Elettrica', NULL), ('Cargo', 1);
INSERT INTO Utente (nome, email) VALUES
  ('Ada', 'ada@example.com'), ('Leo', 'leo@example.com'),
  ('Nina', 'nina@example.com'), ('Ivan', 'ivan@example.com');
`;

const noleggi = `${bici}CREATE TABLE Noleggio (
  id INT AUTO_INCREMENT PRIMARY KEY,
  data DATE NOT NULL,
  minuti INT NOT NULL,
  id_utente INT NOT NULL,
  id_bici INT NOT NULL,
  FOREIGN KEY (id_utente) REFERENCES Utente(id),
  FOREIGN KEY (id_bici) REFERENCES Bici(id)
);
INSERT INTO Noleggio (data, minuti, id_utente, id_bici) VALUES
  ('2027-04-02', 20, 1, 1), ('2027-04-10', 45, 1, 2),
  ('2027-05-03', 60, 2, 2), ('2027-05-03', 15, 1, 3),
  ('2027-05-21', 90, 3, 4), ('2027-06-01', 30, 2, 1);
`;

/** The volunteers: a case with a many-to-many relationship. */
const LOGICO_VOLONTARI =
  "Associazione(id, nome, citta)\nEvento(id, titolo, data, posti, id_associazione)\nVolontario(id, nome, email)\nPartecipa(id_volontario, id_evento, ore)";

const eventi = `CREATE TABLE Associazione (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(30) NOT NULL,
  citta VARCHAR(20) NOT NULL
);
CREATE TABLE Evento (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titolo VARCHAR(40) NOT NULL,
  data DATE NOT NULL,
  posti INT NOT NULL,
  id_associazione INT NOT NULL,
  FOREIGN KEY (id_associazione) REFERENCES Associazione(id)
);
CREATE TABLE Volontario (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(30) NOT NULL,
  email VARCHAR(40) NOT NULL UNIQUE
);
INSERT INTO Associazione (nome, citta) VALUES
  ('Fiume pulito', 'Arezzo'), ('Mani amiche', 'Siena'), ('Libri vivi', 'Arezzo');
INSERT INTO Evento (titolo, data, posti, id_associazione) VALUES
  ('Pulizia del parco', '2027-05-08', 3, 1),
  ('Raccolta cibo', '2027-05-15', 10, 2),
  ('Festa del fiume', '2027-06-20', 2, 1),
  ('Cena solidale', '2027-07-02', 8, 2);
INSERT INTO Volontario (nome, email) VALUES
  ('Rita', 'rita@example.com'), ('Aldo', 'aldo@example.com'), ('Sara', 'sara@example.com');
`;

const volontari = `${eventi}CREATE TABLE Partecipa (
  id_volontario INT,
  id_evento INT,
  ore INT NOT NULL,
  PRIMARY KEY (id_volontario, id_evento),
  FOREIGN KEY (id_volontario) REFERENCES Volontario(id),
  FOREIGN KEY (id_evento) REFERENCES Evento(id)
);
INSERT INTO Partecipa (id_volontario, id_evento, ore) VALUES
  (1, 1, 4), (2, 1, 3), (1, 2, 5), (1, 3, 2), (2, 3, 2);
`;

/** The vet's practice: the complete paper. */
const CLINICA =
  "Una clinica veterinaria vuole un’applicazione web. Un proprietario, con id, nome e telefono, ha uno o più animali. Un animale, con id, nome e specie, è di un solo proprietario. Un animale può avere molte visite, o nessuna. Una visita, con id, data, motivo e costo, riguarda un solo animale. La fa un solo veterinario, con id e nome. Un veterinario può non avere ancora visite.";

const schemaClinica = diagram(
  [
    entity("Proprietario", ["id"], ["nome", "telefono"]),
    entity("Animale", ["id"], ["nome", "specie"]),
    entity("Visita", ["id"], ["data", "motivo", "costo"]),
    entity("Veterinario", ["id"], ["nome"]),
  ],
  [
    link("possiede", ["Proprietario", "1,N"], ["Animale", "1,1"]),
    link("riguarda", ["Visita", "1,1"], ["Animale", "0,N"]),
    link("esegue", ["Veterinario", "0,N"], ["Visita", "1,1"]),
  ]
);

const LOGICO_CLINICA =
  "Proprietario(id, nome, telefono)\nAnimale(id, nome, specie, id_proprietario)\nVeterinario(id, nome)\nVisita(id, data, motivo, costo, id_animale, id_veterinario)";

const persone = `CREATE TABLE Proprietario (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(30) NOT NULL,
  telefono VARCHAR(15) NOT NULL
);
CREATE TABLE Veterinario (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(30) NOT NULL
);
INSERT INTO Proprietario (nome, telefono) VALUES
  ('Ada Moretti', '055 101'), ('Leo Fabbri', '055 102'), ('Nina Serra', '055 103');
INSERT INTO Veterinario (nome) VALUES ('Bruno'), ('Carla'), ('Dino');
`;

const CREA_ANIMALE = `CREATE TABLE Animale (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(20) NOT NULL,
  specie VARCHAR(20) NOT NULL,
  id_proprietario INT NOT NULL,
  FOREIGN KEY (id_proprietario) REFERENCES Proprietario(id)
);`;

const CREA_VISITA = `CREATE TABLE Visita (
  id INT AUTO_INCREMENT PRIMARY KEY,
  data DATE NOT NULL,
  motivo VARCHAR(100) NOT NULL,
  costo DECIMAL(6,2) NOT NULL CHECK (costo >= 0),
  id_animale INT NOT NULL,
  id_veterinario INT NOT NULL,
  FOREIGN KEY (id_animale) REFERENCES Animale(id),
  FOREIGN KEY (id_veterinario) REFERENCES Veterinario(id)
);`;

const clinica = `${persone}${CREA_ANIMALE}
${CREA_VISITA}
INSERT INTO Animale (nome, specie, id_proprietario) VALUES
  ('Fido', 'cane', 1), ('Micia', 'gatto', 1), ('Rex', 'cane', 2), ('Tata', 'coniglio', 3);
INSERT INTO Visita (data, motivo, costo, id_animale, id_veterinario) VALUES
  ('2027-03-02', 'vaccino', 40, 1, 1), ('2027-04-12', 'controllo', 30, 1, 2),
  ('2027-04-20', 'intervento', 250, 3, 2), ('2027-05-05', 'vaccino', 35, 2, 1),
  ('2027-06-03', 'controllo', 30, 3, 1);
`;

const CONNETTI = (database: string) =>
  `$conn = new mysqli("localhost", "root", "", "${database}");\n`;

export const secondaProva = [
  theory({
    after: ["inf.arc.descrivere", "inf.ava.xml-json"],
    id: TRACCIA,
    items: [
      recall(
        `${TRACCIA}.quesiti`,
        "Nelle prove di Informatica viste finora, a quanti quesiti della seconda parte si risponde?",
        "2",
        ["due", "due su quattro", "2 su 4"]
      ),
      recall(
        `${TRACCIA}.punti`,
        "Quanti punti vale al massimo la seconda prova?",
        "20",
        ["venti"]
      ),
      recall(
        `${TRACCIA}.primo`,
        "Qual è il primo schema che disegni dopo aver letto il caso?",
        "lo schema E/R",
        [
          "E/R",
          "ER",
          "schema E/R",
          "schema ER",
          "schema concettuale",
          "concettuale",
        ]
      ),
      explain(
        `${TRACCIA}.metodo`,
        "Descrivi come è fatta la prova e come leggi la traccia.",
        "C’è una prima parte obbligatoria con un caso da progettare: schema E/R, schema logico, codice SQL, query e una parte dell’applicazione web. La seconda parte ha quattro quesiti e ne scelgo due. Leggo tutto una volta. Poi rileggo e segno i nomi, che diventano entità o attributi, i verbi, che diventano associazioni, e le quantità, che danno le cardinalità.",
        [
          ["prima", "La prima parte è un caso da progettare, obbligatoria"],
          ["seconda", "Nella seconda parte si scelgono due quesiti"],
          ["lettura", "Dice un metodo di lettura: nomi, verbi e quantità"],
        ]
      ),
    ],
    lesson: [
      text(
        "Le prove di Informatica dal 2015 in poi hanno sempre la stessa forma."
      ),
      table(
        ["parte", "che cosa chiede"],
        [
          [
            "prima, obbligatoria",
            "un caso: E/R, schema logico, SQL, query, pagina web",
          ],
          ["seconda", "4 quesiti, ne scegli 2"],
        ]
      ),
      text(
        "In quelle prove il tempo è sempre stato di 6 ore. Puoi usare i manuali dei linguaggi, ma non Internet."
      ),
      text("La commissione dà fino a 20 punti."),
      table(
        ["che cosa valuta", "punti"],
        [
          ["conoscenze", "4"],
          ["analisi e scelte", "6"],
          ["lavoro completo e corretto", "6"],
          ["spiegazioni chiare", "4"],
        ]
      ),
      text("Leggi la traccia tre volte, ogni volta con uno scopo."),
      text("1. Capisci di che cosa parla."),
      text("2. Segna i nomi e i verbi."),
      text("3. Segna le quantità: uno, più di uno, almeno, al massimo."),
    ],
    title: "Come è fatta la prova e come si legge la traccia",
    unit: UNIT,
  }),

  theory({
    after: [TRACCIA],
    id: IPOTESI,
    items: [
      recall(
        `${IPOTESI}.quando`,
        "Le ipotesi aggiuntive si scrivono prima o dopo lo schema E/R?",
        "prima"
      ),
      recall(
        `${IPOTESI}.contro`,
        "Un’ipotesi può contraddire la traccia? Scrivi sì o no.",
        "no"
      ),
      explain(
        `${IPOTESI}.scrivi`,
        "Una traccia dice: «Gli utenti noleggiano le bici nelle stazioni». Scrivi due ipotesi aggiuntive utili.",
        "Suppongo che un noleggio riguardi una sola bici: chi ne vuole due fa due noleggi. Suppongo che una bici si possa riportare in una stazione diversa da quella di partenza.",
        [
          ["due", "Scrive due ipotesi sensate per questo caso"],
          [
            "utile",
            "Le ipotesi cambiano lo schema o chiariscono un punto dubbio",
          ],
          ["coerenti", "Non contraddicono la traccia"],
        ]
      ),
      explain(
        `${IPOTESI}.perche`,
        "A che cosa servono le ipotesi aggiuntive?",
        "Una traccia non dice tutto. Le ipotesi chiariscono i punti dubbi e spiegano le mie scelte. Così chi corregge capisce perché lo schema è fatto in quel modo.",
        [
          ["dubbi", "Chiariscono ciò che la traccia non dice"],
          ["scelte", "Spiegano o giustificano le scelte dello schema"],
        ]
      ),
    ],
    lesson: [
      text(
        "La traccia lascia sempre qualcosa di non detto. Tu decidi, e lo scrivi."
      ),
      text(
        "Scrivi le ipotesi prima dello schema E/R. Ne bastano da tre a cinque, di una frase."
      ),
      text("Comincia così: «Suppongo che»."),
      table(
        ["dubbio", "ipotesi"],
        [
          ["quantità", "un noleggio riguarda una sola bici"],
          ["tempo", "tengo anche i noleggi passati"],
          ["persone", "un utente si registra con un’email unica"],
          ["limiti", "i pagamenti sono gestiti da un servizio esterno"],
        ]
      ),
      text(
        "Un’ipotesi non deve contraddire la traccia. Non deve neppure togliere una parte del lavoro richiesto."
      ),
      text(
        "Scrivi solo ipotesi che cambiano lo schema o il codice. «Suppongo che il sito sia bello» non serve."
      ),
    ],
    title: "Le ipotesi aggiuntive",
    unit: UNIT,
  }),

  skill({
    after: [IPOTESI],
    contains: [["inf.er.testo", 1]],
    example: {
      prompt: paragraphs(
        "Una città noleggia bici. Ogni stazione ha id, nome e indirizzo. Una bici ha id e modello, e sta in una stazione, oppure è in giro. Un utente, con id, nome ed email, fa dei noleggi. Di ogni noleggio servono id, data e minuti. Un noleggio riguarda una sola bici."
      ),
      steps: [
        [
          text(
            "Segno i nomi con dei dati propri: Stazione, Bici, Utente, Noleggio."
          ),
        ],
        [
          text(
            "Cerco i verbi: la bici sta nella stazione, l’utente fa il noleggio, il noleggio riguarda la bici."
          ),
        ],
        [
          text(
            "Per ogni verbo faccio le due domande. La bici è in giro, quindi la sua minima è 0."
          ),
          schema(schemaBici),
        ],
      ],
    },
    exercises: [
      draw(
        "Un cinema vende biglietti in rete. Un film ha id, titolo e durata. Una proiezione ha id, data e ora, e mostra un solo film. Un film può non avere ancora proiezioni. Un biglietto ha id e posto, ed è per una sola proiezione. Una proiezione può non avere ancora biglietti.",
        diagram(
          [
            entity("Film", ["id"], ["titolo", "durata"]),
            entity("Proiezione", ["id"], ["data", "ora"]),
            entity("Biglietto", ["id"], ["posto"]),
          ],
          [
            link("mostra", ["Proiezione", "1,1"], ["Film", "0,N"]),
            link("vale", ["Biglietto", "1,1"], ["Proiezione", "0,N"]),
          ]
        )
      ),
      draw(
        "Delle associazioni organizzano eventi con volontari. Un’associazione ha id, nome e citta, e può non avere ancora eventi. Un evento ha id, titolo, data e posti, ed è di una sola associazione. Un volontario ha id, nome ed email. Partecipa a molti eventi, o a nessuno. Un evento può avere molti volontari, o nessuno. Servono le ore fatte da ogni volontario in ogni evento.",
        diagram(
          [
            entity("Associazione", ["id"], ["nome", "citta"]),
            entity("Evento", ["id"], ["titolo", "data", "posti"]),
            entity("Volontario", ["id"], ["nome", "email"]),
          ],
          [
            link("organizza", ["Associazione", "0,N"], ["Evento", "1,1"]),
            link(
              "partecipa",
              ["Volontario", "0,N"],
              ["Evento", "0,N"],
              ["ore"]
            ),
          ]
        )
      ),
      draw(
        "Un sito raccoglie ricette. Un utente ha id, nome ed email. Pubblica molte ricette, o nessuna. Una ricetta ha id, titolo e tempo, ed è di un solo utente. Usa uno o più ingredienti, e per ognuno serve la quantita. Un ingrediente ha id e nome, e può non essere usato. Una ricetta riceve molti commenti, o nessuno. Un commento ha id e testo, ed è di una sola ricetta.",
        diagram(
          [
            entity("Utente", ["id"], ["nome", "email"]),
            entity("Ricetta", ["id"], ["titolo", "tempo"]),
            entity("Ingrediente", ["id"], ["nome"]),
            entity("Commento", ["id"], ["testo"]),
          ],
          [
            link("pubblica", ["Utente", "0,N"], ["Ricetta", "1,1"]),
            link(
              "usa",
              ["Ricetta", "1,N"],
              ["Ingrediente", "0,N"],
              ["quantita"]
            ),
            link("riceve", ["Ricetta", "0,N"], ["Commento", "1,1"]),
          ]
        )
      ),
      draw(
        "Una scuola di musica affitta strumenti. Uno strumento ha id e tipo. Uno studente ha id e nome. Un affitto ha id, inizio e fine, ed è di un solo studente per un solo strumento. Studenti e strumenti possono non avere affitti. Ogni studente ha un solo insegnante, con id e nome. Un insegnante può non avere studenti.",
        diagram(
          [
            entity("Strumento", ["id"], ["tipo"]),
            entity("Studente", ["id"], ["nome"]),
            entity("Affitto", ["id"], ["inizio", "fine"]),
            entity("Insegnante", ["id"], ["nome"]),
          ],
          [
            link("fa", ["Studente", "0,N"], ["Affitto", "1,1"]),
            link("riguarda", ["Affitto", "1,1"], ["Strumento", "0,N"]),
            link("segue", ["Insegnante", "0,N"], ["Studente", "1,1"]),
          ]
        )
      ),
      draw(
        "Un comune raccoglie segnalazioni di guasti. Un cittadino ha id, nome ed email, e fa molte segnalazioni, o nessuna. Una segnalazione ha id, testo e data. È di un solo cittadino e di una sola categoria. Una categoria ha id e nome, e può essere vuota. Una segnalazione può essere affidata a un solo tecnico, o a nessuno. Un tecnico ha id e nome, e segue molte segnalazioni, o nessuna.",
        diagram(
          [
            entity("Cittadino", ["id"], ["nome", "email"]),
            entity("Segnalazione", ["id"], ["testo", "data"]),
            entity("Categoria", ["id"], ["nome"]),
            entity("Tecnico", ["id"], ["nome"]),
          ],
          [
            link("invia", ["Cittadino", "0,N"], ["Segnalazione", "1,1"]),
            link("appartiene", ["Segnalazione", "1,1"], ["Categoria", "0,N"]),
            link("segue", ["Tecnico", "0,N"], ["Segnalazione", "0,1"]),
          ]
        )
      ),
      draw(
        "Un sito di quiz per le scuole. Un docente ha id e nome, e crea molti quiz, o nessuno. Un quiz ha id e titolo, è di un solo docente e ha una o più domande. Una domanda ha id e testo, e sta in un solo quiz. Una classe ha id e nome, e ha uno o più studenti. Uno studente ha id e nome, e sta in una sola classe. Uno studente svolge molti quiz, o nessuno, ognuno una volta sola. Un quiz può non essere ancora svolto. Serve il punteggio.",
        diagram(
          [
            entity("Docente", ["id"], ["nome"]),
            entity("Quiz", ["id"], ["titolo"]),
            entity("Domanda", ["id"], ["testo"]),
            entity("Classe", ["id"], ["nome"]),
            entity("Studente", ["id"], ["nome"]),
          ],
          [
            link("crea", ["Docente", "0,N"], ["Quiz", "1,1"]),
            link("contiene", ["Quiz", "1,N"], ["Domanda", "1,1"]),
            link("sta", ["Studente", "1,1"], ["Classe", "1,N"]),
            link("svolge", ["Studente", "0,N"], ["Quiz", "0,N"], ["punteggio"]),
          ]
        )
      ),
    ],
    id: ER,
    lesson: [
      text("Nella prova il testo è più lungo, ma il metodo è lo stesso."),
      table(
        ["nel testo", "nello schema"],
        [
          ["un nome con dati propri", "entità"],
          ["un nome senza altri dati", "attributo"],
          ["un verbo tra due entità", "associazione"],
          ["uno, molti, almeno", "cardinalità"],
        ]
      ),
      text(
        "Attenzione ai fatti che si ripetono, come un noleggio. Lo stesso utente può noleggiare due volte la stessa bici."
      ),
      text(
        "In questo caso Noleggio è un’entità con la sua chiave, non un’associazione N:N."
      ),
      text(
        "Alla fine prendi ogni domanda della traccia. Controlla che lo schema contenga i dati per rispondere."
      ),
    ],
    needs: ["inf.er.testo"],
    title: "Lo schema E/R di una traccia",
    unit: UNIT,
  }),

  skill({
    contains: [["inf.rel.deriva-caso", 1]],
    example: {
      prompt: [
        text("Passa dallo schema E/R allo schema logico."),
        schema(schemaBici),
      ],
      steps: [
        [
          text("Ogni entità diventa una tabella. Sono quattro."),
          code(
            "sql",
            "Stazione(id, nome, indirizzo)\nBici(id, modello)\nUtente(id, nome, email)\nNoleggio(id, data, minuti)"
          ),
        ],
        [
          text(
            "Ogni associazione 1:N aggiunge una chiave esterna dalla parte dove la massima è 1."
          ),
          code("sql", LOGICO_BICI),
        ],
        [
          text(
            "id_stazione può essere NULL, perché una bici può essere in giro."
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Film", ["id"], ["titolo", "durata"]),
                entity("Proiezione", ["id"], ["data", "ora"]),
                entity("Biglietto", ["id"], ["posto"]),
              ],
              [
                link("mostra", ["Proiezione", "1,1"], ["Film", "0,N"]),
                link("vale", ["Biglietto", "1,1"], ["Proiezione", "0,N"]),
              ]
            )
          ),
          text("Le chiavi esterne sono id_film e id_proiezione."),
        ],
        steps: [
          askNumber("Quante tabelle servono?", 3),
          askRelation("Proiezione", ["id"], ["data", "ora", "id_film"]),
          askRelation("Biglietto", ["id"], ["posto", "id_proiezione"]),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Associazione", ["id"], ["nome", "citta"]),
                entity("Evento", ["id"], ["titolo", "data"]),
                entity("Volontario", ["id"], ["nome", "email"]),
              ],
              [
                link("organizza", ["Associazione", "0,N"], ["Evento", "1,1"]),
                link(
                  "partecipa",
                  ["Volontario", "0,N"],
                  ["Evento", "0,N"],
                  ["ore"]
                ),
              ]
            )
          ),
          text(
            "Le chiavi esterne sono id_associazione, id_volontario e id_evento."
          ),
        ],
        steps: [
          askNumber("Quante tabelle servono?", 4),
          askRelation("Evento", ["id"], ["titolo", "data", "id_associazione"]),
          askRelation("Partecipa", ["id_volontario", "id_evento"], ["ore"]),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Cittadino", ["id"], ["nome"]),
                entity("Segnalazione", ["id"], ["testo"]),
                entity("Tecnico", ["id"], ["nome"]),
              ],
              [
                link("invia", ["Cittadino", "0,N"], ["Segnalazione", "1,1"]),
                link("segue", ["Tecnico", "0,N"], ["Segnalazione", "0,1"]),
              ]
            )
          ),
          text("Le chiavi esterne sono id_cittadino e id_tecnico."),
        ],
        steps: [
          askRelation(
            "Segnalazione",
            ["id"],
            ["testo", "id_cittadino", "id_tecnico"]
          ),
          askReason(
            "Quale delle due chiavi esterne può essere NULL? Perché?",
            "id_tecnico, perché una segnalazione può non avere ancora un tecnico: la sua minima è 0.",
            [
              ["quale", "Risponde id_tecnico"],
              [
                "perche",
                "La segnalazione può non avere un tecnico, cioè la minima è 0",
              ],
            ]
          ),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Utente", ["id"], ["nome"]),
                entity("Ricetta", ["id"], ["titolo", "tempo"]),
                entity("Ingrediente", ["id"], ["nome"]),
              ],
              [
                link("pubblica", ["Utente", "0,N"], ["Ricetta", "1,1"]),
                link(
                  "usa",
                  ["Ricetta", "1,N"],
                  ["Ingrediente", "0,N"],
                  ["quantita"]
                ),
              ]
            )
          ),
          text(
            "Le chiavi esterne sono id_utente, id_ricetta e id_ingrediente."
          ),
        ],
        steps: [
          askNumber("Quante tabelle servono?", 4),
          askRelation("Ricetta", ["id"], ["titolo", "tempo", "id_utente"]),
          askRelation("Usa", ["id_ricetta", "id_ingrediente"], ["quantita"]),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Strumento", ["id"], ["tipo"]),
                entity("Studente", ["id"], ["nome"]),
                entity("Affitto", ["id"], ["inizio", "fine"]),
                entity("Insegnante", ["id"], ["nome"]),
              ],
              [
                link("fa", ["Studente", "0,N"], ["Affitto", "1,1"]),
                link("riguarda", ["Affitto", "1,1"], ["Strumento", "0,N"]),
                link("segue", ["Insegnante", "0,N"], ["Studente", "1,1"]),
              ]
            )
          ),
          text(
            "Le chiavi esterne sono id_studente, id_strumento e id_insegnante."
          ),
        ],
        steps: [
          askNumber("Quante tabelle servono?", 4),
          askRelation("Studente", ["id"], ["nome", "id_insegnante"]),
          askRelation(
            "Affitto",
            ["id"],
            ["inizio", "fine", "id_studente", "id_strumento"]
          ),
        ],
      },
      {
        prompt: [
          schema(
            diagram(
              [
                entity("Docente", ["id"], ["nome"]),
                entity("Quiz", ["id"], ["titolo"]),
                entity("Domanda", ["id"], ["testo"]),
                entity("Studente", ["id"], ["nome"]),
              ],
              [
                link("crea", ["Docente", "0,N"], ["Quiz", "1,1"]),
                link("contiene", ["Quiz", "1,N"], ["Domanda", "1,1"]),
                link(
                  "svolge",
                  ["Studente", "0,N"],
                  ["Quiz", "0,N"],
                  ["punteggio"]
                ),
              ]
            )
          ),
          text("Le chiavi esterne sono id_docente, id_quiz e id_studente."),
        ],
        steps: [
          askNumber("Quante tabelle servono?", 5),
          askRelation("Quiz", ["id"], ["titolo", "id_docente"]),
          askRelation("Domanda", ["id"], ["testo", "id_quiz"]),
          askRelation("Svolge", ["id_studente", "id_quiz"], ["punteggio"]),
        ],
      },
    ],
    id: LOGICO,
    lesson: [
      text("Dallo schema E/R allo schema logico si passa con tre regole."),
      table(
        ["nello schema E/R", "nello schema logico"],
        [
          ["entità", "una tabella"],
          ["associazione 1:N", "una chiave esterna dalla parte con massima 1"],
          ["associazione N:N", "una tabella nuova con due chiavi esterne"],
        ]
      ),
      text(
        "Nel foglio sottolinea le chiavi primarie. Segna le chiavi esterne con un asterisco, e spiega il segno in una riga."
      ),
      text(
        "Scrivi accanto quali chiavi esterne possono essere NULL. Sono quelle con minima 0."
      ),
      text(
        "Controlla il numero: entità più associazioni N:N dà il numero delle tabelle."
      ),
    ],
    needs: [ER, "inf.rel.deriva-caso"],
    title: "Lo schema logico di una traccia",
    unit: UNIT,
  }),

  skill({
    contains: [["inf.ddl.caso", 1]],
    example: {
      prompt: [
        text(
          "Scrivi il codice di Bici. Una bici può essere fuori da ogni stazione."
        ),
        code("sql", LOGICO_BICI),
      ],
      steps: [
        [
          text("Prima deve esistere Stazione, perché Bici la usa."),
          code(
            "sql",
            "CREATE TABLE Stazione (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30) NOT NULL,\n  indirizzo VARCHAR(50) NOT NULL\n);"
          ),
        ],
        [
          text("In Bici id_stazione non ha NOT NULL, perché la minima è 0."),
          code(
            "sql",
            "CREATE TABLE Bici (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  modello VARCHAR(20) NOT NULL,\n  id_stazione INT,\n  FOREIGN KEY (id_stazione) REFERENCES Stazione(id)\n);"
          ),
        ],
      ],
    },
    exercises: [
      create(
        "Crea la tabella Utente del noleggio. L’id si numera da solo. Il nome ha al massimo 30 caratteri e l’email 40. Sono obbligatori, e l’email non si ripete.",
        "Utente(id, nome, email)",
        "",
        "CREATE TABLE Utente (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30) NOT NULL,\n  email VARCHAR(40) NOT NULL UNIQUE\n);",
        [
          holds("Utente", "nome, email", "'Ada', 'ada@example.com'"),
          probe(
            "L’id deve numerarsi da solo.",
            "INSERT INTO Utente (nome, email) VALUES ('Leo', 'leo@example.com'); SELECT id, nome FROM Utente ORDER BY id;"
          ),
          probe(
            "L’email non si può ripetere.",
            "INSERT INTO Utente (nome, email) VALUES ('Eva', 'ada@example.com');"
          ),
          probe(
            "Il nome è obbligatorio.",
            "INSERT INTO Utente (email) VALUES ('eva@example.com');"
          ),
        ]
      ),
      create(
        "Le tabelle Bici e Utente esistono già. Crea la tabella Noleggio. L’id si numera da solo. Tutti i campi sono obbligatori. I minuti sono più di 0.",
        "Noleggio(id, data, minuti, id_utente, id_bici)",
        bici,
        "CREATE TABLE Noleggio (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  data DATE NOT NULL,\n  minuti INT NOT NULL CHECK (minuti > 0),\n  id_utente INT NOT NULL,\n  id_bici INT NOT NULL,\n  FOREIGN KEY (id_utente) REFERENCES Utente(id),\n  FOREIGN KEY (id_bici) REFERENCES Bici(id)\n);",
        [
          holds(
            "Noleggio",
            "data, minuti, id_utente, id_bici",
            "'2027-05-03', 25, 1, 2"
          ),
          probe(
            "I minuti devono essere più di 0.",
            "INSERT INTO Noleggio (data, minuti, id_utente, id_bici) VALUES ('2027-05-03', 0, 1, 2);"
          ),
          probe(
            "id_utente deve essere una chiave esterna.",
            "INSERT INTO Noleggio (data, minuti, id_utente, id_bici) VALUES ('2027-05-03', 10, 99, 2);"
          ),
          probe(
            "id_bici deve essere una chiave esterna.",
            "INSERT INTO Noleggio (data, minuti, id_utente, id_bici) VALUES ('2027-05-03', 10, 1, 99);"
          ),
          probe(
            "L’utente è obbligatorio.",
            "INSERT INTO Noleggio (data, minuti, id_bici) VALUES ('2027-05-03', 10, 1);"
          ),
        ]
      ),
      create(
        "Le tabelle Volontario ed Evento esistono già. Crea Partecipa. Un volontario partecipa una volta sola allo stesso evento. Le ore sono obbligatorie, da 1 a 12.",
        "Partecipa(id_volontario, id_evento, ore)",
        eventi,
        "CREATE TABLE Partecipa (\n  id_volontario INT,\n  id_evento INT,\n  ore INT NOT NULL CHECK (ore BETWEEN 1 AND 12),\n  PRIMARY KEY (id_volontario, id_evento),\n  FOREIGN KEY (id_volontario) REFERENCES Volontario(id),\n  FOREIGN KEY (id_evento) REFERENCES Evento(id)\n);",
        [
          holds("Partecipa", "id_volontario, id_evento, ore", "1, 1, 4"),
          probe(
            "Un volontario può fare più eventi.",
            "INSERT INTO Partecipa (id_volontario, id_evento, ore) VALUES (1, 2, 3);"
          ),
          probe(
            "La stessa coppia non si può ripetere.",
            "INSERT INTO Partecipa (id_volontario, id_evento, ore) VALUES (1, 1, 2);"
          ),
          probe(
            "Le ore vanno da 1 a 12.",
            "INSERT INTO Partecipa (id_volontario, id_evento, ore) VALUES (2, 1, 13);"
          ),
          probe(
            "id_evento deve essere una chiave esterna.",
            "INSERT INTO Partecipa (id_volontario, id_evento, ore) VALUES (2, 99, 3);"
          ),
        ]
      ),
      create(
        "Crea le due tabelle. Gli id si numerano da soli. Titolo, data, ora e id_film sono obbligatori. La durata è in minuti ed è facoltativa. Titolo al massimo 60 caratteri. Se cancelli un film spariscono anche le sue proiezioni.",
        "Film(id, titolo, durata)\nProiezione(id, data, ora, id_film)",
        "",
        "CREATE TABLE Film (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  titolo VARCHAR(60) NOT NULL,\n  durata INT\n);\nCREATE TABLE Proiezione (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  data DATE NOT NULL,\n  ora TIME NOT NULL,\n  id_film INT NOT NULL,\n  FOREIGN KEY (id_film) REFERENCES Film(id) ON DELETE CASCADE\n);",
        [
          holds("Film", "titolo, durata", "'Il faro', 95"),
          probe(
            "La durata è facoltativa.",
            "INSERT INTO Film (titolo) VALUES ('La gita'); SELECT id, titolo, durata FROM Film ORDER BY id;"
          ),
          holds("Proiezione", "data, ora, id_film", "'2027-06-01', '21:00', 1"),
          probe(
            "id_film deve essere una chiave esterna.",
            "INSERT INTO Proiezione (data, ora, id_film) VALUES ('2027-06-01', '21:00', 99);"
          ),
          probe(
            "Cancellando un film devono sparire le sue proiezioni. Usa ON DELETE CASCADE.",
            "DELETE FROM Film WHERE id = 1; SELECT COUNT(*) FROM Proiezione;"
          ),
        ]
      ),
      create(
        "Crea le due tabelle. Gli id si numerano da soli. I testi sono obbligatori: nome al massimo 30 caratteri, testo 200. Lo stato può essere solo aperta, in corso o chiusa, e all’inizio è aperta. Il tecnico può mancare.",
        "Tecnico(id, nome)\nSegnalazione(id, testo, stato, id_tecnico)",
        "",
        "CREATE TABLE Tecnico (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30) NOT NULL\n);\nCREATE TABLE Segnalazione (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  testo VARCHAR(200) NOT NULL,\n  stato VARCHAR(10) NOT NULL DEFAULT 'aperta' CHECK (stato IN ('aperta', 'in corso', 'chiusa')),\n  id_tecnico INT,\n  FOREIGN KEY (id_tecnico) REFERENCES Tecnico(id)\n);",
        [
          holds("Tecnico", "nome", "'Bruno'"),
          probe(
            "Lo stato iniziale è aperta, e il tecnico può mancare.",
            "INSERT INTO Segnalazione (testo) VALUES ('Lampione rotto'); SELECT testo, stato, id_tecnico FROM Segnalazione;"
          ),
          probe(
            "Lo stato in corso deve essere accettato.",
            "INSERT INTO Segnalazione (testo, stato, id_tecnico) VALUES ('Buca', 'in corso', 1);"
          ),
          probe(
            "Altri stati vanno rifiutati.",
            "INSERT INTO Segnalazione (testo, stato) VALUES ('Buca', 'persa');"
          ),
          probe(
            "id_tecnico deve essere una chiave esterna.",
            "INSERT INTO Segnalazione (testo, id_tecnico) VALUES ('Buca', 99);"
          ),
        ]
      ),
      create(
        "Crea le quattro tabelle, nell’ordine giusto. Gli id si numerano da soli. I nomi hanno al massimo 30 caratteri, il titolo 40. Tutti i campi sono obbligatori. Il punteggio va da 0 a 100. Uno studente svolge un quiz una volta sola.",
        "Docente(id, nome)\nQuiz(id, titolo, id_docente)\nStudente(id, nome)\nSvolge(id_studente, id_quiz, punteggio)",
        "",
        "CREATE TABLE Docente (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30) NOT NULL\n);\nCREATE TABLE Quiz (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  titolo VARCHAR(40) NOT NULL,\n  id_docente INT NOT NULL,\n  FOREIGN KEY (id_docente) REFERENCES Docente(id)\n);\nCREATE TABLE Studente (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30) NOT NULL\n);\nCREATE TABLE Svolge (\n  id_studente INT,\n  id_quiz INT,\n  punteggio INT NOT NULL CHECK (punteggio BETWEEN 0 AND 100),\n  PRIMARY KEY (id_studente, id_quiz),\n  FOREIGN KEY (id_studente) REFERENCES Studente(id),\n  FOREIGN KEY (id_quiz) REFERENCES Quiz(id)\n);",
        [
          holds("Docente", "nome", "'Carla'"),
          holds("Quiz", "titolo, id_docente", "'Le join', 1"),
          holds("Studente", "nome", "'Ivan'"),
          holds("Svolge", "id_studente, id_quiz, punteggio", "1, 1, 80"),
          probe(
            "Uno studente svolge un quiz una volta sola.",
            "INSERT INTO Svolge (id_studente, id_quiz, punteggio) VALUES (1, 1, 90);"
          ),
          probe(
            "Il punteggio va da 0 a 100.",
            "INSERT INTO Studente (nome) VALUES ('Rita'); INSERT INTO Svolge (id_studente, id_quiz, punteggio) VALUES (2, 1, 101);"
          ),
          probe(
            "id_docente deve essere una chiave esterna.",
            "INSERT INTO Quiz (titolo, id_docente) VALUES ('Le query', 99);"
          ),
          probe(
            "id_quiz deve essere una chiave esterna.",
            "INSERT INTO Svolge (id_studente, id_quiz, punteggio) VALUES (1, 99, 50);"
          ),
        ]
      ),
    ],
    id: DDL,
    lesson: [
      text(
        "La traccia chiede il codice SQL delle tabelle, con i vincoli. Qualche volta ne basta una parte."
      ),
      text(
        "Scegli le tabelle più ricche: quelle con chiavi esterne e controlli. Mostrano di più."
      ),
      table(
        ["nella traccia", "nel codice"],
        [
          ["identificato da", "PRIMARY KEY"],
          ["obbligatorio, deve", "NOT NULL"],
          ["unico, non si ripete", "UNIQUE"],
          ["da 1 a 10, solo questi valori", "CHECK"],
          ["all’inizio vale", "DEFAULT"],
          ["appartiene a", "FOREIGN KEY"],
        ]
      ),
      text("L’ordine conta: prima le tabelle senza chiavi esterne."),
      text(
        "Usa gli stessi nomi dello schema logico. Un nome diverso sembra un errore."
      ),
    ],
    needs: [LOGICO, "inf.ddl.caso"],
    title: "Il codice SQL delle tabelle di una traccia",
    unit: UNIT,
  }),

  skill({
    contains: [
      ["inf.agg.group-join", 1],
      ["inf.agg.having", 0.5],
      ["inf.sub.massimo", 0.5],
    ],
    example: {
      prompt: [
        text(
          "Mostra il nome degli utenti con il totale dei minuti, dal più alto. Solo per i noleggi di maggio 2027."
        ),
        code("sql", LOGICO_BICI),
      ],
      steps: [
        [
          text("Servono Utente e Noleggio. Le unisco con id_utente."),
          code(
            "sql",
            "FROM Utente JOIN Noleggio\n  ON Utente.id = Noleggio.id_utente"
          ),
        ],
        [
          text(
            "Maggio è una condizione sulle righe: WHERE. Un totale per utente vuole GROUP BY."
          ),
          code(
            "sql",
            "SELECT nome, SUM(minuti) AS totale\nFROM Utente JOIN Noleggio\n  ON Utente.id = Noleggio.id_utente\nWHERE data BETWEEN '2027-05-01' AND '2027-05-31'\nGROUP BY Utente.id, nome\nORDER BY totale DESC;"
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          text(
            "Mostra modello e id delle bici che sono nella stazione Centro."
          ),
          code("sql", LOGICO_BICI),
        ],
        steps: [
          askQuery(
            "Scrivi la query, con id e poi modello",
            noleggi,
            "SELECT Bici.id, modello\nFROM Bici JOIN Stazione ON Bici.id_stazione = Stazione.id\nWHERE Stazione.nome = 'Centro';"
          ),
        ],
      },
      {
        prompt: [
          text(
            "Mostra data, nome dell’utente e modello di ogni noleggio, dal più recente."
          ),
          text(
            "A parità di data metti prima il nome che viene prima in ordine alfabetico."
          ),
          code("sql", LOGICO_BICI),
        ],
        steps: [
          askQuery(
            "Scrivi la query",
            noleggi,
            "SELECT data, nome, modello\nFROM Noleggio\n  JOIN Utente ON Noleggio.id_utente = Utente.id\n  JOIN Bici ON Noleggio.id_bici = Bici.id\nORDER BY data DESC, nome;",
            { ordered: true }
          ),
        ],
      },
      {
        prompt: [
          text(
            "Mostra ogni stazione con il numero di bici presenti, anche quelle senza bici."
          ),
          code("sql", LOGICO_BICI),
        ],
        steps: [
          askQuery(
            "Scrivi la query, con nome e numero",
            noleggi,
            "SELECT nome, COUNT(Bici.id) AS numero\nFROM Stazione LEFT JOIN Bici ON Bici.id_stazione = Stazione.id\nGROUP BY Stazione.id, nome;"
          ),
        ],
      },
      {
        prompt: [
          text("Mostra gli utenti che non hanno mai noleggiato una bici."),
          code("sql", LOGICO_BICI),
        ],
        steps: [
          askQuery(
            "Scrivi la query, con il solo nome",
            noleggi,
            "SELECT nome FROM Utente\nWHERE id NOT IN (SELECT id_utente FROM Noleggio);"
          ),
        ],
      },
      {
        prompt: [
          text("Mostra i volontari con più di 5 ore in totale, con le ore."),
          code("sql", LOGICO_VOLONTARI),
        ],
        steps: [
          askQuery(
            "Scrivi la query, con nome e ore",
            volontari,
            "SELECT nome, SUM(ore) AS totale\nFROM Volontario JOIN Partecipa ON Volontario.id = Partecipa.id_volontario\nGROUP BY Volontario.id, nome\nHAVING SUM(ore) > 5;"
          ),
        ],
      },
      {
        prompt: [
          text(
            "Mostra gli eventi al completo, cioè con tanti volontari quanti sono i posti."
          ),
          code("sql", LOGICO_VOLONTARI),
        ],
        steps: [
          askQuery(
            "Scrivi la query, con il solo titolo",
            volontari,
            "SELECT titolo\nFROM Evento JOIN Partecipa ON Evento.id = Partecipa.id_evento\nGROUP BY Evento.id, titolo, posti\nHAVING COUNT(*) = posti;"
          ),
        ],
      },
      {
        prompt: [
          text(
            "Mostra la bici noleggiata più volte, con il numero di noleggi. Se c’è parità mostrale tutte."
          ),
          code("sql", LOGICO_BICI),
        ],
        steps: [
          askQuery(
            "Scrivi la query, con id della bici e numero",
            noleggi,
            "SELECT id_bici, COUNT(*) AS numero\nFROM Noleggio\nGROUP BY id_bici\nHAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM Noleggio GROUP BY id_bici);"
          ),
        ],
      },
    ],
    id: QUERY,
    lesson: [
      text(
        "Le query valgono molto, e si somigliano. Per ogni richiesta segui quattro passi."
      ),
      table(
        ["passo", "domanda"],
        [
          ["1", "quali tabelle contengono questi dati?"],
          ["2", "con quali chiavi le unisco?"],
          ["3", "quali righe tengo? WHERE"],
          ["4", "serve un calcolo per ogni cosa? GROUP BY"],
        ]
      ),
      text("Alcune parole della traccia ti aiutano."),
      table(
        ["parola", "che cosa usi"],
        [
          ["per ogni, per ciascun", "GROUP BY"],
          ["più di 5 in totale", "HAVING"],
          ["anche senza, anche zero", "LEFT JOIN"],
          ["mai, nessuno", "NOT IN"],
          ["il più, il maggiore", "subquery con MAX o ALL"],
        ]
      ),
      text("Accanto a ogni query scrivi una frase che dice che cosa fa."),
    ],
    needs: [DDL, "inf.agg.zero", "inf.agg.having", "inf.sub.massimo"],
    title: "Le query di una traccia",
    unit: UNIT,
  }),

  skill({
    contains: [
      ["inf.pdb.tabella", 1],
      ["inf.pdb.insert", 1],
    ],
    example: {
      prompt: [
        text(
          "Un utente entrato nel sito vede i propri noleggi. Nella sessione c’è id_utente."
        ),
        code("sql", LOGICO_BICI),
      ],
      steps: [
        [
          text("Prima la sicurezza: senza accesso va al login."),
          code(
            "php",
            'session_start();\nif (!isset($_SESSION["id_utente"])) {\n  header("Location: login.php");\n  exit;\n}'
          ),
        ],
        [
          text("Poi la query preparata, con l’id della sessione."),
          code(
            "php",
            '$conn = new mysqli("localhost", "root", "", "bici");\n$stmt = $conn->prepare("SELECT data, minuti FROM Noleggio WHERE id_utente = ?");\n$stmt->bind_param("i", $_SESSION["id_utente"]);\n$stmt->execute();\n$ris = $stmt->get_result();'
          ),
        ],
        [
          text("Infine la tabella HTML."),
          code(
            "php",
            'echo "<table><tr><th>Data</th><th>Minuti</th></tr>";\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<tr><td>" . $riga["data"] . "</td><td>" . $riga["minuti"] . "</td></tr>";\n}\necho "</table>";'
          ),
        ],
      ],
    },
    exercises: [
      page(
        "Mostra in una tabella HTML le stazioni, con le intestazioni Nome e Indirizzo. Il database si chiama bici.",
        "Stazione(id, nome, indirizzo)",
        noleggi,
        `${CONNETTI("bici")}$ris = $conn->query("SELECT nome, indirizzo FROM Stazione");\necho "<table><tr><th>Nome</th><th>Indirizzo</th></tr>";\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<tr><td>" . htmlspecialchars($riga["nome"]) . "</td><td>" . htmlspecialchars($riga["indirizzo"]) . "</td></tr>";\n}\necho "</table>";`,
        [
          {
            shows: [
              "Nome Indirizzo",
              "Centro Piazza Grande 1",
              "Parco Viale Verde 3",
            ],
          },
        ]
      ),
      page(
        "Arriva id_stazione con GET. Mostra i modelli delle bici in quella stazione, o «Nessuna bici». Il database si chiama bici.",
        "Bici(id, modello, id_stazione)",
        noleggi,
        `${CONNETTI("bici")}$stmt = $conn->prepare("SELECT modello FROM Bici WHERE id_stazione = ?");\n$stmt->bind_param("i", $_GET["id_stazione"]);\n$stmt->execute();\n$ris = $stmt->get_result();\nif ($ris->num_rows == 0) {\n  echo "Nessuna bici";\n}\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<p>" . htmlspecialchars($riga["modello"]) . "</p>";\n}`,
        [
          {
            get: { id_stazione: "1" },
            hides: ["Nessuna"],
            shows: ["Città", "Elettrica", "Cargo"],
          },
          { get: { id_stazione: "3" }, shows: ["Nessuna bici"] },
        ]
      ),
      page(
        "Nella sessione c’è id_utente. Mostra data e minuti dei noleggi di quell’utente, e nient’altro. Senza accesso manda a login.php. Il database si chiama bici.",
        "Noleggio(id, data, minuti, id_utente, id_bici)",
        noleggi,
        `session_start();\nif (!isset($_SESSION["id_utente"])) {\n  header("Location: login.php");\n  exit;\n}\n${CONNETTI("bici")}$stmt = $conn->prepare("SELECT data, minuti FROM Noleggio WHERE id_utente = ?");\n$stmt->bind_param("i", $_SESSION["id_utente"]);\n$stmt->execute();\n$ris = $stmt->get_result();\necho "<table><tr><th>Data</th><th>Minuti</th></tr>";\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<tr><td>" . $riga["data"] . "</td><td>" . $riga["minuti"] . "</td></tr>";\n}\necho "</table>";`,
        [
          {
            hides: ["2027-04-02", "2027-05-21"],
            session: { id_utente: "2" },
            shows: ["2027-05-03", "60", "2027-06-01"],
          },
          { redirect: "login.php" },
        ]
      ),
      page(
        "Nella sessione c’è id_volontario. Arrivano id_evento e ore con POST. Registra la partecipazione e manda a eventi.php. Se le ore non sono un numero da 1 a 12 mostra «Ore non valide» e non salvare. Il database si chiama eventi.",
        "Partecipa(id_volontario, id_evento, ore)",
        volontari,
        `session_start();\n$ore = $_POST["ore"] ?? "";\nif (!is_numeric($ore) || $ore < 1 || $ore > 12) {\n  die("Ore non valide");\n}\n${CONNETTI("eventi")}$stmt = $conn->prepare("INSERT INTO Partecipa (id_volontario, id_evento, ore) VALUES (?, ?, ?)");\n$stmt->bind_param("iii", $_SESSION["id_volontario"], $_POST["id_evento"], $ore);\n$stmt->execute();\nheader("Location: eventi.php");\nexit;`,
        [
          {
            post: { id_evento: "4", ore: "3" },
            redirect: "eventi.php",
            session: { id_volontario: "3" },
          },
          {
            post: { id_evento: "4", ore: "20" },
            session: { id_volontario: "3" },
            shows: ["Ore non valide"],
          },
        ],
        [
          probe(
            "Le righe di Partecipa non sono quelle giuste.",
            "SELECT id_volontario, id_evento, ore FROM Partecipa ORDER BY id_volontario, id_evento;"
          ),
        ]
      ),
      page(
        "Arriva citta con GET. Mostra titolo e data degli eventi delle associazioni di quella città, in ordine di data. Se non ce ne sono mostra «Nessun evento». Il database si chiama eventi.",
        "Associazione(id, nome, citta)\nEvento(id, titolo, data, posti, id_associazione)",
        volontari,
        `${CONNETTI("eventi")}$stmt = $conn->prepare("SELECT titolo, data FROM Evento JOIN Associazione ON Evento.id_associazione = Associazione.id WHERE citta = ? ORDER BY data");\n$stmt->bind_param("s", $_GET["citta"]);\n$stmt->execute();\n$ris = $stmt->get_result();\nif ($ris->num_rows == 0) {\n  echo "Nessun evento";\n}\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<p>" . htmlspecialchars($riga["titolo"]) . " " . $riga["data"] . "</p>";\n}`,
        [
          {
            get: { citta: "Arezzo" },
            hides: ["Raccolta cibo"],
            shows: [
              "Pulizia del parco 2027-05-08",
              "Festa del fiume 2027-06-20",
            ],
          },
          { get: { citta: "Lucca" }, shows: ["Nessun evento"] },
        ]
      ),
      page(
        "Nella sessione c’è id_volontario. Arriva id_evento con POST. Se l’evento ha ancora posti registra la partecipazione con 0 ore e mostra «Iscritto». Se è pieno mostra «Evento al completo». Il database si chiama eventi.",
        "Evento(id, titolo, data, posti, id_associazione)\nPartecipa(id_volontario, id_evento, ore)",
        volontari,
        `session_start();\n${CONNETTI("eventi")}$stmt = $conn->prepare("SELECT posti, COUNT(id_volontario) AS iscritti FROM Evento LEFT JOIN Partecipa ON Evento.id = Partecipa.id_evento WHERE Evento.id = ? GROUP BY Evento.id, posti");\n$stmt->bind_param("i", $_POST["id_evento"]);\n$stmt->execute();\n$evento = $stmt->get_result()->fetch_assoc();\nif ($evento["iscritti"] >= $evento["posti"]) {\n  die("Evento al completo");\n}\n$stmt = $conn->prepare("INSERT INTO Partecipa (id_volontario, id_evento, ore) VALUES (?, ?, 0)");\n$stmt->bind_param("ii", $_SESSION["id_volontario"], $_POST["id_evento"]);\n$stmt->execute();\necho "Iscritto";`,
        [
          {
            post: { id_evento: "1" },
            session: { id_volontario: "3" },
            shows: ["Iscritto"],
          },
          {
            hides: ["Iscritto"],
            post: { id_evento: "3" },
            session: { id_volontario: "3" },
            shows: ["Evento al completo"],
          },
        ],
        [
          probe(
            "Le righe di Partecipa non sono quelle giuste.",
            "SELECT id_volontario, id_evento, ore FROM Partecipa ORDER BY id_volontario, id_evento;"
          ),
        ]
      ),
    ],
    id: PAGINA,
    lesson: [
      text(
        "La traccia chiede una parte importante dell’applicazione, a tua scelta. Scegli una pagina che legge o scrive il database."
      ),
      text("Ogni pagina ha lo stesso scheletro."),
      table(
        ["pezzo", "codice"],
        [
          ["1. accesso", "session_start e controllo"],
          ["2. dati", "lettura e controlli di $_GET o $_POST"],
          ["3. database", "connessione e query preparata"],
          ["4. risposta", "tabella HTML, oppure header"],
        ]
      ),
      text(
        "Impara questo scheletro a memoria. Nella prova cambi solo la query e i nomi."
      ),
      text("Se la pagina riceve dati, scrivi anche il form HTML che li manda."),
      text(
        "Metti un commento breve sopra ogni pezzo. Aiuta chi corregge, e anche te."
      ),
    ],
    needs: [QUERY, "inf.pdb.insert", "inf.pdb.tabella", "inf.web.protette"],
    title: "La pagina web di una traccia",
    unit: UNIT,
  }),

  theory({
    after: [PAGINA, "inf.nor.teoria", "inf.sub.teoria"],
    id: QUESITI,
    items: [
      recall(
        `${QUESITI}.caso`,
        "Nelle prove passate, quali due quesiti estendono di solito il caso della prima parte?",
        "i primi due",
        [
          "primi due",
          "il primo e il secondo",
          "primo e secondo",
          "I e II",
          "1 e 2",
        ]
      ),
      recall(
        `${QUESITI}.quanti`,
        "Quanti quesiti propone di solito la seconda parte?",
        "4",
        ["quattro"]
      ),
      explain(
        `${QUESITI}.acid`,
        "Quesito di esempio: spiega che cos’è una transazione e a che cosa serve, con un esempio.",
        "Una transazione è un gruppo di operazioni che si eseguono tutte o nessuna. Serve a non lasciare i dati a metà. Per esempio in un bonifico tolgo 100 euro da un conto e li aggiungo a un altro. Se la seconda operazione fallisce, con ROLLBACK annullo anche la prima. Se tutto va bene confermo con COMMIT.",
        [
          ["definizione", "Le operazioni si eseguono tutte o nessuna"],
          ["scopo", "I dati non restano a metà se qualcosa va male"],
          ["esempio", "Un esempio adatto, come un bonifico"],
        ],
        [["comandi", "Cita COMMIT e ROLLBACK"]]
      ),
      explain(
        `${QUESITI}.normale`,
        "Quesito di esempio: perché Ordine(id, data, id_cliente, nome_cliente) non è in terza forma normale? Come la correggi?",
        "nome_cliente dipende da id_cliente, che non è la chiave. È una dipendenza transitiva, quindi il nome si ripete in ogni ordine. Creo la tabella Cliente(id, nome) e lascio Ordine(id, data, id_cliente).",
        [
          [
            "dipendenza",
            "nome_cliente dipende da id_cliente e non dalla chiave",
          ],
          [
            "correzione",
            "Divide in Ordine e Cliente, con id_cliente come chiave esterna",
          ],
        ],
        [["anomalia", "Il nome ripetuto può diventare incoerente"]]
      ),
      explain(
        `${QUESITI}.where`,
        "Quesito di esempio: spiega la differenza tra WHERE e HAVING, con un esempio.",
        "WHERE sceglie le righe prima del raggruppamento, HAVING sceglie i gruppi dopo. Per esempio WHERE data >= '2027-01-01' tiene solo gli ordini del 2027. HAVING COUNT(*) > 3 tiene solo i clienti con più di tre ordini. In HAVING posso usare le funzioni come COUNT, in WHERE no.",
        [
          ["where", "WHERE lavora sulle righe, prima dei gruppi"],
          ["having", "HAVING lavora sui gruppi, dopo GROUP BY"],
          ["esempio", "Un esempio giusto"],
        ]
      ),
    ],
    lesson: [
      text(
        "Nella seconda parte scegli due quesiti su quattro. Leggili tutti prima di cominciare la prova."
      ),
      table(
        ["quesito", "di solito chiede"],
        [
          ["I e II", "un’aggiunta al caso: un’entità, una pagina, una query"],
          ["III e IV", "teoria o un esercizio a parte"],
        ]
      ),
      text(
        "Gli argomenti più visti sono normalizzazione, gruppi in SQL, subquery, transazioni e sicurezza."
      ),
      text("Per un quesito di teoria rispondi in tre parti."),
      text("1. La definizione, in una frase."),
      text("2. A che cosa serve, o quale problema risolve."),
      text("3. Un esempio, meglio se sul caso della prima parte."),
      text("Scegli quelli che sai finire, non i più belli."),
    ],
    title: "I quesiti della seconda parte",
    unit: UNIT,
  }),

  skill({
    contains: [
      [ER, 1],
      [LOGICO, 1],
      [DDL, 1],
      [QUERY, 1],
      [PAGINA, 1],
    ],
    example: {
      prompt: [
        text(
          "Come dividi il tempo di una prova di 6 ore? Ecco un piano possibile."
        ),
      ],
      steps: [
        [
          text("Prima la progettazione, perché tutto il resto dipende da lei."),
          table(
            ["lavoro", "tempo"],
            [
              ["lettura e ipotesi", "30 minuti"],
              ["schema E/R", "45 minuti"],
              ["schema logico", "20 minuti"],
              ["codice SQL", "30 minuti"],
            ]
          ),
        ],
        [
          text(
            "Poi le query, la pagina e i quesiti. Tieni da parte il tempo per rileggere."
          ),
          table(
            ["lavoro", "tempo"],
            [
              ["query", "50 minuti"],
              ["architettura e pagina", "70 minuti"],
              ["due quesiti", "60 minuti"],
              ["rilettura e pause", "55 minuti"],
            ]
          ),
        ],
      ],
    },
    exercises: [
      draw(`${CLINICA} Disegna lo schema E/R.`, schemaClinica),
      {
        prompt: [
          text("Continua il caso della clinica veterinaria."),
          schema(schemaClinica),
          text(
            "Le chiavi esterne sono id_proprietario, id_animale e id_veterinario."
          ),
        ],
        steps: [
          askNumber("Quante tabelle servono?", 4),
          askRelation("Animale", ["id"], ["nome", "specie", "id_proprietario"]),
          askRelation(
            "Visita",
            ["id"],
            ["data", "motivo", "costo", "id_animale", "id_veterinario"]
          ),
        ],
      },
      create(
        "Continua il caso della clinica. Proprietario e Veterinario esistono già. Crea Animale e Visita. Gli id si numerano da soli e tutti i campi sono obbligatori. Nome e specie hanno al massimo 20 caratteri, il motivo 100. Il costo ha due decimali e non è negativo.",
        LOGICO_CLINICA,
        persone,
        `${CREA_ANIMALE}\n${CREA_VISITA}`,
        [
          holds(
            "Animale",
            "nome, specie, id_proprietario",
            "'Fido', 'cane', 1"
          ),
          holds(
            "Visita",
            "data, motivo, costo, id_animale, id_veterinario",
            "'2027-03-02', 'vaccino', 40.50, 1, 1"
          ),
          probe(
            "Il costo non può essere negativo.",
            "INSERT INTO Visita (data, motivo, costo, id_animale, id_veterinario) VALUES ('2027-03-02', 'vaccino', -1, 1, 1);"
          ),
          probe(
            "id_proprietario deve essere una chiave esterna.",
            "INSERT INTO Animale (nome, specie, id_proprietario) VALUES ('Rex', 'cane', 99);"
          ),
          probe(
            "id_animale deve essere una chiave esterna.",
            "INSERT INTO Visita (data, motivo, costo, id_animale, id_veterinario) VALUES ('2027-03-02', 'vaccino', 10, 99, 1);"
          ),
          probe(
            "id_veterinario deve essere una chiave esterna.",
            "INSERT INTO Visita (data, motivo, costo, id_animale, id_veterinario) VALUES ('2027-03-02', 'vaccino', 10, 1, 99);"
          ),
          probe(
            "Il motivo è obbligatorio.",
            "INSERT INTO Visita (data, costo, id_animale, id_veterinario) VALUES ('2027-03-02', 10, 1, 1);"
          ),
        ]
      ),
      {
        prompt: [
          text("Continua il caso della clinica. Scrivi quattro query."),
          code("sql", LOGICO_CLINICA),
        ],
        steps: [
          askQuery(
            "Data e motivo delle visite di Fido, dalla più recente",
            clinica,
            "SELECT data, motivo\nFROM Visita JOIN Animale ON Visita.id_animale = Animale.id\nWHERE Animale.nome = 'Fido'\nORDER BY data DESC;",
            { ordered: true }
          ),
          askQuery(
            "Nome di ogni veterinario e numero di visite, anche chi ne ha zero",
            clinica,
            "SELECT nome, COUNT(Visita.id) AS visite\nFROM Veterinario LEFT JOIN Visita ON Visita.id_veterinario = Veterinario.id\nGROUP BY Veterinario.id, nome;"
          ),
          askQuery(
            "Nome dei proprietari che hanno speso più di 100 euro in totale, con la spesa",
            clinica,
            "SELECT Proprietario.nome, SUM(costo) AS spesa\nFROM Proprietario\n  JOIN Animale ON Animale.id_proprietario = Proprietario.id\n  JOIN Visita ON Visita.id_animale = Animale.id\nGROUP BY Proprietario.id, Proprietario.nome\nHAVING SUM(costo) > 100;"
          ),
          askQuery(
            "Nome degli animali che non hanno mai fatto una visita",
            clinica,
            "SELECT nome FROM Animale\nWHERE id NOT IN (SELECT id_animale FROM Visita);"
          ),
        ],
      },
      page(
        "Continua il caso della clinica. Nella sessione c’è id_proprietario. Mostra in una tabella le visite dei suoi animali, dalla più recente. Le intestazioni sono Animale, Data e Motivo. Senza accesso manda a login.php. Il database si chiama clinica.",
        LOGICO_CLINICA,
        clinica,
        `session_start();\nif (!isset($_SESSION["id_proprietario"])) {\n  header("Location: login.php");\n  exit;\n}\n${CONNETTI("clinica")}$stmt = $conn->prepare("SELECT nome, data, motivo FROM Visita JOIN Animale ON Visita.id_animale = Animale.id WHERE id_proprietario = ? ORDER BY data DESC");\n$stmt->bind_param("i", $_SESSION["id_proprietario"]);\n$stmt->execute();\n$ris = $stmt->get_result();\necho "<table><tr><th>Animale</th><th>Data</th><th>Motivo</th></tr>";\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<tr>";\n  echo "<td>" . htmlspecialchars($riga["nome"]) . "</td>";\n  echo "<td>" . $riga["data"] . "</td>";\n  echo "<td>" . htmlspecialchars($riga["motivo"]) . "</td>";\n  echo "</tr>";\n}\necho "</table>";`,
        [
          {
            hides: ["Rex"],
            session: { id_proprietario: "1" },
            shows: [
              "Animale Data Motivo",
              "Micia 2027-05-05 vaccino Fido 2027-04-12 controllo Fido 2027-03-02 vaccino",
            ],
          },
          {
            hides: ["Fido"],
            session: { id_proprietario: "2" },
            shows: ["Rex 2027-06-03 controllo Rex 2027-04-20 intervento"],
          },
          { redirect: "login.php" },
        ]
      ),
      {
        prompt: [
          text(
            "Chiudi il caso della clinica veterinaria. Mancano due testi brevi."
          ),
        ],
        steps: [
          askReason(
            "Scrivi tre ipotesi aggiuntive per questo caso.",
            "Suppongo che un animale sia registrato da un solo proprietario, anche se la famiglia è più grande. Suppongo che il costo sia salvato alla fine della visita. Suppongo che solo i veterinari e la segreteria possano inserire le visite, mentre i proprietari le leggono.",
            [
              ["tre", "Scrive tre ipotesi"],
              [
                "coerenti",
                "Sono legate al caso e non contraddicono la traccia",
              ],
            ]
          ),
          askReason(
            "Descrivi l’architettura dell’applicazione in cinque o sei frasi.",
            "Propongo un’architettura a tre livelli. Il client è il browser, con pagine HTML e CSS. Il server web è Apache con PHP, che controlla gli accessi con le sessioni. I dati stanno in un database MySQL, che il browser non raggiunge mai. Uso un hosting, perché la clinica ha pochi utenti. La comunicazione è in HTTPS, le password sono hash e le query sono preparate.",
            [
              [
                "livelli",
                "Descrive client, server web con il linguaggio, e DBMS",
              ],
              ["dove", "Dice dove sta l’applicazione, con un motivo"],
              ["sicurezza", "Cita almeno due misure di sicurezza"],
            ]
          ),
        ],
      },
    ],
    id: COMPLETA,
    lesson: [
      text(
        "Qui svolgi un caso intero, un pezzo alla volta. Ogni esercizio è un punto della traccia."
      ),
      table(
        ["punto", "che cosa consegni"],
        [
          ["1", "ipotesi e schema E/R"],
          ["2", "schema logico"],
          ["3", "codice SQL delle tabelle"],
          ["4", "query"],
          ["5", "architettura e una pagina web"],
        ]
      ),
      text(
        "Nella prova lavora in quest’ordine, perché ogni punto usa quello prima."
      ),
      text(
        "Se ti blocchi su una query, lascia uno spazio e vai avanti. Torna alla fine."
      ),
      text(
        "Scrivi sempre qualcosa per ogni punto. Anche una parte giusta può dare punti."
      ),
    ],
    needs: [PAGINA],
    title: "Una prova completa a pezzi",
    unit: UNIT,
  }),
];
