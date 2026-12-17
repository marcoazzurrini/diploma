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
  dipendenti,
  libri,
  negozio,
  palestra,
  prodotti,
  scuola,
  soci,
} from "./databases.ts";

/** Unit 6: adding, changing and deleting rows. The tables are read back to judge. */

const UNIT = "Modificare i dati: DML";

const INSERT = "inf.dml.insert";
const UPDATE = "inf.dml.update";
const DELETE = "inf.dml.delete";
const LEGAMI = "inf.dml.legami";
const PHPMYADMIN = "inf.dml.phpmyadmin";

const SENZA_WHERE = `${UPDATE}.senza-where`;

/** Compares every row of one table. */
const read = (name: string): Probe => ({
  says: `Le righe di ${name} non sono quelle giuste.`,
  sql: `SELECT * FROM ${name};`,
});

const change = (
  request: string,
  setup: string,
  solution: string,
  name: string,
  ...others: readonly string[]
): Exercise => ({
  prompt: [text(request)],
  steps: [
    askChange("Scrivi il codice SQL", setup, solution, [
      read(name),
      ...others.map(read),
    ]),
  ],
});

export const dml = [
  skill({
    example: {
      prompt: [
        text(
          "Aggiungi il socio Ivo Serra, di Siena, nato il 4 maggio 2001. Il telefono non c’è."
        ),
      ],
      steps: [
        [
          text("Scrivo la tabella e le colonne di cui ho il valore."),
          code("sql", "INSERT INTO Socio (nome, cognome, citta, nascita)"),
        ],
        [
          text("Scrivo i valori nello stesso ordine. Testi e date tra apici."),
          code(
            "sql",
            "INSERT INTO Socio (nome, cognome, citta, nascita)\nVALUES ('Ivo', 'Serra', 'Siena', '2001-05-04');"
          ),
        ],
        [text("L’id lo mette il DBMS. Il telefono resta NULL.")],
      ],
    },
    exercises: [
      change(
        "Aggiungi il libro «Lessico famigliare» di Ginzburg. Genere romanzo, anno 1963, 224 pagine, prezzo 12 euro.",
        libri,
        "INSERT INTO Libro (titolo, autore, genere, anno, pagine, prezzo)\nVALUES ('Lessico famigliare', 'Ginzburg', 'romanzo', 1963, 224, 12);",
        "Libro"
      ),
      change(
        "Aggiungi il prodotto con codice P09 e nome Webcam. Categoria computer, prezzo 39,90, quantita 15.",
        prodotti,
        "INSERT INTO Prodotto (codice, nome, categoria, prezzo, quantita)\nVALUES ('P09', 'Webcam', 'computer', 39.90, 15);",
        "Prodotto"
      ),
      change(
        "Aggiungi la dipendente Nora del reparto vendite. Stipendio 1600, assunta il 1 marzo 2027. Non ha un premio.",
        dipendenti,
        "INSERT INTO Dipendente (nome, reparto, stipendio, assunto)\nVALUES ('Nora', 'vendite', 1600, '2027-03-01');",
        "Dipendente"
      ),
      {
        prompt: [
          code(
            "sql",
            "INSERT INTO Socio (nome, cognome, citta, nascita)\nVALUES ('Ivo', 'Serra', '2001-05-04', 'Siena');"
          ),
        ],
        steps: [
          askWord(
            "Due valori sono scambiati. In quale colonna finisce 'Siena'?",
            "nascita"
          ),
        ],
      },
      change(
        "Con una sola istruzione aggiungi due materie: Sistemi e Italiano.",
        scuola,
        "INSERT INTO Materia (nome) VALUES ('Sistemi'), ('Italiano');",
        "Materia"
      ),
      change(
        "Iscrivi il socio 4 ai corsi 1 e 5. La data di tutte e due le iscrizioni è il 10 giugno 2027.",
        palestra,
        "INSERT INTO Iscrizione (id_socio, id_corso, data)\nVALUES (4, 1, '2027-06-10'), (4, 5, '2027-06-10');",
        "Iscrizione"
      ),
    ],
    id: INSERT,
    lesson: [
      text("INSERT INTO aggiunge righe a una tabella."),
      code(
        "sql",
        "INSERT INTO Corso (titolo, giorno, posti)\nVALUES ('Judo', 'lunedì', 12);"
      ),
      text("I valori sono nello stesso ordine delle colonne."),
      text(
        "Testi e date vanno tra apici. I numeri no. I decimali hanno il punto: 12.50."
      ),
      text(
        "Non scrivere l’id con AUTO_INCREMENT: lo mette il DBMS. Una colonna che non scrivi prende il DEFAULT, oppure NULL."
      ),
      text("Per più righe, separa le parentesi con una virgola."),
      code("sql", "VALUES ('Judo', 'lunedì', 12), ('Tai chi', 'sabato', 8);"),
    ],
    needs: ["inf.ddl.vincoli"],
    title: "INSERT INTO",
    unit: UNIT,
  }),

  skill({
    contains: [["inf.sel.where", 0.5]],
    example: {
      prompt: [text("Aumenta di 5 euro i prodotti della categoria audio.")],
      steps: [
        [
          text("Quale tabella, e che cosa cambia?"),
          code("sql", "UPDATE Prodotto\nSET prezzo = prezzo + 5"),
        ],
        [
          text("Quali righe? Solo quelle della categoria audio."),
          code(
            "sql",
            "UPDATE Prodotto\nSET prezzo = prezzo + 5\nWHERE categoria = 'audio';"
          ),
        ],
      ],
    },
    exercises: [
      change(
        "Il prodotto P04 è arrivato in magazzino. Metti quantita a 25.",
        prodotti,
        "UPDATE Prodotto SET quantita = 25 WHERE codice = 'P04';",
        "Prodotto"
      ),
      change(
        "Il socio con id 2 ora abita a Siena. Aggiorna la tabella.",
        soci,
        "UPDATE Socio SET citta = 'Siena' WHERE id = 2;",
        "Socio"
      ),
      {
        prompt: [
          code("sql", "UPDATE Prodotto\nSET prezzo = 10;"),
          text("La tabella ha 8 prodotti."),
        ],
        steps: [
          askWord("Quante righe cambiano?", "8", ["otto", "tutte"], {
            answers: ["1", "una", "0", "nessuna"],
            id: SENZA_WHERE,
          }),
        ],
      },
      change(
        "Il socio con id 4 ha cambiato città e telefono. Ora abita ad Arezzo e il numero è 055 555.",
        soci,
        "UPDATE Socio SET citta = 'Arezzo', telefono = '055 555' WHERE id = 4;",
        "Socio"
      ),
      change(
        "Aumenta di 100 euro lo stipendio dei dipendenti del reparto vendite.",
        dipendenti,
        "UPDATE Dipendente SET stipendio = stipendio + 100 WHERE reparto = 'vendite';",
        "Dipendente"
      ),
      change(
        "Sconta del 10% i libri pubblicati prima del 1960.",
        libri,
        "UPDATE Libro SET prezzo = prezzo * 0.9 WHERE anno < 1960;",
        "Libro"
      ),
      change(
        "Chi non ha un premio e guadagna meno di 1600 euro riceve un premio di 50 euro.",
        dipendenti,
        "UPDATE Dipendente SET premio = 50 WHERE premio IS NULL AND stipendio < 1600;",
        "Dipendente"
      ),
      change(
        "Togli il premio ai dipendenti assunti prima del 2013. La colonna deve restare vuota.",
        dipendenti,
        "UPDATE Dipendente SET premio = NULL WHERE assunto < '2013-01-01';",
        "Dipendente"
      ),
    ],
    id: UPDATE,
    lesson: [
      text("UPDATE cambia i valori di righe che ci sono già."),
      code("sql", "UPDATE Socio\nSET citta = 'Siena'\nWHERE id = 2;"),
      text("SET dice che cosa cambia. WHERE dice in quali righe."),
      text("Senza WHERE cambiano tutte le righe. Non si torna indietro."),
      text("Puoi partire dal valore di prima."),
      code("sql", "SET prezzo = prezzo * 0.9"),
      text("Per cambiare più colonne usa la virgola, non AND."),
      code("sql", "SET citta = 'Siena', telefono = NULL"),
      text("In SET si scrive = NULL. In WHERE si scrive IS NULL."),
    ],
    misconceptions: [
      {
        answer: "tutte",
        accept: ["tutte le righe", "tutti"],
        description: "Crede che senza WHERE non cambi niente, o una riga sola",
        id: SENZA_WHERE,
        note: "Senza WHERE l’istruzione vale per tutte le righe della tabella.",
        question:
          "UPDATE Socio SET citta = 'Pisa'; è senza WHERE. Quali righe cambiano?",
      },
    ],
    needs: [INSERT, "inf.sel.and-or"],
    title: "UPDATE",
    unit: UNIT,
  }),

  skill({
    contains: [["inf.sel.where", 0.5]],
    example: {
      prompt: [text("Cancella i libri con meno di 180 pagine.")],
      steps: [
        [
          text("Prima guardo quali righe sono, con una SELECT."),
          code("sql", "SELECT titolo, pagine\nFROM Libro\nWHERE pagine < 180;"),
          table(
            ["titolo", "pagine"],
            [
              ["Le città invisibili", 176],
              ["A ciascuno il suo", 136],
            ]
          ),
        ],
        [
          text("Sono giuste. Uso la stessa condizione in DELETE."),
          code("sql", "DELETE FROM Libro\nWHERE pagine < 180;"),
        ],
      ],
    },
    exercises: [
      change(
        "Cancella il libro con id 3.",
        libri,
        "DELETE FROM Libro WHERE id = 3;",
        "Libro"
      ),
      change(
        "Cancella i prodotti con quantita 0.",
        prodotti,
        "DELETE FROM Prodotto WHERE quantita = 0;",
        "Prodotto"
      ),
      {
        prompt: [text("Scegli il comando. Scrivi solo la prima parola.")],
        steps: [
          askWord("Tolgo il socio 5 dalla tabella.", "DELETE"),
          askWord("Svuoto il telefono del socio 5. Il socio resta.", "UPDATE"),
          askWord("Elimino la tabella Socio intera.", "DROP", ["DROP TABLE"]),
        ],
      },
      change(
        "Cancella i dipendenti senza reparto.",
        dipendenti,
        "DELETE FROM Dipendente WHERE reparto IS NULL;",
        "Dipendente"
      ),
      change(
        "Cancella i soci di Arezzo nati prima del 1990.",
        soci,
        "DELETE FROM Socio WHERE citta = 'Arezzo' AND nascita < '1990-01-01';",
        "Socio"
      ),
      change(
        "Cancella i libri di Eco e quelli di Levi.",
        libri,
        "DELETE FROM Libro WHERE autore IN ('Eco', 'Levi');",
        "Libro"
      ),
      change(
        "Svuota la tabella Iscrizione. La tabella deve restare.",
        palestra,
        "DELETE FROM Iscrizione;",
        "Iscrizione"
      ),
      change(
        "Cancella le iscrizioni al corso 1 fatte dal 1 febbraio 2027 in poi.",
        palestra,
        "DELETE FROM Iscrizione WHERE id_corso = 1 AND data >= '2027-02-01';",
        "Iscrizione"
      ),
    ],
    id: DELETE,
    lesson: [
      text("DELETE cancella righe intere."),
      code("sql", "DELETE FROM Libro\nWHERE id = 3;"),
      text("Non si scrive DELETE *. Si cancella la riga, non le colonne."),
      text("Senza WHERE cancelli tutte le righe. La tabella resta, vuota."),
      text(
        "Un’abitudine utile: prova prima la condizione con SELECT. Se le righe sono giuste, scrivi DELETE."
      ),
      table(
        ["comando", "che cosa toglie"],
        [
          ["DELETE", "le righe"],
          ["DROP TABLE", "la tabella intera"],
        ]
      ),
    ],
    needs: [UPDATE],
    title: "DELETE",
    unit: UNIT,
  }),

  skill({
    contains: [
      [INSERT, 1],
      [DELETE, 1],
    ],
    example: {
      prompt: [
        text(
          "Aggiungi la classe 5C, aula 8. Poi aggiungi lo studente Elio Riva in quella classe."
        ),
      ],
      steps: [
        [
          text("Prima la classe, perché lo studente punta a lei."),
          code("sql", "INSERT INTO Classe (nome, aula)\nVALUES ('5C', 8);"),
        ],
        [
          text("Le classi erano 3, quindi la nuova ha id 4."),
          code(
            "sql",
            "INSERT INTO Studente (nome, cognome, id_classe)\nVALUES ('Elio', 'Riva', 4);"
          ),
        ],
      ],
    },
    exercises: [
      change(
        "Aggiungi la studentessa Gaia Monti nella classe 5B. Guarda la tabella Classe per trovare l’id.",
        scuola,
        "INSERT INTO Studente (nome, cognome, id_classe) VALUES ('Gaia', 'Monti', 3);",
        "Studente"
      ),
      change(
        "Ada Moretti prende 8 in Storia il 20 maggio 2027. Aggiungi il voto.",
        scuola,
        "INSERT INTO Voto (id_studente, id_materia, voto, data) VALUES (1, 3, 8, '2027-05-20');",
        "Voto"
      ),
      change(
        "La nuova istruttrice si chiama Dora. Aggiungila, poi dalle il corso di Boxe.",
        palestra,
        "INSERT INTO Istruttore (nome) VALUES ('Dora');\nUPDATE Corso SET id_istruttore = 4 WHERE titolo = 'Boxe';",
        "Istruttore",
        "Corso"
      ),
      {
        prompt: [
          text(
            "Voglio cancellare il cliente 1 del negozio. Il cliente ha degli ordini. La chiave esterna non ha ON DELETE."
          ),
        ],
        steps: [
          askWord("Il DBMS accetta? Scrivi sì o no.", "no"),
          askWord(
            "Il cliente 1 ha ordini, e gli ordini hanno righe. Da quale tabella comincio a cancellare: Cliente, Ordine o Riga?",
            "Riga"
          ),
        ],
      },
      change(
        "Cancella lo studente Aldo Costa, che ha id 6. Non ha voti.",
        scuola,
        "DELETE FROM Studente WHERE id = 6;",
        "Studente",
        "Voto"
      ),
      change(
        "Cancella il corso 3 e tutte le sue iscrizioni.",
        palestra,
        "DELETE FROM Iscrizione WHERE id_corso = 3;\nDELETE FROM Corso WHERE id = 3;",
        "Corso",
        "Iscrizione"
      ),
      change(
        "L’istruttore 2, Bruno, lascia la palestra. I suoi corsi restano, senza istruttore. Cancella Bruno.",
        palestra,
        "UPDATE Corso SET id_istruttore = NULL WHERE id_istruttore = 2;\nDELETE FROM Istruttore WHERE id = 2;",
        "Corso",
        "Istruttore"
      ),
      change(
        "Il cliente 4 fa il suo primo ordine, il 10 giugno 2027. Compra 2 pezzi di P07 e 1 di P02. Aggiungi l’ordine e le sue righe. Gli ordini finora sono 5.",
        negozio,
        "INSERT INTO Ordine (data, id_cliente) VALUES ('2027-06-10', 4);\nINSERT INTO Riga (id_ordine, codice, pezzi) VALUES (6, 'P07', 2), (6, 'P02', 1);",
        "Ordine",
        "Riga"
      ),
    ],
    id: LEGAMI,
    lesson: [
      text("Con le chiavi esterne conta l’ordine delle operazioni."),
      text(
        "Per aggiungere, parti dalla tabella a cui si punta. Prima la classe, poi lo studente."
      ),
      text(
        "Per cancellare, parti dal fondo. Prima i voti, poi lo studente, poi la classe."
      ),
      code(
        "sql",
        "DELETE FROM Voto WHERE id_studente = 2;\nDELETE FROM Studente WHERE id = 2;"
      ),
      text("Se sbagli ordine il DBMS rifiuta, e non si rompe niente."),
      text(
        "Se la chiave esterna ha ON DELETE CASCADE, basta cancellare lo studente. I voti spariscono da soli."
      ),
    ],
    needs: [DELETE, "inf.ddl.cascade"],
    title: "Modificare righe collegate",
    unit: UNIT,
  }),

  theory({
    after: [LEGAMI],
    id: PHPMYADMIN,
    items: [
      recall(
        `${PHPMYADMIN}.strumento`,
        "Come si chiama la pagina web che gestisce MySQL dentro XAMPP?",
        "phpMyAdmin"
      ),
      recall(
        `${PHPMYADMIN}.server`,
        "Come si chiama il server web di XAMPP?",
        "Apache",
        ["Apache HTTP Server"]
      ),
      recall(
        `${PHPMYADMIN}.variabile`,
        "Con quale simbolo comincia una variabile utente in MySQL?",
        "chiocciola",
        ["la chiocciola", "una chiocciola", "at"]
      ),
      explain(
        `${PHPMYADMIN}.esportare`,
        "Che cosa contiene XAMPP? Come sposti un database da un computer a un altro con phpMyAdmin?",
        "XAMPP contiene il server web Apache, il DBMS MariaDB, compatibile con MySQL, PHP e phpMyAdmin. Per spostare un database uso Esporta: ottengo un file .sql con le istruzioni CREATE e INSERT. Sull’altro computer creo un database vuoto e uso Importa.",
        [
          ["contiene", "XAMPP contiene un server web, un DBMS e PHP"],
          ["esporta", "Con Esporta si ottiene un file SQL"],
          ["importa", "Con Importa si esegue il file sull’altro computer"],
        ],
        [["istruzioni", "Il file contiene CREATE TABLE e INSERT"]]
      ),
    ],
    lesson: [
      text("XAMPP è un pacchetto che installa tutto sul tuo computer."),
      table(
        ["parte", "a che cosa serve"],
        [
          ["Apache", "il server web"],
          ["MariaDB", "il DBMS, compatibile con MySQL"],
          ["PHP", "il linguaggio delle pagine"],
          ["phpMyAdmin", "la pagina per gestire il database"],
        ]
      ),
      text(
        "In phpMyAdmin crei le tabelle con i moduli, oppure scrivi SQL nella scheda SQL."
      ),
      text(
        "Esporta crea un file .sql con le istruzioni CREATE TABLE e INSERT. Importa esegue quel file."
      ),
      text("Serve per il backup e per spostare il database."),
      text("MySQL ha anche le variabili utente. Cominciano con la chiocciola."),
      code(
        "sql",
        "SET @soglia = 50;\nSELECT nome FROM Prodotto\nWHERE prezzo > @soglia;"
      ),
    ],
    title: "XAMPP e phpMyAdmin: importare ed esportare",
    unit: UNIT,
  }),
];
