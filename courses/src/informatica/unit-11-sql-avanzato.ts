import type { Probe } from "@diploma/course-format";

import {
  askChange,
  askWord,
  code,
  explain,
  recall,
  skill,
  table,
  text,
  theory,
} from "./build.ts";
import type { Exercise } from "./build.ts";
import {
  azienda,
  dipendenti,
  negozio,
  palestra,
  prodotti,
  scuola,
} from "./databases.ts";

/**
 * Unit 11: views, triggers and transactions, which can be run, and the rest
 * of what a DBMS does, which is for the oral exam.
 */

const UNIT = "Viste, permessi, trigger e transazioni";

const VISTE = "inf.ava.viste";
const LIVELLI = "inf.ava.livelli";
const UTENTI = "inf.ava.utenti";
const PERMESSI = "inf.ava.permessi";
const TRIGGER = "inf.ava.trigger";
const TRANSAZIONI = "inf.ava.transazioni";
const ACID = "inf.ava.acid";
const CONCORRENZA = "inf.ava.concorrenza";
const MODELLI = "inf.ava.modelli";
const XML_JSON = "inf.ava.xml-json";

const probe = (says: string, sql: string): Probe => ({ says, sql });

const change = (
  request: string,
  setup: string,
  solution: string,
  ...probes: readonly [Probe, ...Probe[]]
): Exercise => ({
  prompt: [text(request)],
  steps: [askChange("Scrivi il codice SQL", setup, solution, probes)],
});

/** A view is right when reading it gives the right rows. */
const view = (
  request: string,
  setup: string,
  name: string,
  query: string
): Exercise =>
  change(
    request,
    setup,
    `CREATE VIEW ${name} AS\n${query}`,
    probe(`La vista ${name} non dà le righe giuste.`, `SELECT * FROM ${name};`)
  );

const prodottiLog = `${prodotti}CREATE TABLE Registro (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codice CHAR(3) NOT NULL,
  prima DECIMAL(6,2),
  dopo DECIMAL(6,2)
);
`;

const corsoConIscritti = `CREATE TABLE Corso (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titolo VARCHAR(20) NOT NULL,
  iscritti INT NOT NULL DEFAULT 0
);
CREATE TABLE Iscrizione (
  id_socio INT,
  id_corso INT,
  PRIMARY KEY (id_socio, id_corso),
  FOREIGN KEY (id_corso) REFERENCES Corso(id)
);
INSERT INTO Corso (titolo) VALUES ('Yoga'), ('Nuoto');
`;

const conto = `CREATE TABLE Conto (
  id INT PRIMARY KEY,
  titolare VARCHAR(20) NOT NULL,
  saldo INT NOT NULL
);
INSERT INTO Conto VALUES (1, 'Ada', 500), (2, 'Leo', 200), (3, 'Nina', 50);
`;

const readsConto = probe(
  "I saldi alla fine non sono quelli giusti.",
  "SELECT * FROM Conto;"
);

export const sqlAvanzato = [
  skill({
    after: ["inf.nor.teoria"],
    example: {
      prompt: [
        text(
          "Crea una vista con titolo e prezzo dei gialli. Poi usala per trovare quelli sotto i 15 euro."
        ),
      ],
      steps: [
        [
          text("Scrivo CREATE VIEW, il nome, AS e la query."),
          code(
            "sql",
            "CREATE VIEW Gialli AS\nSELECT titolo, prezzo\nFROM Libro\nWHERE genere = 'giallo';"
          ),
        ],
        [
          text("Ora la uso come una tabella."),
          code("sql", "SELECT titolo\nFROM Gialli\nWHERE prezzo < 15"),
          table(["titolo"], [["A ciascuno il suo"]]),
        ],
      ],
    },
    exercises: [
      view(
        "Crea la vista Esauriti con codice e nome dei prodotti con quantita 0.",
        prodotti,
        "Esauriti",
        "SELECT codice, nome FROM Prodotto WHERE quantita = 0;"
      ),
      view(
        "Crea la vista Rubrica con nome e reparto dei dipendenti. Così si nascondono gli stipendi.",
        dipendenti,
        "Rubrica",
        "SELECT nome, reparto FROM Dipendente;"
      ),
      {
        prompt: [
          text(
            "La vista Gialli mostra i libri di genere giallo. Aggiungo un giallo nella tabella Libro."
          ),
        ],
        steps: [
          askWord("Il libro nuovo si vede nella vista? Scrivi sì o no.", "sì"),
          askWord(
            "La vista conserva una copia dei dati? Scrivi sì o no.",
            "no"
          ),
        ],
      },
      view(
        "Crea la vista Elenco con cognome dello studente e nome della classe. Chiama la seconda colonna classe.",
        scuola,
        "Elenco",
        "SELECT s.cognome, c.nome AS classe FROM Studente s JOIN Classe c ON s.id_classe = c.id;"
      ),
      view(
        "Crea la vista Totali con id dell’ordine e totale. Il totale è la somma di prezzo per pezzi. Chiama le colonne id_ordine e totale.",
        negozio,
        "Totali",
        "SELECT r.id_ordine, SUM(p.prezzo * r.pezzi) AS totale FROM Riga r JOIN Prodotto p ON r.codice = p.codice GROUP BY r.id_ordine;"
      ),
      {
        prompt: [
          text(
            "Crea la vista Iscritti con il titolo del corso e il numero di iscritti, anche zero. Chiama le colonne titolo e numero. Poi usala per mostrare i corsi con il numero più alto."
          ),
        ],
        steps: [
          askChange(
            "Scrivi la vista e la query",
            palestra,
            "CREATE VIEW Iscritti AS\nSELECT c.titolo, COUNT(i.id_socio) AS numero\nFROM Corso c\nLEFT JOIN Iscrizione i ON i.id_corso = c.id\nGROUP BY c.id, c.titolo;\nSELECT titolo FROM Iscritti\nWHERE numero = (SELECT MAX(numero) FROM Iscritti);",
            [
              probe(
                "La vista Iscritti non dà le righe giuste.",
                "SELECT titolo, numero FROM Iscritti;"
              ),
            ]
          ),
        ],
      },
    ],
    id: VISTE,
    lesson: [
      text("Una vista è una query salvata con un nome."),
      code(
        "sql",
        "CREATE VIEW Economici AS\nSELECT nome, prezzo\nFROM Prodotto\nWHERE prezzo < 50;"
      ),
      text("Poi la usi come se fosse una tabella."),
      code("sql", "SELECT nome FROM Economici;"),
      text("La vista non contiene dati. Ogni volta il DBMS rilancia la query."),
      text(
        "Serve a tre cose: semplificare query lunghe, nascondere colonne riservate, dare a ogni utente i suoi dati."
      ),
      text("Per toglierla scrivi DROP VIEW. Le tabelle restano."),
    ],
    needs: ["inf.agg.zero", "inf.sub.valore"],
    title: "Le viste: CREATE VIEW",
    unit: UNIT,
  }),

  theory({
    after: [VISTE],
    id: LIVELLI,
    items: [
      recall(
        `${LIVELLI}.viste`,
        "Quale livello contiene le viste dei singoli utenti?",
        "esterno",
        ["livello esterno", "il livello esterno"]
      ),
      recall(
        `${LIVELLI}.file`,
        "Quale livello dice come i dati sono scritti sul disco?",
        "interno",
        ["fisico", "livello interno", "livello fisico"]
      ),
      explain(
        `${LIVELLI}.indipendenza`,
        "Quali sono i tre livelli di un DBMS? Che cos’è l’indipendenza dei dati?",
        "Il livello esterno contiene le viste degli utenti. Il livello logico contiene le tabelle e i vincoli. Il livello interno dice come i dati stanno sul disco. L’indipendenza vuol dire che posso cambiare un livello senza cambiare quello sopra.",
        [
          [
            "livelli",
            "I tre livelli sono esterno, logico o concettuale, interno o fisico",
          ],
          [
            "indipendenza",
            "Si può cambiare un livello senza modificare quelli sopra",
          ],
        ],
        [["tipi", "Distingue indipendenza fisica e indipendenza logica"]]
      ),
    ],
    lesson: [
      text(
        "Un DBMS separa i dati in tre livelli. È l’architettura ANSI/SPARC."
      ),
      table(
        ["livello", "che cosa contiene"],
        [
          ["esterno", "le viste di ogni utente"],
          ["logico", "le tabelle e i vincoli"],
          ["interno", "i file e gli indici sul disco"],
        ]
      ),
      text("I livelli sono separati, così un cambiamento non rompe tutto."),
      text(
        "Indipendenza fisica: aggiungo un indice o sposto i file. Le query restano uguali."
      ),
      text(
        "Indipendenza logica: aggiungo una colonna a una tabella. I programmi che usano le viste non cambiano."
      ),
      text(
        "Con i vecchi archivi non era così. Se cambiava il file, si riscriveva il programma."
      ),
    ],
    title: "L’architettura a tre livelli e l’indipendenza dei dati",
    unit: UNIT,
  }),

  theory({
    after: [LIVELLI],
    id: UTENTI,
    items: [
      recall(
        `${UTENTI}.dba`,
        "Quale sigla indica l’amministratore del database?",
        "DBA",
        ["Database Administrator", "il DBA"]
      ),
      recall(
        `${UTENTI}.finale`,
        "Come si chiama chi usa il database con un’applicazione, senza scrivere SQL?",
        "utente finale",
        ["l’utente finale", "utente", "utente finale o casuale"]
      ),
      explain(
        `${UTENTI}.ruoli`,
        "Quali persone lavorano con un database? Che cosa fa ognuna?",
        "Il DBA amministra il database: crea utenti e permessi, fa i backup, controlla le prestazioni. Il progettista disegna lo schema. Il programmatore scrive le applicazioni che usano il database. L’utente finale usa le applicazioni.",
        [
          [
            "dba",
            "Il DBA amministra il database, con permessi, backup e prestazioni",
          ],
          [
            "altri",
            "Indica almeno altri due ruoli, come progettista, programmatore e utente finale",
          ],
        ],
        [["permessi", "Ogni ruolo ha permessi diversi"]]
      ),
    ],
    lesson: [
      text("Attorno a un database ci sono persone con compiti diversi."),
      table(
        ["chi", "che cosa fa"],
        [
          ["DBA", "amministra: utenti, permessi, backup, prestazioni"],
          ["progettista", "disegna lo schema E/R e le tabelle"],
          ["programmatore", "scrive le applicazioni"],
          ["utente finale", "usa le applicazioni"],
        ]
      ),
      text("DBA vuol dire Database Administrator."),
      text("Chi usa l’applicazione spesso non sa che dietro c’è un database."),
      text(
        "Ognuno deve avere solo i permessi che gli servono. È il principio del minimo privilegio."
      ),
      text("Un’applicazione web non si collega mai come amministratore."),
    ],
    title: "Gli utenti di un database",
    unit: UNIT,
  }),

  theory({
    after: [UTENTI],
    id: PERMESSI,
    items: [
      recall(
        `${PERMESSI}.grant`,
        "Quale comando SQL dà un permesso a un utente?",
        "GRANT"
      ),
      recall(
        `${PERMESSI}.revoke`,
        "Quale comando SQL toglie un permesso?",
        "REVOKE"
      ),
      recall(
        `${PERMESSI}.preposizione`,
        "Completa con una parola SQL: GRANT SELECT ON Libro ... 'lettore'.",
        "TO"
      ),
      explain(
        `${PERMESSI}.esempio`,
        "Come dai a un utente il permesso di leggere una tabella? Come limiti le colonne che vede?",
        "Creo l’utente e scrivo GRANT SELECT ON seguito dalla tabella e da TO con l’utente. Per nascondere alcune colonne creo una vista senza quelle colonne e do il permesso solo sulla vista. Con REVOKE tolgo il permesso.",
        [
          ["grant", "Usa GRANT SELECT ON tabella TO utente"],
          [
            "colonne",
            "Per limitare le colonne dà il permesso su una vista, o solo su alcune colonne",
          ],
        ],
        [["revoke", "REVOKE toglie il permesso"]]
      ),
    ],
    lesson: [
      text("Prima crei l’utente. Poi gli dai i permessi con GRANT."),
      code(
        "sql",
        "CREATE USER 'cassa'@'localhost'\n  IDENTIFIED BY 'una-password';\nGRANT SELECT, INSERT ON negozio.Ordine\n  TO 'cassa'@'localhost';"
      ),
      text(
        "Ora cassa può leggere e inserire ordini. Non può cancellarli, e non vede le altre tabelle."
      ),
      text("REVOKE toglie un permesso. Attenzione: qui si scrive FROM."),
      code(
        "sql",
        "REVOKE INSERT ON negozio.Ordine\n  FROM 'cassa'@'localhost';"
      ),
      text(
        "I permessi sono SELECT, INSERT, UPDATE, DELETE e altri. ALL PRIVILEGES li dà tutti."
      ),
      text(
        "Per nascondere una colonna, dai il permesso su una vista e non sulla tabella."
      ),
    ],
    title: "I permessi: GRANT e REVOKE",
    unit: UNIT,
  }),

  skill({
    example: {
      prompt: [
        text(
          "Corso ha la colonna iscritti. Deve aumentare di 1 a ogni nuova iscrizione. Scrivi il trigger."
        ),
      ],
      steps: [
        [
          text("Quando? Dopo un inserimento in Iscrizione."),
          code(
            "sql",
            "CREATE TRIGGER nuovo_iscritto\nAFTER INSERT ON Iscrizione\nFOR EACH ROW"
          ),
        ],
        [
          text(
            "Che cosa fa? Aggiorna il corso della riga nuova: NEW.id_corso."
          ),
          code(
            "sql",
            "CREATE TRIGGER nuovo_iscritto\nAFTER INSERT ON Iscrizione\nFOR EACH ROW\nBEGIN\n  UPDATE Corso\n  SET iscritti = iscritti + 1\n  WHERE id = NEW.id_corso;\nEND;"
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Completa con una parola SQL.")],
        steps: [
          askWord(
            "In un trigger su INSERT, quale parola indica la riga appena inserita?",
            "NEW"
          ),
          askWord(
            "In un trigger su DELETE, quale parola indica la riga cancellata?",
            "OLD"
          ),
        ],
      },
      change(
        "Scrivi il trigger: quando si cancella un’iscrizione, la colonna iscritti del corso scende di 1.",
        `${corsoConIscritti}INSERT INTO Iscrizione VALUES (1, 1), (2, 1), (1, 2);\nUPDATE Corso SET iscritti = 2 WHERE id = 1;\nUPDATE Corso SET iscritti = 1 WHERE id = 2;`,
        "CREATE TRIGGER iscritto_tolto\nAFTER DELETE ON Iscrizione\nFOR EACH ROW\nBEGIN\n  UPDATE Corso\n  SET iscritti = iscritti - 1\n  WHERE id = OLD.id_corso;\nEND;",
        probe(
          "Dopo una cancellazione il conteggio di Corso non è giusto.",
          "DELETE FROM Iscrizione WHERE id_socio = 1 AND id_corso = 1; SELECT * FROM Corso;"
        )
      ),
      change(
        "Scrivi il trigger: quando si aggiunge una riga d’ordine, la quantita del prodotto scende dei pezzi venduti.",
        negozio,
        "CREATE TRIGGER scarico\nAFTER INSERT ON Riga\nFOR EACH ROW\nBEGIN\n  UPDATE Prodotto\n  SET quantita = quantita - NEW.pezzi\n  WHERE codice = NEW.codice;\nEND;",
        probe(
          "Dopo la vendita la quantita di Prodotto non è giusta.",
          "INSERT INTO Riga VALUES (1, 'P07', 3); SELECT codice, quantita FROM Prodotto;"
        )
      ),
      change(
        "La tabella Registro(id, codice, prima, dopo) è vuota. Scrivi il trigger: a ogni modifica di Prodotto aggiunge una riga con codice, prezzo di prima e prezzo di dopo.",
        prodottiLog,
        "CREATE TRIGGER cambio_prezzo\nAFTER UPDATE ON Prodotto\nFOR EACH ROW\nBEGIN\n  INSERT INTO Registro (codice, prima, dopo)\n  VALUES (OLD.codice, OLD.prezzo, NEW.prezzo);\nEND;",
        probe(
          "Dopo una modifica il Registro non contiene la riga giusta.",
          "UPDATE Prodotto SET prezzo = 18 WHERE codice = 'P01'; SELECT codice, prima, dopo FROM Registro;"
        )
      ),
      change(
        "Scrivi il trigger che rifiuta un nuovo dipendente con lo stipendio sotto 1000 euro. Il messaggio è «Stipendio troppo basso».",
        dipendenti,
        "CREATE TRIGGER stipendio_minimo\nBEFORE INSERT ON Dipendente\nFOR EACH ROW\nBEGIN\n  IF NEW.stipendio < 1000 THEN\n    SIGNAL SQLSTATE '45000'\n    SET MESSAGE_TEXT = 'Stipendio troppo basso';\n  END IF;\nEND;",
        probe(
          "Uno stipendio di 900 euro deve essere rifiutato.",
          "INSERT INTO Dipendente (nome, stipendio, assunto) VALUES ('Nora', 900, '2027-03-01');"
        ),
        probe(
          "Uno stipendio di 1000 euro deve essere accettato.",
          "INSERT INTO Dipendente (nome, stipendio, assunto) VALUES ('Ivo', 1000, '2027-03-01');"
        )
      ),
      change(
        "Scrivi il trigger che rifiuta un’iscrizione quando il corso è pieno. Il numero di iscrizioni del corso non può superare posti. Il messaggio è «Corso pieno».",
        `${palestra}UPDATE Corso SET posti = 4 WHERE id = 3;`,
        "CREATE TRIGGER corso_pieno\nBEFORE INSERT ON Iscrizione\nFOR EACH ROW\nBEGIN\n  IF (SELECT COUNT(*) FROM Iscrizione\n      WHERE id_corso = NEW.id_corso)\n     >= (SELECT posti FROM Corso\n         WHERE id = NEW.id_corso) THEN\n    SIGNAL SQLSTATE '45000'\n    SET MESSAGE_TEXT = 'Corso pieno';\n  END IF;\nEND;",
        probe(
          "Nuoto ha 4 posti e 4 iscritti: una nuova iscrizione va rifiutata.",
          "INSERT INTO Iscrizione VALUES (4, 3, '2027-06-01');"
        ),
        probe(
          "Yoga ha ancora posto: l’iscrizione va accettata.",
          "INSERT INTO Iscrizione VALUES (4, 1, '2027-06-01'); SELECT * FROM Iscrizione;"
        )
      ),
    ],
    id: TRIGGER,
    lesson: [
      text(
        "Un trigger è un codice che parte da solo quando cambia una tabella."
      ),
      code(
        "sql",
        "CREATE TRIGGER nuova_riga\nAFTER INSERT ON Riga\nFOR EACH ROW\nBEGIN\n  UPDATE Prodotto\n  SET quantita = quantita - NEW.pezzi\n  WHERE codice = NEW.codice;\nEND;"
      ),
      text(
        "BEFORE parte prima, AFTER dopo. L’evento è INSERT, UPDATE o DELETE."
      ),
      text("NEW è la riga nuova. OLD è la riga com’era."),
      text("Per rifiutare un’operazione usa BEFORE e SIGNAL."),
      code(
        "sql",
        "IF NEW.pezzi <= 0 THEN\n  SIGNAL SQLSTATE '45000'\n  SET MESSAGE_TEXT = 'Pezzi non validi';\nEND IF;"
      ),
      text("In phpMyAdmin prima serve DELIMITER //. Qui puoi farne a meno."),
    ],
    needs: ["inf.dml.update", "inf.dml.delete"],
    after: [PERMESSI],
    title: "I trigger",
    unit: UNIT,
  }),

  skill({
    contains: [["inf.dml.update", 0.5]],
    example: {
      prompt: [
        text("Sposta 100 euro dal conto 1 al conto 2, in modo sicuro."),
        code("sql", "Conto(id, titolare, saldo)"),
      ],
      steps: [
        [
          text(
            "Le operazioni sono due. Se la seconda non avviene, i soldi spariscono. Devono stare insieme."
          ),
        ],
        [
          text("Apro la transazione, faccio le due modifiche, confermo."),
          code(
            "sql",
            "START TRANSACTION;\nUPDATE Conto SET saldo = saldo - 100 WHERE id = 1;\nUPDATE Conto SET saldo = saldo + 100 WHERE id = 2;\nCOMMIT;"
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Scrivi il comando SQL.")],
        steps: [
          askWord("Conferma tutte le modifiche della transazione.", "COMMIT"),
          askWord("Annulla tutte le modifiche della transazione.", "ROLLBACK"),
          askWord("Comincia una transazione.", "START TRANSACTION", ["BEGIN"]),
        ],
      },
      {
        prompt: [
          text("Il conto 1 ha 500 euro."),
          code(
            "sql",
            "START TRANSACTION;\nUPDATE Conto SET saldo = saldo - 200 WHERE id = 1;\nROLLBACK;"
          ),
        ],
        steps: [
          askWord("Quanti euro ha il conto 1 alla fine?", "500", ["500 euro"]),
        ],
      },
      {
        prompt: [
          text("Sposta 50 euro dal conto 2 al conto 3, in una transazione."),
          code("sql", "Conto(id, titolare, saldo)"),
        ],
        steps: [
          askChange(
            "Scrivi il codice SQL",
            conto,
            "START TRANSACTION;\nUPDATE Conto SET saldo = saldo - 50 WHERE id = 2;\nUPDATE Conto SET saldo = saldo + 50 WHERE id = 3;\nCOMMIT;",
            [
              readsConto,
              probe(
                "La transazione è ancora aperta: manca COMMIT.",
                "START TRANSACTION; COMMIT;"
              ),
            ]
          ),
        ],
      },
      {
        prompt: [
          text("Il conto 1 ha 500 euro."),
          code(
            "sql",
            "START TRANSACTION;\nUPDATE Conto SET saldo = saldo - 100 WHERE id = 1;\nCOMMIT;\nSTART TRANSACTION;\nUPDATE Conto SET saldo = saldo - 100 WHERE id = 1;\nROLLBACK;"
          ),
        ],
        steps: [
          askWord("Quanti euro ha il conto 1 alla fine?", "400", ["400 euro"]),
        ],
      },
      {
        prompt: [
          text(
            "In una transazione aggiungi un ordine del cliente 4, con data 10 giugno 2027. L’ordine avrà id 6. Aggiungi la sua riga: 2 pezzi di P07. Poi togli 2 dalla quantita di P07."
          ),
        ],
        steps: [
          askChange(
            "Scrivi il codice SQL",
            negozio,
            "START TRANSACTION;\nINSERT INTO Ordine (data, id_cliente) VALUES ('2027-06-10', 4);\nINSERT INTO Riga (id_ordine, codice, pezzi) VALUES (6, 'P07', 2);\nUPDATE Prodotto SET quantita = quantita - 2 WHERE codice = 'P07';\nCOMMIT;",
            [
              probe("Manca l’ordine, o non è giusto.", "SELECT * FROM Ordine;"),
              probe(
                "Le righe d’ordine non sono giuste.",
                "SELECT * FROM Riga;"
              ),
              probe(
                "La quantita di P07 non è giusta.",
                "SELECT codice, quantita FROM Prodotto;"
              ),
              probe(
                "La transazione è ancora aperta: manca COMMIT.",
                "START TRANSACTION; COMMIT;"
              ),
            ]
          ),
        ],
      },
      {
        prompt: [
          text(
            "In una transazione togli Ugo, con id 4, dal progetto App, con id 2. Poi dai le sue 30 ore a Pia, con id 3, nello stesso progetto."
          ),
        ],
        steps: [
          askChange(
            "Scrivi il codice SQL",
            azienda,
            "START TRANSACTION;\nDELETE FROM Lavora WHERE id_impiegato = 4 AND id_progetto = 2;\nUPDATE Lavora SET ore = ore + 30 WHERE id_impiegato = 3 AND id_progetto = 2;\nCOMMIT;",
            [
              probe(
                "Le righe di Lavora non sono giuste.",
                "SELECT * FROM Lavora;"
              ),
              probe(
                "La transazione è ancora aperta: manca COMMIT.",
                "START TRANSACTION; COMMIT;"
              ),
            ]
          ),
        ],
      },
    ],
    id: TRANSAZIONI,
    lesson: [
      text(
        "Una transazione è un gruppo di operazioni che vale tutto insieme. O si fanno tutte, o nessuna."
      ),
      code(
        "sql",
        "START TRANSACTION;\nUPDATE Conto SET saldo = saldo - 100 WHERE id = 1;\nUPDATE Conto SET saldo = saldo + 100 WHERE id = 2;\nCOMMIT;"
      ),
      text("COMMIT conferma. Da lì in poi le modifiche restano."),
      text("ROLLBACK annulla tutto e torna all’inizio della transazione."),
      text(
        "Se il server si spegne a metà, prima di COMMIT, il DBMS annulla da solo."
      ),
      text("Senza START TRANSACTION, ogni istruzione è confermata subito."),
    ],
    needs: ["inf.dml.legami"],
    after: [TRIGGER],
    title: "Le transazioni: COMMIT e ROLLBACK",
    unit: UNIT,
  }),

  theory({
    after: [TRANSAZIONI],
    id: ACID,
    items: [
      recall(
        `${ACID}.a`,
        "Quale proprietà dice che una transazione si fa tutta o niente?",
        "atomicità",
        ["l’atomicità"]
      ),
      recall(
        `${ACID}.i`,
        "Quale proprietà dice che due transazioni insieme non si disturbano?",
        "isolamento",
        ["l’isolamento"]
      ),
      recall(
        `${ACID}.d`,
        "Quale proprietà dice che dopo COMMIT i dati restano, anche dopo un guasto?",
        "durabilità",
        ["persistenza", "durevolezza", "la durabilità", "la persistenza"]
      ),
      explain(
        `${ACID}.tutte`,
        "Quali sono le proprietà ACID di una transazione? Spiegale con un bonifico.",
        "Atomicità: il bonifico toglie e aggiunge i soldi, oppure non fa niente. Consistenza: i vincoli valgono prima e dopo, per esempio il saldo non diventa negativo. Isolamento: due bonifici insieme non si disturbano. Durabilità: dopo COMMIT il bonifico resta, anche se il server si spegne.",
        [
          ["atomicita", "Atomicità: tutto o niente"],
          ["consistenza", "Consistenza: i vincoli valgono prima e dopo"],
          [
            "isolamento",
            "Isolamento: le transazioni contemporanee non si disturbano",
          ],
          ["durabilita", "Durabilità: dopo COMMIT le modifiche restano"],
        ],
        [["esempio", "Usa l’esempio del bonifico"]]
      ),
    ],
    lesson: [
      text("Una transazione ha quattro proprietà. Le iniziali formano ACID."),
      table(
        ["proprietà", "in un bonifico"],
        [
          ["Atomicità", "i soldi escono ed entrano, oppure niente"],
          ["Consistenza", "i vincoli valgono prima e dopo"],
          ["Isolamento", "due bonifici insieme non si disturbano"],
          ["Durabilità", "dopo COMMIT resta, anche se va via la luce"],
        ]
      ),
      text(
        "Per garantirle il DBMS scrive prima le modifiche in un registro, il log. Dopo un guasto lo rilegge."
      ),
      text("Le transazioni confermate si rifanno. Quelle a metà si annullano."),
    ],
    title: "Le proprietà ACID",
    unit: UNIT,
  }),

  theory({
    after: [ACID],
    id: CONCORRENZA,
    items: [
      recall(
        `${CONCORRENZA}.lock`,
        "Come si chiama il blocco che una transazione mette su un dato?",
        "lock",
        ["il lock", "blocco"]
      ),
      recall(
        `${CONCORRENZA}.deadlock`,
        "Due transazioni si aspettano a vicenda e restano ferme. Come si chiama?",
        "deadlock",
        ["stallo", "il deadlock", "blocco critico"]
      ),
      explain(
        `${CONCORRENZA}.perdita`,
        "Che problema nasce se due utenti modificano lo stesso dato insieme? Come lo evita il DBMS?",
        "Se tutti e due leggono 1 posto libero e prenotano, il posto è venduto due volte: una modifica si perde. Il DBMS mette un lock sul dato. La seconda transazione aspetta che la prima finisca. Se due transazioni si aspettano a vicenda c’è un deadlock, e il DBMS ne annulla una.",
        [
          [
            "problema",
            "Due modifiche contemporanee possono dare un risultato sbagliato, per esempio una si perde",
          ],
          ["lock", "Il lock blocca il dato e fa aspettare l’altra transazione"],
        ],
        [
          [
            "deadlock",
            "Nel deadlock due transazioni si aspettano a vicenda e il DBMS ne annulla una",
          ],
        ]
      ),
    ],
    lesson: [
      text("Più utenti usano il database insieme. È la concorrenza."),
      text(
        "Esempio: c’è un solo posto. Ada e Leo leggono «1 libero» nello stesso momento. Prenotano tutti e due."
      ),
      text(
        "Una delle due modifiche si perde. Si chiama perdita di aggiornamento."
      ),
      text(
        "La soluzione è il lock. Chi arriva primo blocca la riga. L’altro aspetta la fine della transazione, poi legge «0 liberi»."
      ),
      table(
        ["lock", "che cosa permette agli altri"],
        [
          ["condiviso", "leggere, ma non scrivere"],
          ["esclusivo", "niente: devono aspettare"],
        ]
      ),
      text(
        "Il rischio è il deadlock. La prima transazione ha A e vuole B. La seconda ha B e vuole A. Nessuna va avanti."
      ),
      text("Il DBMS se ne accorge e annulla una delle due."),
    ],
    title: "Concorrenza, lock e deadlock",
    unit: UNIT,
  }),

  theory({
    after: [CONCORRENZA],
    id: MODELLI,
    items: [
      recall(
        `${MODELLI}.albero`,
        "Quale modello organizza i dati come un albero, con padri e figli?",
        "gerarchico",
        ["modello gerarchico", "il modello gerarchico"]
      ),
      recall(
        `${MODELLI}.reticolare`,
        "Quale modello collega i record in una rete, dove un figlio può avere più padri?",
        "reticolare",
        ["modello reticolare", "il modello reticolare"]
      ),
      explain(
        `${MODELLI}.confronto`,
        "Quali sono i principali modelli di database? Perché il relazionale ha avuto più successo?",
        "Il modello gerarchico usa alberi, il reticolare una rete di record, il relazionale tabelle, quello a oggetti oggetti come nei linguaggi di programmazione. Il relazionale ha vinto perché è semplice, ha una teoria matematica e ha SQL, dove dico che cosa voglio e non come trovarlo.",
        [
          [
            "modelli",
            "Descrive almeno tre modelli: gerarchico, reticolare, relazionale, a oggetti",
          ],
          [
            "relazionale",
            "Il relazionale è semplice, perché usa tabelle e un linguaggio come SQL",
          ],
        ],
        [["nosql", "Cita i database NoSQL"]]
      ),
    ],
    lesson: [
      text("Un modello dice in quale forma stanno i dati."),
      table(
        ["modello", "forma", "limite o pregio"],
        [
          ["gerarchico", "albero", "un figlio ha un solo padre"],
          ["reticolare", "rete di record", "flessibile, ma difficile da usare"],
          ["relazionale", "tabelle", "semplice, con SQL"],
          ["a oggetti", "oggetti", "adatto a dati complessi"],
        ]
      ),
      text(
        "Nei primi due il programma segue i collegamenti passo per passo. Nel relazionale scrivi che cosa vuoi, e il DBMS trova la strada."
      ),
      text(
        "Oggi esistono anche i database NoSQL, come MongoDB. Conservano documenti con struttura libera. Servono per quantità enormi di dati."
      ),
      text("Il relazionale resta il più usato nelle applicazioni gestionali."),
    ],
    title:
      "I modelli dei database: gerarchico, reticolare, relazionale, a oggetti",
    unit: UNIT,
  }),

  theory({
    after: [MODELLI],
    id: XML_JSON,
    items: [
      recall(
        `${XML_JSON}.json`,
        "Quale formato usa parentesi graffe e coppie nome e valore?",
        "JSON"
      ),
      recall(
        `${XML_JSON}.xml`,
        "Quale formato usa tag scelti da chi scrive il documento?",
        "XML"
      ),
      explain(
        `${XML_JSON}.uso`,
        "A che cosa servono XML e JSON? In che cosa sono diversi?",
        "Servono a scambiare dati tra programmi diversi, in forma di testo. XML usa tag di apertura e chiusura. JSON usa graffe e coppie nome e valore. JSON è più corto e si usa molto nel web, perché JavaScript lo legge direttamente. XML può essere controllato con uno schema.",
        [
          ["scopo", "Servono a scambiare dati tra programmi, come testo"],
          [
            "differenza",
            "XML usa i tag, JSON usa graffe e coppie nome e valore",
          ],
        ],
        [["web", "JSON è più leggero ed è il più usato nel web"]]
      ),
    ],
    lesson: [
      text(
        "Due programmi diversi devono scambiarsi dati. Usano un formato di testo comune."
      ),
      text("In XML ogni dato sta tra due tag, che scegli tu."),
      code(
        "html",
        "<libro>\n  <titolo>La tregua</titolo>\n  <anno>1963</anno>\n</libro>"
      ),
      text("In JSON ci sono coppie nome e valore, tra graffe."),
      code("html", '{\n  "titolo": "La tregua",\n  "anno": 1963\n}'),
      text("Un elenco in JSON sta tra parentesi quadre."),
      text(
        "JSON è più corto, e JavaScript lo legge subito. Per questo è il più usato nel web."
      ),
      text(
        "XML è più rigido. Uno schema, DTD o XSD, controlla se il documento è valido. In Italia la fattura elettronica è in XML."
      ),
    ],
    title: "XML e JSON",
    unit: UNIT,
  }),
];
