import type { Probe } from "@diploma/course-format";

import {
  askChange,
  askNumber,
  askWord,
  code,
  explain,
  paragraphs,
  recall,
  skill,
  table,
  text,
  theory,
} from "./build.ts";
import type { Exercise } from "./build.ts";
import { palestra, prodotti, scuola, soci } from "./databases.ts";

/**
 * Unit 5: creating tables. An answer is judged by what the tables it makes
 * accept and refuse, so any correct way of writing them passes.
 */

const UNIT = "Creare le tabelle: DDL";

const LINGUAGGI = "inf.ddl.linguaggi";
const CREATE = "inf.ddl.create";
const TIPI = "inf.ddl.tipi";
const PRIMARIA = "inf.ddl.primaria";
const VINCOLI = "inf.ddl.vincoli";
const CHECK = "inf.ddl.check";
const ESTERNA = "inf.ddl.esterna";
const CASCADE = "inf.ddl.cascade";
const NN = "inf.ddl.nn";
const ALTER = "inf.ddl.alter";
const INDICI = "inf.ddl.indici";
const CASO = "inf.ddl.caso";

const probe = (says: string, sql: string): Probe => ({ says, sql });

/** Adds one good row and reads it back, which needs every column to be there. */
const holds = (name: string, columns: string, row: string): Probe =>
  probe(
    `Controlla i nomi e i tipi: serve ${name}(${columns}).`,
    `INSERT INTO ${name} (${columns}) VALUES (${row}); SELECT ${columns} FROM ${name};`
  );

/** An exercise that asks for a change to the database. */
const change = (
  request: string,
  schema: string | undefined,
  setup: string,
  solution: string,
  probes: readonly [Probe, ...Probe[]]
): Exercise => ({
  prompt: [
    ...paragraphs(request),
    ...(schema === undefined ? [] : [code("sql", schema)]),
  ],
  steps: [askChange("Scrivi il codice SQL", setup, solution, probes)],
});

const create = (
  request: string,
  schema: string,
  solution: string,
  probes: readonly [Probe, ...Probe[]]
) => change(request, schema, "", solution, probes);

const autore = `CREATE TABLE Autore (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(40) NOT NULL
);
INSERT INTO Autore (nome) VALUES ('Svevo'), ('Calvino');
`;

const reparto = `CREATE TABLE Reparto (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(20) NOT NULL
);
INSERT INTO Reparto (nome) VALUES ('Vendite'), ('Tecnico');
`;

const squadra = `CREATE TABLE Squadra (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(20) NOT NULL
);
INSERT INTO Squadra (nome) VALUES ('Aquile'), ('Lupi'), ('Orsi');
`;

const attoreFilm = `CREATE TABLE Attore (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(40) NOT NULL
);
CREATE TABLE Film (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titolo VARCHAR(60) NOT NULL
);
INSERT INTO Attore (nome) VALUES ('Ada'), ('Leo');
INSERT INTO Film (titolo) VALUES ('Il faro'), ('La gita');
`;

export const ddl = [
  theory({
    after: ["inf.rel.deriva-caso"],
    id: LINGUAGGI,
    items: [
      recall(
        `${LINGUAGGI}.create`,
        "A quale parte di SQL appartiene CREATE TABLE? Scrivi la sigla.",
        "DDL",
        ["Data Definition Language"]
      ),
      recall(
        `${LINGUAGGI}.insert`,
        "A quale parte di SQL appartiene INSERT? Scrivi la sigla.",
        "DML",
        ["Data Manipulation Language"]
      ),
      recall(
        `${LINGUAGGI}.grant`,
        "A quale parte di SQL appartiene GRANT, che dà i permessi? Scrivi la sigla.",
        "DCL",
        ["Data Control Language"]
      ),
      explain(
        `${LINGUAGGI}.parti`,
        "Da quali parti è composto il linguaggio SQL? A che cosa serve ognuna?",
        "Il DDL definisce la struttura: CREATE, ALTER, DROP. Il DML modifica i dati: INSERT, UPDATE, DELETE. Il QL li interroga, con SELECT. Il DCL gestisce i permessi: GRANT e REVOKE.",
        [
          ["ddl", "Il DDL definisce la struttura, per esempio con CREATE"],
          ["dml", "Il DML modifica i dati, per esempio con INSERT"],
          ["ql", "SELECT serve a interrogare i dati"],
        ],
        [["dcl", "Il DCL gestisce i permessi, con GRANT e REVOKE"]]
      ),
    ],
    lesson: [
      text("SQL è un linguaggio solo, diviso in parti."),
      table(
        ["sigla", "a che cosa serve", "comandi"],
        [
          ["DDL", "definire le tabelle", "CREATE, ALTER, DROP"],
          ["DML", "modificare i dati", "INSERT, UPDATE, DELETE"],
          ["QL", "interrogare i dati", "SELECT"],
          ["DCL", "gestire i permessi", "GRANT, REVOKE"],
        ]
      ),
      text(
        "Le prime lettere aiutano. DDL è Data Definition Language. DML è Data Manipulation Language. DCL è Data Control Language."
      ),
      text("Alcuni libri mettono SELECT dentro il DML."),
      text(
        "SQL è dichiarativo: dici che cosa vuoi. Il DBMS decide come ottenerlo."
      ),
    ],
    title: "I linguaggi di SQL: DDL, DML, QL, DCL",
    unit: UNIT,
  }),

  skill({
    example: {
      prompt: [
        text("Crea questa tabella. Il titolo ha al massimo 50 caratteri."),
        code("sql", "Film(titolo, anno)"),
      ],
      steps: [
        [
          text("Scrivo il nome della tabella e apro la parentesi."),
          code("sql", "CREATE TABLE Film ("),
        ],
        [
          text("Una riga per colonna: il nome, poi il tipo."),
          code("sql", "  titolo VARCHAR(50),\n  anno INT"),
        ],
        [
          text("Chiudo con parentesi e punto e virgola."),
          code(
            "sql",
            "CREATE TABLE Film (\n  titolo VARCHAR(50),\n  anno INT\n);"
          ),
        ],
      ],
    },
    exercises: [
      create(
        "Crea la tabella. Il nome ha al massimo 30 caratteri. Gli abitanti sono un numero intero.",
        "Citta(nome, abitanti)",
        "CREATE TABLE Citta (\n  nome VARCHAR(30),\n  abitanti INT\n);",
        [holds("Citta", "nome, abitanti", "'Siena', 53000")]
      ),
      create(
        "Crea la tabella. Il titolo ha al massimo 60 caratteri. Le pagine sono un numero intero.",
        "Libro(titolo, pagine)",
        "CREATE TABLE Libro (\n  titolo VARCHAR(60),\n  pagine INT\n);",
        [holds("Libro", "titolo, pagine", "'La tregua', 256")]
      ),
      {
        prompt: [
          code(
            "sql",
            "CREATE TABLE Auto (\n  marca VARCHAR(20)\n  posti INT\n);"
          ),
        ],
        steps: [
          askWord(
            "Il codice ha un errore. Che cosa manca dopo VARCHAR(20)?",
            "una virgola",
            ["virgola", "la virgola"]
          ),
          askChange(
            "Scrivi il codice corretto",
            "",
            "CREATE TABLE Auto (\n  marca VARCHAR(20),\n  posti INT\n);",
            [holds("Auto", "marca, posti", "'Fiat', 5")]
          ),
        ],
      },
      create(
        "Crea la tabella. Nome e cognome hanno al massimo 20 caratteri. La nascita è una data.",
        "Persona(nome, cognome, nascita)",
        "CREATE TABLE Persona (\n  nome VARCHAR(20),\n  cognome VARCHAR(20),\n  nascita DATE\n);",
        [
          holds(
            "Persona",
            "nome, cognome, nascita",
            "'Ada', 'Moretti', '2008-05-02'"
          ),
        ]
      ),
      create(
        "Crea la tabella. Titolo e autore hanno al massimo 40 caratteri. I secondi sono un numero intero. L’uscita è una data.",
        "Canzone(titolo, autore, secondi, uscita)",
        "CREATE TABLE Canzone (\n  titolo VARCHAR(40),\n  autore VARCHAR(40),\n  secondi INT,\n  uscita DATE\n);",
        [
          holds(
            "Canzone",
            "titolo, autore, secondi, uscita",
            "'Onde', 'Ada', 210, '2026-06-01'"
          ),
        ]
      ),
      create(
        "Crea due tabelle. I nomi hanno al massimo 30 caratteri. I posti e il piano sono numeri interi.",
        "Sala(nome, posti)\nUfficio(nome, piano)",
        "CREATE TABLE Sala (\n  nome VARCHAR(30),\n  posti INT\n);\nCREATE TABLE Ufficio (\n  nome VARCHAR(30),\n  piano INT\n);",
        [
          holds("Sala", "nome, posti", "'Blu', 40"),
          holds("Ufficio", "nome, piano", "'Segreteria', 2"),
        ]
      ),
    ],
    id: CREATE,
    lesson: [
      text("CREATE TABLE crea una tabella vuota."),
      code(
        "sql",
        "CREATE TABLE Corso (\n  titolo VARCHAR(30),\n  posti INT,\n  inizio DATE\n);"
      ),
      text(
        "Dentro le parentesi scrivi una riga per ogni colonna: nome e tipo."
      ),
      text("Tra una riga e l’altra c’è una virgola. Dopo l’ultima non c’è."),
      text(
        "I tipi più usati sono tre: VARCHAR(30) per un testo di 30 caratteri al massimo, INT per un numero intero, DATE per una data."
      ),
      text("Per ora le tabelle sono senza chiave. Arriva tra poco."),
    ],
    needs: [LINGUAGGI],
    title: "CREATE TABLE",
    unit: UNIT,
  }),

  skill({
    contains: [[CREATE, 1]],
    example: {
      prompt: [
        text(
          "Scegli i tipi per un prodotto con codice di 3 lettere, nome, prezzo e data di arrivo."
        ),
      ],
      steps: [
        [
          text(
            "Il codice ha sempre 3 caratteri: CHAR(3). Il nome ha lunghezza variabile: VARCHAR(40)."
          ),
        ],
        [
          text("Il prezzo ha i centesimi: DECIMAL(6,2). La data è DATE."),
          code(
            "sql",
            "CREATE TABLE Prodotto (\n  codice CHAR(3),\n  nome VARCHAR(40),\n  prezzo DECIMAL(6,2),\n  arrivo DATE\n);"
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Scegli il tipo. Scrivi solo il nome del tipo.")],
        steps: [
          askWord("Il numero di gol di una partita", "INT", [
            "INTEGER",
            "TINYINT",
            "SMALLINT",
          ]),
          askWord("Il giorno di nascita", "DATE"),
        ],
      },
      {
        prompt: [text("Scegli il tipo. Scrivi solo il nome del tipo.")],
        steps: [
          askWord("Il prezzo di un libro, con i centesimi", "DECIMAL", [
            "NUMERIC",
            "DECIMAL(6,2)",
            "DECIMAL(5,2)",
            "DECIMAL(8,2)",
            "DECIMAL(10,2)",
          ]),
          askWord(
            "L’inizio di una prenotazione, con giorno e ora insieme",
            "DATETIME",
            ["TIMESTAMP"]
          ),
        ],
      },
      {
        prompt: [
          text("Una colonna contiene numeri di telefono, come 0575 12345."),
        ],
        steps: [
          askWord("Va bene il tipo INT? Scrivi sì o no.", "no"),
          askWord("Con INT quale cifra iniziale si perde?", "0", [
            "zero",
            "lo zero",
            "lo 0",
          ]),
        ],
      },
      create(
        "Crea la tabella. La targa ha sempre 7 caratteri. Il modello ne ha al massimo 30. Il prezzo arriva a 99999,99.",
        "Auto(targa, modello, prezzo)",
        "CREATE TABLE Auto (\n  targa CHAR(7),\n  modello VARCHAR(30),\n  prezzo DECIMAL(7,2)\n);",
        [
          holds(
            "Auto",
            "targa, modello, prezzo",
            "'AB123CD', 'Panda', 12500.50"
          ),
          probe(
            "La targa deve avere al massimo 7 caratteri.",
            "INSERT INTO Auto (targa) VALUES ('AB123CD9');"
          ),
        ]
      ),
      {
        prompt: [text("Una colonna è di tipo DECIMAL(5,2).")],
        steps: [
          askNumber("Quante cifre ci sono dopo la virgola?", 2),
          askWord("Qual è il valore più grande?", "999,99", ["999.99"]),
        ],
      },
      create(
        "Crea la tabella. Il titolo ha al massimo 80 caratteri. Il testo è lungo, senza limite. La pubblicazione ha giorno e ora.",
        "Articolo(titolo, testo, pubblicato)",
        "CREATE TABLE Articolo (\n  titolo VARCHAR(80),\n  testo TEXT,\n  pubblicato DATETIME\n);",
        [
          holds(
            "Articolo",
            "titolo, testo, pubblicato",
            "'Neve in città', 'Questa mattina la neve ha coperto tutta la città e le scuole sono rimaste chiuse per l’intera giornata di lunedì.', '2027-01-12 08:30:00'"
          ),
        ]
      ),
      create(
        "Crea la tabella di un esame. La matricola è un intero. La materia ha al massimo 30 caratteri. Il giorno è una data. Il punteggio ha due cifre intere e un decimale.",
        "Esame(matricola, materia, giorno, punteggio)",
        "CREATE TABLE Esame (\n  matricola INT,\n  materia VARCHAR(30),\n  giorno DATE,\n  punteggio DECIMAL(3,1)\n);",
        [
          holds(
            "Esame",
            "matricola, materia, giorno, punteggio",
            "101, 'Storia', '2027-02-10', 27.5"
          ),
          probe(
            "Il giorno deve essere di tipo DATE.",
            "INSERT INTO Esame (giorno) VALUES ('ieri');"
          ),
        ]
      ),
    ],
    id: TIPI,
    lesson: [
      text("Il tipo dice quali valori entrano nella colonna."),
      table(
        ["tipo", "valori", "esempio"],
        [
          ["INT", "numeri interi", "42"],
          ["DECIMAL(6,2)", "6 cifre, 2 decimali", "1250.90"],
          ["CHAR(3)", "testo di lunghezza fissa", "'P01'"],
          ["VARCHAR(40)", "testo fino a 40", "'Mouse'"],
          ["TEXT", "testo lungo", "un articolo"],
          ["DATE", "data", "'2027-06-16'"],
          ["DATETIME", "data e ora", "'2027-06-16 08:30:00'"],
          ["BOOLEAN", "vero o falso", "TRUE"],
        ]
      ),
      text(
        "Usa DECIMAL per i soldi. FLOAT è approssimato e sbaglia i centesimi."
      ),
      text("Telefono e CAP sono testi: lo zero iniziale conta."),
    ],
    needs: [CREATE],
    title: "Scegliere il tipo di dato",
    unit: UNIT,
  }),

  skill({
    contains: [[TIPI, 1]],
    example: {
      prompt: [
        text("Crea la tabella. L’id è un numero dato dal DBMS."),
        code("sql", "Cliente(id, nome)"),
      ],
      steps: [
        [
          text(
            "La chiave è id. La scrivo con PRIMARY KEY, e con AUTO_INCREMENT la numera il DBMS."
          ),
          code("sql", "id INT AUTO_INCREMENT PRIMARY KEY"),
        ],
        [
          code(
            "sql",
            "CREATE TABLE Cliente (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30)\n);"
          ),
        ],
      ],
    },
    exercises: [
      create(
        "Crea la tabella. La targa ha 7 caratteri ed è la chiave primaria. La marca ha al massimo 20 caratteri.",
        "Auto(targa, marca)",
        "CREATE TABLE Auto (\n  targa CHAR(7) PRIMARY KEY,\n  marca VARCHAR(20)\n);",
        [
          holds("Auto", "targa, marca", "'AB123CD', 'Fiat'"),
          probe(
            "La targa deve essere la chiave primaria.",
            "INSERT INTO Auto (targa, marca) VALUES ('AB123CD', 'Ford');"
          ),
        ]
      ),
      create(
        "Crea la tabella. L’id è la chiave primaria e lo numera il DBMS. Il nome ha al massimo 30 caratteri.",
        "Fornitore(id, nome)",
        "CREATE TABLE Fornitore (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30)\n);",
        [
          probe(
            "L’id deve numerarsi da solo: serve AUTO_INCREMENT.",
            "INSERT INTO Fornitore (nome) VALUES ('Alfa'), ('Beta'); SELECT id, nome FROM Fornitore;"
          ),
          probe(
            "L’id deve essere la chiave primaria.",
            "INSERT INTO Fornitore (id, nome) VALUES (1, 'Gamma');"
          ),
        ]
      ),
      {
        prompt: [
          code(
            "sql",
            "CREATE TABLE Corso (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  titolo VARCHAR(30)\n);"
          ),
          text("Inserisco tre corsi, senza scrivere l’id."),
        ],
        steps: [
          askNumber("Quale id ha il terzo corso?", 3),
          askWord(
            "Posso inserire un altro corso con id 2? Scrivi sì o no.",
            "no"
          ),
        ],
      },
      create(
        "Crea la tabella. Il numero è un intero ed è la chiave primaria. Lo scegli tu, quindi non si numera da solo. I posti sono un intero.",
        "Sala(numero, posti)",
        "CREATE TABLE Sala (\n  numero INT PRIMARY KEY,\n  posti INT\n);",
        [
          holds("Sala", "numero, posti", "7, 90"),
          probe(
            "Il numero deve essere la chiave primaria.",
            "INSERT INTO Sala (numero, posti) VALUES (7, 50);"
          ),
          probe(
            "Il numero lo scegli tu: non serve AUTO_INCREMENT.",
            "INSERT INTO Sala (posti) VALUES (10);"
          ),
        ]
      ),
      create(
        "Crea la tabella dei posti di un teatro. La fila è una lettera, il numero è un intero. La chiave primaria è la coppia fila e numero. Il prezzo arriva a 999,99.",
        "Posto(fila, numero, prezzo)",
        "CREATE TABLE Posto (\n  fila CHAR(1),\n  numero INT,\n  prezzo DECIMAL(5,2),\n  PRIMARY KEY (fila, numero)\n);",
        [
          holds("Posto", "fila, numero, prezzo", "'A', 1, 30"),
          probe(
            "Nella stessa fila ci sono più numeri: la chiave è la coppia.",
            "INSERT INTO Posto (fila, numero, prezzo) VALUES ('A', 2, 30); INSERT INTO Posto (fila, numero, prezzo) VALUES ('B', 1, 25);"
          ),
          probe(
            "La coppia fila e numero non si deve ripetere.",
            "INSERT INTO Posto (fila, numero, prezzo) VALUES ('A', 1, 18);"
          ),
        ]
      ),
      create(
        "Crea due tabelle. Gli id li numera il DBMS. L’isbn ha sempre 13 caratteri. Nome e titolo hanno al massimo 60 caratteri.",
        "Editore(id, nome)\nLibro(isbn, titolo)",
        "CREATE TABLE Editore (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(60)\n);\nCREATE TABLE Libro (\n  isbn CHAR(13) PRIMARY KEY,\n  titolo VARCHAR(60)\n);",
        [
          probe(
            "L’id di Editore deve numerarsi da solo.",
            "INSERT INTO Editore (nome) VALUES ('Alfa'), ('Beta'); SELECT id, nome FROM Editore;"
          ),
          holds("Libro", "isbn, titolo", "'9780000000001', 'La gita'"),
          probe(
            "L’isbn deve essere la chiave primaria di Libro.",
            "INSERT INTO Libro (isbn, titolo) VALUES ('9780000000001', 'Il faro');"
          ),
        ]
      ),
    ],
    id: PRIMARIA,
    lesson: [
      text("PRIMARY KEY segna la chiave. Il DBMS rifiuta i doppioni e i NULL."),
      code(
        "sql",
        "CREATE TABLE Corso (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  titolo VARCHAR(30)\n);"
      ),
      text(
        "AUTO_INCREMENT fa numerare le righe al DBMS: 1, 2, 3. Va bene solo per una chiave intera e artificiale."
      ),
      text("Se la chiave ha due colonne, scrivila in fondo su una riga sua."),
      code("sql", "PRIMARY KEY (fila, numero)"),
      text(
        "Non scrivere PRIMARY KEY due volte nella stessa tabella: è un errore."
      ),
    ],
    needs: [TIPI, "inf.rel.chiavi"],
    title: "PRIMARY KEY e AUTO_INCREMENT",
    unit: UNIT,
  }),

  skill({
    contains: [[PRIMARIA, 1]],
    example: {
      prompt: [
        text(
          "In Utente l’email è obbligatoria e non si ripete. I punti partono da 0."
        ),
      ],
      steps: [
        [
          text("Obbligatoria e mai ripetuta: due vincoli, uno dopo l’altro."),
          code("sql", "email VARCHAR(60) NOT NULL UNIQUE"),
        ],
        [
          text("Il valore iniziale si scrive con DEFAULT."),
          code("sql", "punti INT DEFAULT 0"),
        ],
        [
          code(
            "sql",
            "CREATE TABLE Utente (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  email VARCHAR(60) NOT NULL UNIQUE,\n  punti INT DEFAULT 0\n);"
          ),
        ],
      ],
    },
    exercises: [
      create(
        "Crea la tabella. L’id lo numera il DBMS. Il nome ha al massimo 30 caratteri ed è obbligatorio.",
        "Cliente(id, nome)",
        "CREATE TABLE Cliente (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30) NOT NULL\n);",
        [
          holds("Cliente", "nome", "'Ada'"),
          probe(
            "Il nome deve essere obbligatorio.",
            "INSERT INTO Cliente (nome) VALUES (NULL);"
          ),
        ]
      ),
      {
        prompt: [text("Scegli il vincolo. Scrivi le parole SQL.")],
        steps: [
          askWord("Due utenti non possono avere la stessa email.", "UNIQUE"),
          askWord("Il cognome non può mancare.", "NOT NULL"),
          askWord("Se non dici niente, la nazione è Italia.", "DEFAULT", [
            "DEFAULT 'Italia'",
          ]),
        ],
      },
      create(
        "Crea la tabella. L’id lo numera il DBMS. Il nome ha al massimo 20 caratteri, è obbligatorio e non si ripete.",
        "Categoria(id, nome)",
        "CREATE TABLE Categoria (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(20) NOT NULL UNIQUE\n);",
        [
          holds("Categoria", "nome", "'Audio'"),
          probe(
            "Il nome non si deve ripetere.",
            "INSERT INTO Categoria (nome) VALUES ('Audio');"
          ),
          probe(
            "Il nome deve essere obbligatorio.",
            "INSERT INTO Categoria (nome) VALUES (NULL);"
          ),
        ]
      ),
      create(
        "Crea la tabella. L’id lo numera il DBMS. Il titolo ha al massimo 60 caratteri ed è obbligatorio. Le copie sono un intero e partono da 1.",
        "Libro(id, titolo, copie)",
        "CREATE TABLE Libro (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  titolo VARCHAR(60) NOT NULL,\n  copie INT DEFAULT 1\n);",
        [
          probe(
            "Senza indicazioni le copie devono valere 1.",
            "INSERT INTO Libro (titolo) VALUES ('La tregua'); SELECT titolo, copie FROM Libro;"
          ),
          probe(
            "Il titolo deve essere obbligatorio.",
            "INSERT INTO Libro (copie) VALUES (3);"
          ),
        ]
      ),
      create(
        "Crea la tabella. L’id lo numera il DBMS. L’email ha al massimo 60 caratteri, è obbligatoria e non si ripete. La password ha al massimo 255 caratteri ed è obbligatoria. Il telefono ha al massimo 15 caratteri ed è facoltativo.",
        "Utente(id, email, password, telefono)",
        "CREATE TABLE Utente (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  email VARCHAR(60) NOT NULL UNIQUE,\n  password VARCHAR(255) NOT NULL,\n  telefono VARCHAR(15)\n);",
        [
          probe(
            "Il telefono deve essere facoltativo.",
            "INSERT INTO Utente (email, password) VALUES ('ada@example.com', 'x'); SELECT id, email, password, telefono FROM Utente;"
          ),
          probe(
            "L’email non si deve ripetere.",
            "INSERT INTO Utente (email, password) VALUES ('ada@example.com', 'y');"
          ),
          probe(
            "La password deve essere obbligatoria.",
            "INSERT INTO Utente (email) VALUES ('leo@example.com');"
          ),
        ]
      ),
      create(
        "Crea la tabella. L’id lo numera il DBMS. L’oggetto ha al massimo 80 caratteri ed è obbligatorio. Il giorno è una data obbligatoria. Lo stato ha al massimo 10 caratteri e parte da «aperta». È obbligatorio.",
        "Richiesta(id, oggetto, giorno, stato)",
        "CREATE TABLE Richiesta (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  oggetto VARCHAR(80) NOT NULL,\n  giorno DATE NOT NULL,\n  stato VARCHAR(10) NOT NULL DEFAULT 'aperta'\n);",
        [
          probe(
            "Senza indicazioni lo stato deve essere 'aperta'.",
            "INSERT INTO Richiesta (oggetto, giorno) VALUES ('Stampante rotta', '2027-03-01'); SELECT oggetto, giorno, stato FROM Richiesta;"
          ),
          probe(
            "Il giorno deve essere obbligatorio.",
            "INSERT INTO Richiesta (oggetto) VALUES ('Rete lenta');"
          ),
          probe(
            "Lo stato non può essere NULL.",
            "INSERT INTO Richiesta (oggetto, giorno, stato) VALUES ('Rete lenta', '2027-03-02', NULL);"
          ),
        ]
      ),
    ],
    id: VINCOLI,
    lesson: [
      text("Dopo il tipo puoi scrivere dei vincoli."),
      table(
        ["vincolo", "che cosa dice"],
        [
          ["NOT NULL", "il valore è obbligatorio"],
          ["UNIQUE", "il valore non si ripete"],
          ["DEFAULT 0", "il valore, se non ne scrivi uno"],
        ]
      ),
      code("sql", "email VARCHAR(60) NOT NULL UNIQUE"),
      text(
        "UNIQUE non è PRIMARY KEY. Una tabella ha una sola chiave primaria, ma può avere più colonne UNIQUE."
      ),
      text("Una colonna UNIQUE accetta i NULL, se non aggiungi NOT NULL."),
    ],
    needs: [PRIMARIA],
    title: "NOT NULL, UNIQUE, DEFAULT",
    unit: UNIT,
  }),

  skill({
    contains: [[VINCOLI, 1]],
    example: {
      prompt: [
        text(
          "Un voto va da 1 a 10. Il tipo è «scritto» oppure «orale». Scrivi i due vincoli."
        ),
      ],
      steps: [
        [
          text("Il voto deve stare in un intervallo: uso CHECK."),
          code("sql", "voto INT CHECK (voto BETWEEN 1 AND 10)"),
        ],
        [
          text("Il tipo è uno di pochi testi: uso ENUM."),
          code("sql", "tipo ENUM('scritto', 'orale')"),
        ],
      ],
    },
    exercises: [
      create(
        "Crea la tabella. Il nome ha al massimo 30 caratteri. Il prezzo arriva a 9999,99 e non può essere negativo.",
        "Prodotto(nome, prezzo)",
        "CREATE TABLE Prodotto (\n  nome VARCHAR(30),\n  prezzo DECIMAL(6,2) CHECK (prezzo >= 0)\n);",
        [
          holds("Prodotto", "nome, prezzo", "'Mouse', 0"),
          probe(
            "Il prezzo non può essere negativo.",
            "INSERT INTO Prodotto (nome, prezzo) VALUES ('Cassa', -5);"
          ),
        ]
      ),
      create(
        "Crea la tabella. L’autore ha al massimo 30 caratteri. Le stelle vanno da 1 a 5.",
        "Recensione(autore, stelle)",
        "CREATE TABLE Recensione (\n  autore VARCHAR(30),\n  stelle INT CHECK (stelle BETWEEN 1 AND 5)\n);",
        [
          holds("Recensione", "autore, stelle", "'Ada', 5"),
          probe(
            "Le stelle non possono essere 6.",
            "INSERT INTO Recensione (autore, stelle) VALUES ('Leo', 6);"
          ),
          probe(
            "Le stelle non possono essere 0.",
            "INSERT INTO Recensione (autore, stelle) VALUES ('Leo', 0);"
          ),
          probe(
            "Anche 1 è un valore giusto.",
            "INSERT INTO Recensione (autore, stelle) VALUES ('Nina', 1);"
          ),
        ]
      ),
      create(
        "Crea la tabella. Il nome ha al massimo 30 caratteri. La taglia può essere solo S, M oppure L.",
        "Maglia(nome, taglia)",
        "CREATE TABLE Maglia (\n  nome VARCHAR(30),\n  taglia ENUM('S', 'M', 'L')\n);",
        [
          holds("Maglia", "nome, taglia", "'Blu', 'M'"),
          probe(
            "La taglia XL non è ammessa.",
            "INSERT INTO Maglia (nome, taglia) VALUES ('Rossa', 'XL');"
          ),
          probe(
            "Le taglie S e L sono ammesse.",
            "INSERT INTO Maglia (nome, taglia) VALUES ('Nera', 'S'), ('Verde', 'L');"
          ),
        ]
      ),
      {
        prompt: [code("sql", "posti INT CHECK (posti > 0 AND posti <= 30)")],
        steps: [
          askWord("Il valore 30 è accettato? Scrivi sì o no.", "sì"),
          askWord("Il valore 0 è accettato? Scrivi sì o no.", "no"),
        ],
      },
      create(
        "Crea la tabella. L’id lo numera il DBMS. Le due date sono obbligatorie. La fine non può venire prima dell’inizio.",
        "Prenotazione(id, inizio, fine)",
        "CREATE TABLE Prenotazione (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  inizio DATE NOT NULL,\n  fine DATE NOT NULL,\n  CHECK (fine >= inizio)\n);",
        [
          holds("Prenotazione", "inizio, fine", "'2027-07-01', '2027-07-08'"),
          probe(
            "La fine può essere lo stesso giorno dell’inizio.",
            "INSERT INTO Prenotazione (inizio, fine) VALUES ('2027-07-01', '2027-07-01');"
          ),
          probe(
            "La fine non può venire prima dell’inizio.",
            "INSERT INTO Prenotazione (inizio, fine) VALUES ('2027-07-08', '2027-07-01');"
          ),
        ]
      ),
      create(
        "Crea la tabella. L’id lo numera il DBMS. Il testo ha al massimo 200 caratteri ed è obbligatorio. La difficolta va da 1 a 3 e parte da 1. Il tipo può essere solo «aperta» o «chiusa», ed è obbligatorio.",
        "Domanda(id, testo, difficolta, tipo)",
        "CREATE TABLE Domanda (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  testo VARCHAR(200) NOT NULL,\n  difficolta INT DEFAULT 1 CHECK (difficolta BETWEEN 1 AND 3),\n  tipo ENUM('aperta', 'chiusa') NOT NULL\n);",
        [
          probe(
            "Senza indicazioni la difficoltà deve valere 1.",
            "INSERT INTO Domanda (testo, tipo) VALUES ('Che cos’è una chiave?', 'aperta'); SELECT testo, difficolta, tipo FROM Domanda;"
          ),
          probe(
            "La difficoltà non può essere 4.",
            "INSERT INTO Domanda (testo, difficolta, tipo) VALUES ('Prova', 4, 'aperta');"
          ),
          probe(
            "Il tipo può essere solo aperta o chiusa.",
            "INSERT INTO Domanda (testo, tipo) VALUES ('Prova', 'mista');"
          ),
          probe(
            "Il tipo deve essere obbligatorio.",
            "INSERT INTO Domanda (testo) VALUES ('Prova');"
          ),
        ]
      ),
    ],
    id: CHECK,
    lesson: [
      text(
        "CHECK controlla una condizione. Se è falsa, il DBMS rifiuta la riga."
      ),
      code("sql", "voto INT CHECK (voto BETWEEN 1 AND 10)"),
      text("La condizione si scrive come in WHERE."),
      text("ENUM elenca gli unici testi ammessi."),
      code("sql", "stato ENUM('aperto', 'chiuso')"),
      text(
        "Se la condizione usa due colonne, scrivila in fondo alla tabella, su una riga sua."
      ),
      code("sql", "CHECK (fine >= inizio)"),
      text(
        "Attenzione: MySQL controlla CHECK dalla versione 8.0.16. Prima lo ignorava."
      ),
    ],
    needs: [VINCOLI, "inf.sel.in-between"],
    title: "I vincoli di dominio: CHECK ed ENUM",
    unit: UNIT,
  }),

  skill({
    contains: [[VINCOLI, 1]],
    example: {
      prompt: [
        text("La tabella Autore esiste già. Crea Libro."),
        code("sql", "Autore(id, nome)\nLibro(id, titolo, id_autore)"),
      ],
      steps: [
        [
          text("Scrivo la colonna con lo stesso tipo della chiave: INT."),
          code("sql", "id_autore INT NOT NULL"),
        ],
        [
          text("In fondo dico a che cosa punta."),
          code("sql", "FOREIGN KEY (id_autore) REFERENCES Autore(id)"),
        ],
        [
          code(
            "sql",
            "CREATE TABLE Libro (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  titolo VARCHAR(60) NOT NULL,\n  id_autore INT NOT NULL,\n  FOREIGN KEY (id_autore) REFERENCES Autore(id)\n);"
          ),
        ],
      ],
    },
    exercises: [
      change(
        "La tabella Reparto esiste già. Crea Dipendente. L’id lo numera il DBMS. Il nome ha al massimo 30 caratteri. Nome e reparto sono obbligatori.",
        "Reparto(id, nome)\nDipendente(id, nome, id_reparto)",
        reparto,
        "CREATE TABLE Dipendente (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30) NOT NULL,\n  id_reparto INT NOT NULL,\n  FOREIGN KEY (id_reparto) REFERENCES Reparto(id)\n);",
        [
          holds("Dipendente", "nome, id_reparto", "'Irene', 1"),
          probe(
            "Manca la chiave esterna: il reparto 99 non esiste.",
            "INSERT INTO Dipendente (nome, id_reparto) VALUES ('Fabio', 99);"
          ),
          probe(
            "Il reparto deve essere obbligatorio.",
            "INSERT INTO Dipendente (nome) VALUES ('Omar');"
          ),
        ]
      ),
      change(
        "La tabella Autore esiste già. Crea Quadro. L’id lo numera il DBMS. Il titolo ha al massimo 60 caratteri ed è obbligatorio. Di alcuni quadri l’autore non si conosce.",
        "Autore(id, nome)\nQuadro(id, titolo, id_autore)",
        autore,
        "CREATE TABLE Quadro (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  titolo VARCHAR(60) NOT NULL,\n  id_autore INT,\n  FOREIGN KEY (id_autore) REFERENCES Autore(id)\n);",
        [
          holds("Quadro", "titolo, id_autore", "'Il porto', 2"),
          probe(
            "L’autore può mancare: la colonna deve accettare NULL.",
            "INSERT INTO Quadro (titolo) VALUES ('Senza nome');"
          ),
          probe(
            "Manca la chiave esterna: l’autore 99 non esiste.",
            "INSERT INTO Quadro (titolo, id_autore) VALUES ('Alba', 99);"
          ),
        ]
      ),
      {
        prompt: [
          code(
            "sql",
            "CREATE TABLE Libro (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  id_autore INT,\n  FOREIGN KEY (id_autore) REFERENCES Autore(id)\n);"
          ),
          text("Nel database non c’è ancora nessuna tabella."),
        ],
        steps: [
          askWord("Il codice funziona? Scrivi sì o no.", "no"),
          askWord("Quale tabella devi creare prima?", "Autore"),
        ],
      },
      create(
        "Crea le due tabelle, nell’ordine giusto. Gli id li numera il DBMS. I nomi hanno al massimo 30 caratteri. Tutto è obbligatorio.",
        "Citta(id, nome, id_regione)\nRegione(id, nome)",
        "CREATE TABLE Regione (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30) NOT NULL\n);\nCREATE TABLE Citta (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30) NOT NULL,\n  id_regione INT NOT NULL,\n  FOREIGN KEY (id_regione) REFERENCES Regione(id)\n);",
        [
          holds("Regione", "nome", "'Toscana'"),
          holds("Citta", "nome, id_regione", "'Siena', 1"),
          probe(
            "Manca la chiave esterna: la regione 99 non esiste.",
            "INSERT INTO Citta (nome, id_regione) VALUES ('Rimini', 99);"
          ),
        ]
      ),
      change(
        "La tabella Squadra esiste già. Crea Partita. L’id lo numera il DBMS. Il giorno è una data. Le due squadre sono chiavi esterne. Tutto è obbligatorio.",
        "Squadra(id, nome)\nPartita(id, giorno, id_casa, id_ospite)",
        squadra,
        "CREATE TABLE Partita (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  giorno DATE NOT NULL,\n  id_casa INT NOT NULL,\n  id_ospite INT NOT NULL,\n  FOREIGN KEY (id_casa) REFERENCES Squadra(id),\n  FOREIGN KEY (id_ospite) REFERENCES Squadra(id)\n);",
        [
          holds("Partita", "giorno, id_casa, id_ospite", "'2027-03-07', 1, 2"),
          probe(
            "id_casa deve essere una chiave esterna.",
            "INSERT INTO Partita (giorno, id_casa, id_ospite) VALUES ('2027-03-14', 99, 2);"
          ),
          probe(
            "id_ospite deve essere una chiave esterna.",
            "INSERT INTO Partita (giorno, id_casa, id_ospite) VALUES ('2027-03-14', 1, 99);"
          ),
        ]
      ),
      create(
        "Crea la tabella. L’id lo numera il DBMS. Il nome ha al massimo 30 caratteri ed è obbligatorio. La colonna id_capo punta alla stessa tabella. Può mancare.",
        "Impiegato(id, nome, id_capo)",
        "CREATE TABLE Impiegato (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30) NOT NULL,\n  id_capo INT,\n  FOREIGN KEY (id_capo) REFERENCES Impiegato(id)\n);",
        [
          probe(
            "Il capo può mancare.",
            "INSERT INTO Impiegato (nome) VALUES ('Vera'); SELECT id, nome, id_capo FROM Impiegato;"
          ),
          holds("Impiegato", "nome, id_capo", "'Enzo', 1"),
          probe(
            "Manca la chiave esterna: il capo 99 non esiste.",
            "INSERT INTO Impiegato (nome, id_capo) VALUES ('Pia', 99);"
          ),
        ]
      ),
    ],
    id: ESTERNA,
    lesson: [
      text("FOREIGN KEY collega una colonna alla chiave di un’altra tabella."),
      code(
        "sql",
        "CREATE TABLE Studente (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(20) NOT NULL,\n  id_classe INT NOT NULL,\n  FOREIGN KEY (id_classe) REFERENCES Classe(id)\n);"
      ),
      text(
        "Servono due righe: la colonna con il suo tipo, e il vincolo in fondo."
      ),
      text(
        "Il tipo deve essere uguale a quello della chiave a cui punta. Scrivi INT, senza AUTO_INCREMENT."
      ),
      text(
        "Crea prima la tabella a cui punti. Qui prima Classe, poi Studente."
      ),
      text("Se il legame è facoltativo, togli NOT NULL."),
    ],
    needs: [VINCOLI, "inf.rel.esterna"],
    title: "FOREIGN KEY",
    unit: UNIT,
  }),

  skill({
    contains: [[ESTERNA, 1]],
    example: {
      prompt: [
        text(
          "Se cancello un autore, i suoi libri devono restare, senza autore. Scrivi la chiave esterna di Libro."
        ),
      ],
      steps: [
        [
          text(
            "I libri restano: non va bene CASCADE. La chiave esterna diventa vuota: SET NULL."
          ),
        ],
        [
          text("La colonna deve accettare NULL."),
          code(
            "sql",
            "id_autore INT,\nFOREIGN KEY (id_autore) REFERENCES Autore(id)\n  ON DELETE SET NULL"
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Scegli la regola. Scrivi le parole SQL.")],
        steps: [
          askWord(
            "Cancello un ordine e devono sparire anche le sue righe.",
            "CASCADE",
            ["ON DELETE CASCADE"]
          ),
          askWord(
            "Cancello un istruttore e i suoi corsi restano, senza istruttore.",
            "SET NULL",
            ["ON DELETE SET NULL"]
          ),
        ],
      },
      change(
        "La tabella Autore esiste già. Crea Libro. L’id lo numera il DBMS. Il titolo ha al massimo 60 caratteri. Titolo e autore sono obbligatori. Se cancelli un autore, spariscono anche i suoi libri.",
        "Autore(id, nome)\nLibro(id, titolo, id_autore)",
        autore,
        "CREATE TABLE Libro (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  titolo VARCHAR(60) NOT NULL,\n  id_autore INT NOT NULL,\n  FOREIGN KEY (id_autore) REFERENCES Autore(id)\n    ON DELETE CASCADE\n);",
        [
          holds("Libro", "titolo, id_autore", "'Il barone rampante', 2"),
          probe(
            "Cancellando l’autore devono sparire i suoi libri.",
            "DELETE FROM Autore WHERE id = 2; SELECT titolo FROM Libro;"
          ),
          probe(
            "Manca la chiave esterna: l’autore 99 non esiste.",
            "INSERT INTO Libro (titolo, id_autore) VALUES ('Alba', 99);"
          ),
        ]
      ),
      change(
        "La tabella Reparto esiste già. Crea Dipendente. L’id lo numera il DBMS. Il nome ha al massimo 30 caratteri ed è obbligatorio. Se cancelli un reparto, i dipendenti restano senza reparto.",
        "Reparto(id, nome)\nDipendente(id, nome, id_reparto)",
        reparto,
        "CREATE TABLE Dipendente (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30) NOT NULL,\n  id_reparto INT,\n  FOREIGN KEY (id_reparto) REFERENCES Reparto(id)\n    ON DELETE SET NULL\n);",
        [
          holds("Dipendente", "nome, id_reparto", "'Irene', 1"),
          probe(
            "Cancellando il reparto il dipendente deve restare, con NULL.",
            "DELETE FROM Reparto WHERE id = 1; SELECT nome, id_reparto FROM Dipendente;"
          ),
        ]
      ),
      {
        prompt: [
          code(
            "sql",
            "id_autore INT NOT NULL,\nFOREIGN KEY (id_autore) REFERENCES Autore(id)\n  ON DELETE SET NULL"
          ),
        ],
        steps: [
          askWord(
            "Due parti si contraddicono. Quale vincolo della colonna va tolto?",
            "NOT NULL"
          ),
        ],
      },
      change(
        "La tabella Reparto esiste già. Crea Stanza. Il numero è un intero ed è la chiave. Il reparto è obbligatorio. Se cambia l’id di un reparto, cambia anche nelle stanze. Se un reparto ha stanze, non si può cancellare.",
        "Reparto(id, nome)\nStanza(numero, id_reparto)",
        reparto,
        "CREATE TABLE Stanza (\n  numero INT PRIMARY KEY,\n  id_reparto INT NOT NULL,\n  FOREIGN KEY (id_reparto) REFERENCES Reparto(id)\n    ON DELETE RESTRICT\n    ON UPDATE CASCADE\n);",
        [
          holds("Stanza", "numero, id_reparto", "10, 1"),
          probe(
            "Cambiando l’id del reparto deve cambiare anche la stanza.",
            "UPDATE Reparto SET id = 50 WHERE id = 1; SELECT numero, id_reparto FROM Stanza;"
          ),
          probe(
            "Un reparto con stanze non si deve poter cancellare.",
            "DELETE FROM Reparto WHERE id = 50;"
          ),
        ]
      ),
      change(
        "La tabella Squadra esiste già. Crea Giocatore. L’id lo numera il DBMS. Il cognome ha al massimo 30 caratteri ed è obbligatorio. La squadra può mancare. Se cancelli una squadra i giocatori restano senza squadra. Se cambia il suo id, cambia anche nei giocatori.",
        "Squadra(id, nome)\nGiocatore(id, cognome, id_squadra)",
        squadra,
        "CREATE TABLE Giocatore (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  cognome VARCHAR(30) NOT NULL,\n  id_squadra INT,\n  FOREIGN KEY (id_squadra) REFERENCES Squadra(id)\n    ON DELETE SET NULL\n    ON UPDATE CASCADE\n);",
        [
          holds("Giocatore", "cognome, id_squadra", "'Serra', 1"),
          probe(
            "Cambiando l’id della squadra deve cambiare anche il giocatore.",
            "UPDATE Squadra SET id = 70 WHERE id = 1; SELECT cognome, id_squadra FROM Giocatore;"
          ),
          probe(
            "Cancellando la squadra il giocatore deve restare, con NULL.",
            "DELETE FROM Squadra WHERE id = 70; SELECT cognome, id_squadra FROM Giocatore;"
          ),
        ]
      ),
    ],
    id: CASCADE,
    lesson: [
      text(
        "Dopo REFERENCES puoi dire che cosa succede quando la riga collegata cambia o sparisce."
      ),
      code(
        "sql",
        "FOREIGN KEY (id_classe) REFERENCES Classe(id)\n  ON DELETE CASCADE\n  ON UPDATE CASCADE"
      ),
      table(
        ["regola", "se cancelli la classe"],
        [
          ["RESTRICT", "è vietato, se ha studenti"],
          ["CASCADE", "spariscono anche gli studenti"],
          ["SET NULL", "gli studenti restano, con NULL"],
        ]
      ),
      text(
        "ON DELETE vale per la cancellazione. ON UPDATE vale se cambia l’id."
      ),
      text("CASCADE va usato con cura: cancella senza chiedere."),
    ],
    needs: [ESTERNA, "inf.rel.regole"],
    title: "ON DELETE e ON UPDATE: CASCADE, SET NULL",
    unit: UNIT,
  }),

  skill({
    contains: [[ESTERNA, 1]],
    example: {
      prompt: [
        text("Socio e Corso esistono già. Crea la tabella dell’associazione."),
        code("sql", "Iscrizione(id_socio, id_corso, data)"),
      ],
      steps: [
        [
          text("Scrivo le due colonne e l’attributo."),
          code("sql", "id_socio INT,\nid_corso INT,\ndata DATE NOT NULL"),
        ],
        [
          text("La chiave primaria è la coppia."),
          code("sql", "PRIMARY KEY (id_socio, id_corso)"),
        ],
        [
          text("Ogni colonna è anche chiave esterna."),
          code(
            "sql",
            "CREATE TABLE Iscrizione (\n  id_socio INT,\n  id_corso INT,\n  data DATE NOT NULL,\n  PRIMARY KEY (id_socio, id_corso),\n  FOREIGN KEY (id_socio) REFERENCES Socio(id),\n  FOREIGN KEY (id_corso) REFERENCES Corso(id)\n);"
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [code("sql", "Recita(id_attore, id_film, ruolo)")],
        steps: [
          askNumber("Quante colonne ha la chiave primaria?", 2),
          askNumber("Quante righe FOREIGN KEY servono?", 2),
        ],
      },
      change(
        "Attore e Film esistono già. Crea Recita. Un attore può fare ogni film una volta sola.",
        "Attore(id, nome)\nFilm(id, titolo)\nRecita(id_attore, id_film)",
        attoreFilm,
        "CREATE TABLE Recita (\n  id_attore INT,\n  id_film INT,\n  PRIMARY KEY (id_attore, id_film),\n  FOREIGN KEY (id_attore) REFERENCES Attore(id),\n  FOREIGN KEY (id_film) REFERENCES Film(id)\n);",
        [
          holds("Recita", "id_attore, id_film", "1, 1"),
          probe(
            "Un attore fa più film e un film ha più attori: la chiave è la coppia.",
            "INSERT INTO Recita VALUES (1, 2); INSERT INTO Recita VALUES (2, 1);"
          ),
          probe(
            "La stessa coppia non si deve ripetere.",
            "INSERT INTO Recita VALUES (1, 1);"
          ),
          probe(
            "id_attore deve essere una chiave esterna.",
            "INSERT INTO Recita VALUES (99, 1);"
          ),
          probe(
            "id_film deve essere una chiave esterna.",
            "INSERT INTO Recita VALUES (1, 99);"
          ),
        ]
      ),
      change(
        "Attore e Film esistono già. Crea Recita con il ruolo, che ha al massimo 30 caratteri ed è obbligatorio.",
        "Attore(id, nome)\nFilm(id, titolo)\nRecita(id_attore, id_film, ruolo)",
        attoreFilm,
        "CREATE TABLE Recita (\n  id_attore INT,\n  id_film INT,\n  ruolo VARCHAR(30) NOT NULL,\n  PRIMARY KEY (id_attore, id_film),\n  FOREIGN KEY (id_attore) REFERENCES Attore(id),\n  FOREIGN KEY (id_film) REFERENCES Film(id)\n);",
        [
          holds("Recita", "id_attore, id_film, ruolo", "1, 1, 'il guardiano'"),
          probe(
            "La stessa coppia non si deve ripetere.",
            "INSERT INTO Recita VALUES (1, 1, 'il medico');"
          ),
          probe(
            "Il ruolo deve essere obbligatorio.",
            "INSERT INTO Recita (id_attore, id_film) VALUES (2, 1);"
          ),
          probe(
            "Le due colonne devono essere chiavi esterne.",
            "INSERT INTO Recita VALUES (1, 99, 'il medico');"
          ),
        ]
      ),
      change(
        "Crea Assenza tra Studente e Materia, che esistono già. Serve il numero di ore di assenza, che parte da 0.",
        "Assenza(id_studente, id_materia, ore)",
        scuola,
        "CREATE TABLE Assenza (\n  id_studente INT,\n  id_materia INT,\n  ore INT DEFAULT 0,\n  PRIMARY KEY (id_studente, id_materia),\n  FOREIGN KEY (id_studente) REFERENCES Studente(id),\n  FOREIGN KEY (id_materia) REFERENCES Materia(id)\n);",
        [
          probe(
            "Senza indicazioni le ore devono valere 0.",
            "INSERT INTO Assenza (id_studente, id_materia) VALUES (1, 1); SELECT id_studente, id_materia, ore FROM Assenza;"
          ),
          probe(
            "La stessa coppia non si deve ripetere.",
            "INSERT INTO Assenza VALUES (1, 1, 5);"
          ),
          probe(
            "id_studente deve essere una chiave esterna.",
            "INSERT INTO Assenza VALUES (99, 1, 2);"
          ),
          probe(
            "id_materia deve essere una chiave esterna.",
            "INSERT INTO Assenza VALUES (1, 99, 2);"
          ),
        ]
      ),
      create(
        "Crea tutte e due le tabelle. L’id lo numera il DBMS. Il nome ha al massimo 30 caratteri ed è obbligatorio. Le due colonne di Segue puntano a Utente.",
        "Utente(id, nome)\nSegue(id_seguace, id_seguito)",
        "CREATE TABLE Utente (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30) NOT NULL\n);\nCREATE TABLE Segue (\n  id_seguace INT,\n  id_seguito INT,\n  PRIMARY KEY (id_seguace, id_seguito),\n  FOREIGN KEY (id_seguace) REFERENCES Utente(id),\n  FOREIGN KEY (id_seguito) REFERENCES Utente(id)\n);",
        [
          probe(
            "Controlla la tabella Utente.",
            "INSERT INTO Utente (nome) VALUES ('Ada'), ('Leo'); SELECT id, nome FROM Utente;"
          ),
          holds("Segue", "id_seguace, id_seguito", "1, 2"),
          probe(
            "Ada segue Leo e Leo segue Ada: devono entrare entrambe le righe.",
            "INSERT INTO Segue VALUES (2, 1);"
          ),
          probe(
            "La stessa coppia non si deve ripetere.",
            "INSERT INTO Segue VALUES (1, 2);"
          ),
          probe(
            "Le due colonne devono puntare a Utente.",
            "INSERT INTO Segue VALUES (1, 99);"
          ),
        ]
      ),
      change(
        "Attore e Film esistono già. Crea Recita con il compenso, un intero maggiore di 0. Se cancelli un film, spariscono le sue righe di Recita. Un attore con dei film non si può cancellare.",
        "Attore(id, nome)\nFilm(id, titolo)\nRecita(id_attore, id_film, compenso)",
        attoreFilm,
        "CREATE TABLE Recita (\n  id_attore INT,\n  id_film INT,\n  compenso INT CHECK (compenso > 0),\n  PRIMARY KEY (id_attore, id_film),\n  FOREIGN KEY (id_attore) REFERENCES Attore(id),\n  FOREIGN KEY (id_film) REFERENCES Film(id)\n    ON DELETE CASCADE\n);",
        [
          holds("Recita", "id_attore, id_film, compenso", "1, 1, 5000"),
          probe(
            "Il compenso deve essere maggiore di 0.",
            "INSERT INTO Recita VALUES (2, 1, 0);"
          ),
          probe(
            "La stessa coppia non si deve ripetere.",
            "INSERT INTO Recita VALUES (1, 1, 900);"
          ),
          probe(
            "Un attore con dei film non si deve poter cancellare.",
            "DELETE FROM Attore WHERE id = 1;"
          ),
          probe(
            "Cancellando il film devono sparire le sue righe di Recita.",
            "DELETE FROM Film WHERE id = 1; SELECT id_attore, id_film FROM Recita;"
          ),
        ]
      ),
    ],
    id: NN,
    lesson: [
      text(
        "La tabella di un’associazione N:N ha due chiavi esterne. Insieme sono la chiave primaria."
      ),
      code(
        "sql",
        "CREATE TABLE Iscrizione (\n  id_socio INT,\n  id_corso INT,\n  data DATE NOT NULL,\n  PRIMARY KEY (id_socio, id_corso),\n  FOREIGN KEY (id_socio) REFERENCES Socio(id),\n  FOREIGN KEY (id_corso) REFERENCES Corso(id)\n);"
      ),
      text("La chiave composta si scrive in fondo, tra parentesi."),
      text("Le righe FOREIGN KEY sono due, una per colonna."),
      text(
        "Errore tipico: scrivere PRIMARY KEY accanto a ognuna delle due colonne. Una tabella ha una chiave primaria sola."
      ),
    ],
    needs: [ESTERNA, "inf.rel.deriva-nn"],
    title: "La tabella di un’associazione N:N",
    unit: UNIT,
  }),

  skill({
    contains: [[CREATE, 0.5]],
    example: {
      prompt: [
        text(
          "In Socio aggiungi la colonna email. Poi togli la colonna telefono."
        ),
      ],
      steps: [
        [
          text("Aggiungo: ADD COLUMN, nome e tipo."),
          code("sql", "ALTER TABLE Socio\nADD COLUMN email VARCHAR(60);"),
        ],
        [
          text("Tolgo: DROP COLUMN e il nome."),
          code("sql", "ALTER TABLE Socio\nDROP COLUMN telefono;"),
        ],
      ],
    },
    exercises: [
      change(
        "Alla tabella Socio aggiungi la colonna email, di al massimo 60 caratteri.",
        undefined,
        soci,
        "ALTER TABLE Socio ADD COLUMN email VARCHAR(60);",
        [
          probe(
            "Manca la colonna email in Socio.",
            "UPDATE Socio SET email = 'anna@example.com' WHERE id = 1; SELECT * FROM Socio;"
          ),
        ]
      ),
      change(
        "Dalla tabella Prodotto togli la colonna categoria.",
        undefined,
        prodotti,
        "ALTER TABLE Prodotto DROP COLUMN categoria;",
        [
          probe(
            "La tabella Prodotto deve restare uguale, senza categoria.",
            "SELECT * FROM Prodotto;"
          ),
        ]
      ),
      change(
        "Cancella tutta la tabella Iscrizione.",
        undefined,
        palestra,
        "DROP TABLE Iscrizione;",
        [
          probe(
            "La tabella Iscrizione c’è ancora.",
            "SELECT * FROM Iscrizione;"
          ),
          probe("Le altre tabelle devono restare.", "SELECT * FROM Corso;"),
        ]
      ),
      change(
        "Alla tabella Prodotto aggiungi la colonna sconto, un intero che parte da 0.",
        undefined,
        prodotti,
        "ALTER TABLE Prodotto ADD COLUMN sconto INT DEFAULT 0;",
        [
          probe(
            "I prodotti che ci sono già devono avere sconto 0.",
            "SELECT codice, sconto FROM Prodotto;"
          ),
          probe(
            "La colonna sconto deve essere di tipo INT.",
            "UPDATE Prodotto SET sconto = 'molto';"
          ),
        ]
      ),
      {
        prompt: [
          text("Scrivi la parola che manca."),
          code("sql", "ALTER TABLE Socio ______ citta VARCHAR(50);"),
        ],
        steps: [
          askWord(
            "Voglio allungare la colonna citta a 50 caratteri.",
            "MODIFY",
            ["MODIFY COLUMN"]
          ),
          askWord(
            "Che cosa cancella DROP TABLE, oltre alle righe?",
            "la tabella",
            [
              "tabella",
              "tutta la tabella",
              "la struttura",
              "struttura",
              "anche la struttura",
              "la struttura della tabella",
            ]
          ),
        ],
      },
      change(
        "Cancella le tabelle Classe, Studente e Voto. Parti da quella a cui non punta nessuno.",
        undefined,
        scuola,
        "DROP TABLE Voto;\nDROP TABLE Studente;\nDROP TABLE Classe;",
        [
          probe("La tabella Voto c’è ancora.", "SELECT * FROM Voto;"),
          probe("La tabella Studente c’è ancora.", "SELECT * FROM Studente;"),
          probe("La tabella Classe c’è ancora.", "SELECT * FROM Classe;"),
          probe("La tabella Materia deve restare.", "SELECT * FROM Materia;"),
        ]
      ),
    ],
    id: ALTER,
    lesson: [
      text("ALTER TABLE cambia una tabella che esiste già. I dati restano."),
      code(
        "sql",
        "ALTER TABLE Socio ADD COLUMN email VARCHAR(60);\nALTER TABLE Socio DROP COLUMN telefono;"
      ),
      text("MODIFY cambia il tipo di una colonna."),
      code("sql", "ALTER TABLE Socio MODIFY citta VARCHAR(50);"),
      text("ADD aggiunge anche un vincolo."),
      code(
        "sql",
        "ALTER TABLE Libro ADD FOREIGN KEY (id_autore)\n  REFERENCES Autore(id);"
      ),
      text(
        "DROP TABLE cancella la tabella intera, righe comprese. Non si annulla."
      ),
      text("Cancella prima le tabelle con le chiavi esterne."),
    ],
    needs: [PRIMARIA, "inf.rel.esterna"],
    title: "ALTER TABLE e DROP TABLE",
    unit: UNIT,
  }),

  theory({
    after: [ALTER],
    id: INDICI,
    items: [
      recall(
        `${INDICI}.scopo`,
        "Quale operazione diventa più veloce con un indice?",
        "la ricerca",
        ["ricerca", "SELECT", "le ricerche", "cercare", "lettura"]
      ),
      recall(
        `${INDICI}.automatico`,
        "Su quale chiave MySQL crea sempre un indice da solo?",
        "chiave primaria",
        ["primaria", "la chiave primaria", "PRIMARY KEY"]
      ),
      explain(
        `${INDICI}.pro-contro`,
        "Che cos’è un indice in un database? Quali vantaggi e svantaggi ha?",
        "Un indice è una struttura ordinata che permette di trovare le righe senza leggere tutta la tabella. Rende più veloci le ricerche, le unioni e gli ordinamenti. Però occupa spazio e rallenta inserimenti e modifiche, perché va aggiornato anche l’indice.",
        [
          [
            "definizione",
            "L’indice permette di trovare le righe senza leggere tutta la tabella",
          ],
          ["vantaggio", "Rende più veloci le ricerche"],
          [
            "svantaggio",
            "Occupa spazio o rallenta inserimenti, modifiche e cancellazioni",
          ],
        ],
        [["esempio", "Dice su quali colonne conviene, o scrive CREATE INDEX"]]
      ),
    ],
    lesson: [
      text(
        "Un indice è come l’indice in fondo a un libro. Trovi la pagina senza sfogliare tutto."
      ),
      text("Senza indice il DBMS legge tutte le righe della tabella."),
      code("sql", "CREATE INDEX idx_cognome ON Socio(cognome);"),
      text("Ora la ricerca per cognome è più veloce."),
      code("sql", "SELECT * FROM Socio WHERE cognome = 'Rossi';"),
      text(
        "C’è un costo. L’indice occupa spazio. E a ogni INSERT, UPDATE o DELETE va aggiornato anche lui."
      ),
      text(
        "Conviene sulle colonne che usi spesso in WHERE o per unire le tabelle. Non conviene su tutte."
      ),
      text(
        "MySQL crea da solo l’indice sulla chiave primaria e sulle chiavi esterne."
      ),
    ],
    title: "Gli indici: CREATE INDEX",
    unit: UNIT,
  }),

  skill({
    contains: [
      [NN, 1],
      [CASCADE, 0.5],
    ],
    example: {
      prompt: [
        text("Scrivi il codice per questo schema logico."),
        code(
          "sql",
          "Istruttore(id, nome)\nCorso(id, titolo, id_istruttore)\nIscrizione(id_socio, id_corso)\nSocio(id, nome)"
        ),
      ],
      steps: [
        [
          text(
            "Scelgo l’ordine. Istruttore e Socio non puntano a nessuno: vanno per primi. Poi Corso. Iscrizione per ultima."
          ),
        ],
        [
          text("Scrivo le tabelle senza chiavi esterne."),
          code(
            "sql",
            "CREATE TABLE Istruttore (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30) NOT NULL\n);\nCREATE TABLE Socio (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(30) NOT NULL\n);"
          ),
        ],
        [
          text("Poi le altre."),
          code(
            "sql",
            "CREATE TABLE Corso (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  titolo VARCHAR(30) NOT NULL,\n  id_istruttore INT,\n  FOREIGN KEY (id_istruttore) REFERENCES Istruttore(id)\n);\nCREATE TABLE Iscrizione (\n  id_socio INT,\n  id_corso INT,\n  PRIMARY KEY (id_socio, id_corso),\n  FOREIGN KEY (id_socio) REFERENCES Socio(id),\n  FOREIGN KEY (id_corso) REFERENCES Corso(id)\n);"
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          code(
            "sql",
            "Ordine(numero, data, id_cliente)\nRiga(numero_ordine, codice, pezzi)\nCliente(id, nome)\nProdotto(codice, nome)"
          ),
        ],
        steps: [
          askWord("Quale tabella crei per ultima?", "Riga"),
          askWord("Quale tabella deve esistere prima di Ordine?", "Cliente"),
        ],
      },
      create(
        "Scrivi il codice. Gli id li numera il DBMS. I testi hanno al massimo 40 caratteri. Il giorno è una data. Tutto è obbligatorio.",
        "Cliente(id, nome)\nOrdine(id, giorno, id_cliente)",
        "CREATE TABLE Cliente (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(40) NOT NULL\n);\nCREATE TABLE Ordine (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  giorno DATE NOT NULL,\n  id_cliente INT NOT NULL,\n  FOREIGN KEY (id_cliente) REFERENCES Cliente(id)\n);",
        [
          holds("Cliente", "nome", "'Ada'"),
          holds("Ordine", "giorno, id_cliente", "'2027-02-01', 1"),
          probe(
            "id_cliente deve essere una chiave esterna.",
            "INSERT INTO Ordine (giorno, id_cliente) VALUES ('2027-02-01', 99);"
          ),
          probe(
            "Il giorno deve essere obbligatorio.",
            "INSERT INTO Ordine (id_cliente) VALUES (1);"
          ),
        ]
      ),
      create(
        "Scrivi il codice. Gli id li numera il DBMS. I testi hanno al massimo 60 caratteri. Nomi, titoli e collana sono obbligatori. L’isbn ha 13 caratteri.",
        "Collana(id, nome)\nAutore(id, nome)\nLibro(isbn, titolo, id_collana)\nScrive(id_autore, isbn)",
        "CREATE TABLE Collana (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(60) NOT NULL\n);\nCREATE TABLE Autore (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(60) NOT NULL\n);\nCREATE TABLE Libro (\n  isbn CHAR(13) PRIMARY KEY,\n  titolo VARCHAR(60) NOT NULL,\n  id_collana INT NOT NULL,\n  FOREIGN KEY (id_collana) REFERENCES Collana(id)\n);\nCREATE TABLE Scrive (\n  id_autore INT,\n  isbn CHAR(13),\n  PRIMARY KEY (id_autore, isbn),\n  FOREIGN KEY (id_autore) REFERENCES Autore(id),\n  FOREIGN KEY (isbn) REFERENCES Libro(isbn)\n);",
        [
          holds("Collana", "nome", "'Onde'"),
          holds("Autore", "nome", "'Ada'"),
          holds(
            "Libro",
            "isbn, titolo, id_collana",
            "'9780000000001', 'Il faro', 1"
          ),
          holds("Scrive", "id_autore, isbn", "1, '9780000000001'"),
          probe(
            "id_collana deve essere una chiave esterna.",
            "INSERT INTO Libro VALUES ('9780000000002', 'La gita', 99);"
          ),
          probe(
            "In Scrive la stessa coppia non si deve ripetere.",
            "INSERT INTO Scrive (id_autore, isbn) VALUES (1, '9780000000001');"
          ),
          probe(
            "Le colonne di Scrive devono essere chiavi esterne.",
            "INSERT INTO Scrive (id_autore, isbn) VALUES (1, '9780000000009');"
          ),
        ]
      ),
      create(
        "Scrivi il codice di un sito di annunci. Gli id li numera il DBMS. L’email ha al massimo 60 caratteri e non si ripete. Il titolo ne ha al massimo 80. Il prezzo arriva a 99999,99 e non è negativo. Tutto è obbligatorio. Se cancelli un utente spariscono i suoi annunci.",
        "Utente(id, email)\nAnnuncio(id, titolo, prezzo, id_utente)",
        "CREATE TABLE Utente (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  email VARCHAR(60) NOT NULL UNIQUE\n);\nCREATE TABLE Annuncio (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  titolo VARCHAR(80) NOT NULL,\n  prezzo DECIMAL(7,2) NOT NULL CHECK (prezzo >= 0),\n  id_utente INT NOT NULL,\n  FOREIGN KEY (id_utente) REFERENCES Utente(id)\n    ON DELETE CASCADE\n);",
        [
          holds("Utente", "email", "'ada@example.com'"),
          probe(
            "L’email non si deve ripetere.",
            "INSERT INTO Utente (email) VALUES ('ada@example.com');"
          ),
          holds("Annuncio", "titolo, prezzo, id_utente", "'Bici', 120, 1"),
          probe(
            "Il prezzo non può essere negativo.",
            "INSERT INTO Annuncio (titolo, prezzo, id_utente) VALUES ('Moto', -1, 1);"
          ),
          probe(
            "id_utente deve essere una chiave esterna.",
            "INSERT INTO Annuncio (titolo, prezzo, id_utente) VALUES ('Moto', 900, 99);"
          ),
          probe(
            "Cancellando l’utente devono sparire i suoi annunci.",
            "DELETE FROM Utente WHERE id = 1; SELECT titolo FROM Annuncio;"
          ),
        ]
      ),
      create(
        "Scrivi il codice di un cinema. Il numero della sala lo scegli tu. Gli altri id li numera il DBMS. Il titolo ha al massimo 60 caratteri. Posti e durata sono interi maggiori di 0. L’inizio ha giorno e ora. Tutto è obbligatorio.",
        "Sala(numero, posti)\nFilm(id, titolo, durata)\nProiezione(id, inizio, numero_sala, id_film)",
        "CREATE TABLE Sala (\n  numero INT PRIMARY KEY,\n  posti INT NOT NULL CHECK (posti > 0)\n);\nCREATE TABLE Film (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  titolo VARCHAR(60) NOT NULL,\n  durata INT NOT NULL CHECK (durata > 0)\n);\nCREATE TABLE Proiezione (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  inizio DATETIME NOT NULL,\n  numero_sala INT NOT NULL,\n  id_film INT NOT NULL,\n  FOREIGN KEY (numero_sala) REFERENCES Sala(numero),\n  FOREIGN KEY (id_film) REFERENCES Film(id)\n);",
        [
          holds("Sala", "numero, posti", "3, 90"),
          holds("Film", "titolo, durata", "'Il faro', 130"),
          holds(
            "Proiezione",
            "inizio, numero_sala, id_film",
            "'2027-04-02 21:00:00', 3, 1"
          ),
          probe(
            "I posti devono essere maggiori di 0.",
            "INSERT INTO Sala VALUES (4, 0);"
          ),
          probe(
            "numero_sala deve essere una chiave esterna.",
            "INSERT INTO Proiezione (inizio, numero_sala, id_film) VALUES ('2027-04-03 21:00:00', 99, 1);"
          ),
          probe(
            "id_film deve essere una chiave esterna.",
            "INSERT INTO Proiezione (inizio, numero_sala, id_film) VALUES ('2027-04-03 21:00:00', 3, 99);"
          ),
        ]
      ),
      create(
        "Scrivi il codice. Gli id li numera il DBMS. I testi hanno al massimo 40 caratteri. Nomi, titoli e reparto sono obbligatori. Il capo può mancare. Le ore sono un intero e partono da 0. Se cancelli un progetto spariscono le sue righe di Lavora.",
        "Reparto(id, nome)\nImpiegato(id, nome, id_reparto, id_capo)\nProgetto(id, titolo)\nLavora(id_impiegato, id_progetto, ore)",
        "CREATE TABLE Reparto (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(40) NOT NULL\n);\nCREATE TABLE Impiegato (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(40) NOT NULL,\n  id_reparto INT NOT NULL,\n  id_capo INT,\n  FOREIGN KEY (id_reparto) REFERENCES Reparto(id),\n  FOREIGN KEY (id_capo) REFERENCES Impiegato(id)\n);\nCREATE TABLE Progetto (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  titolo VARCHAR(40) NOT NULL\n);\nCREATE TABLE Lavora (\n  id_impiegato INT,\n  id_progetto INT,\n  ore INT DEFAULT 0,\n  PRIMARY KEY (id_impiegato, id_progetto),\n  FOREIGN KEY (id_impiegato) REFERENCES Impiegato(id),\n  FOREIGN KEY (id_progetto) REFERENCES Progetto(id)\n    ON DELETE CASCADE\n);",
        [
          holds("Reparto", "nome", "'Vendite'"),
          probe(
            "Il capo può mancare.",
            "INSERT INTO Impiegato (nome, id_reparto) VALUES ('Vera', 1); SELECT id, nome, id_reparto, id_capo FROM Impiegato;"
          ),
          probe(
            "id_capo deve essere una chiave esterna verso Impiegato.",
            "INSERT INTO Impiegato (nome, id_reparto, id_capo) VALUES ('Enzo', 1, 99);"
          ),
          holds("Progetto", "titolo", "'App'"),
          probe(
            "Senza indicazioni le ore devono valere 0.",
            "INSERT INTO Lavora (id_impiegato, id_progetto) VALUES (1, 1); SELECT * FROM Lavora;"
          ),
          probe(
            "In Lavora la stessa coppia non si deve ripetere.",
            "INSERT INTO Lavora VALUES (1, 1, 8);"
          ),
          probe(
            "Cancellando il progetto devono sparire le sue righe di Lavora.",
            "DELETE FROM Progetto WHERE id = 1; SELECT * FROM Lavora;"
          ),
        ]
      ),
    ],
    id: CASO,
    lesson: [
      text("Per scrivere il codice di uno schema intero, parti dall’ordine."),
      text("1. Le tabelle senza chiavi esterne."),
      text("2. Le tabelle che puntano a quelle già create."),
      text("3. Le tabelle delle associazioni N:N, per ultime."),
      text("Per ogni tabella controlla quattro cose."),
      table(
        ["controllo", "parole SQL"],
        [
          ["la chiave", "PRIMARY KEY"],
          ["che cosa è obbligatorio", "NOT NULL"],
          ["che cosa non si ripete", "UNIQUE"],
          ["i legami", "FOREIGN KEY"],
        ]
      ),
    ],
    needs: [NN, CASCADE, CHECK],
    title: "Dallo schema logico al codice SQL",
    unit: UNIT,
  }),
];
