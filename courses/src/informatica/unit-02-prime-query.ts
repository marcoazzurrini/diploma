import {
  askNumber,
  askWord,
  code,
  queryExercise,
  skill,
  table,
  text,
} from "./build.ts";
import { dipendenti, libri, prodotti, soci } from "./databases.ts";

/**
 * Unit 2: queries on one table. It comes before database design, because
 * reading a real table makes rows, columns and keys easy to picture.
 */

const UNIT = "Prime query in SQL";

const TABELLA = "inf.sel.tabella";
const SELECT = "inf.sel.select";
const WHERE = "inf.sel.where";
const AND_OR = "inf.sel.and-or";
const IN_BETWEEN = "inf.sel.in-between";
const LIKE = "inf.sel.like";
const NULL = "inf.sel.null";
const DISTINCT = "inf.sel.distinct";
const ORDER = "inf.sel.order";
const CALCOLI = "inf.sel.calcoli";
const DATE = "inf.sel.date";

const RIGHE_COLONNE = "inf.sel.tabella.righe-colonne";

const ascending = { ordered: true };

/** A small table to read by eye. */
const citta = table(
  ["id", "nome", "regione", "abitanti"],
  [
    [1, "Arezzo", "Toscana", 97_000],
    [2, "Perugia", "Umbria", 162_000],
    [3, "Siena", "Toscana", 53_000],
    [4, "Rimini", "Emilia-Romagna", 150_000],
  ],
  "Citta"
);

const film = table(
  ["codice", "titolo", "genere", "durata", "sala"],
  [
    ["F1", "Notte fonda", "giallo", 110, 2],
    ["F2", "La gita", "comico", 95, 1],
    ["F3", "Il faro", "drammatico", 130, null],
  ],
  "Film"
);

const auto = table(
  ["targa", "marca", "colore", "posti"],
  [
    ["AA111", "Fiat", "rosso", 5],
    ["BB222", "Fiat", "bianco", 4],
    ["CC333", "Ford", "bianco", 5],
    ["DD444", "Opel", "nero", 7],
    ["EE555", "Ford", "rosso", 5],
  ],
  "Auto"
);

export const primeQuery = [
  skill({
    after: ["inf.db.funzioni"],
    example: {
      prompt: [film, text("Quante righe e quante colonne ha la tabella Film?")],
      steps: [
        [
          text(
            "Conto i film: sono 3. Le righe sono 3. I nomi in alto non contano."
          ),
        ],
        [
          text(
            "Conto i nomi in alto: codice, titolo, genere, durata, sala. Le colonne sono 5."
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [citta],
        steps: [askNumber("Quante righe ha la tabella?", 4)],
      },
      {
        prompt: [citta],
        steps: [
          {
            ...askNumber("Quante colonne ha la tabella?", 4),
          },
          askWord("In quale regione è Perugia?", "Umbria"),
        ],
      },
      {
        prompt: [film],
        steps: [
          askWord("Quante righe ha la tabella?", "3", ["tre"], {
            answers: ["5", "cinque"],
            id: RIGHE_COLONNE,
          }),
          askWord("Quante colonne ha la tabella?", "5", ["cinque"], {
            answers: ["3", "tre"],
            id: RIGHE_COLONNE,
          }),
        ],
      },
      {
        prompt: [film],
        steps: [
          askWord("Quale valore ha la colonna genere nella riga F2?", "comico"),
          askWord("In quale colonna manca un valore?", "sala"),
        ],
      },
      {
        prompt: [auto],
        steps: [
          askWord("Quale colonna identifica ogni auto?", "targa"),
          askNumber("Quante righe hanno marca Ford?", 2),
        ],
      },
      {
        prompt: [
          auto,
          text("Aggiungi due auto e la colonna prezzo alla tabella."),
        ],
        steps: [
          askNumber("Quante righe ha adesso?", 7),
          askNumber("Quante colonne ha adesso?", 5),
        ],
      },
      {
        prompt: [
          film,
          text("Arriva un altro film di genere giallo, con codice F4."),
        ],
        steps: [
          askWord(
            "Quale colonna ha ancora un valore diverso in ogni riga per forza?",
            "codice"
          ),
          askNumber("Quante righe hanno genere giallo adesso?", 2),
        ],
      },
      {
        prompt: [
          text(
            "Una scuola tiene una tabella Alunno. Ogni alunno ha matricola, nome, cognome e classe. Gli alunni sono 600."
          ),
        ],
        steps: [
          askNumber("Quante righe ha la tabella?", 600),
          askNumber("Quante colonne ha la tabella?", 4),
          askWord("Quale colonna identifica ogni alunno?", "matricola"),
        ],
      },
    ],
    id: TABELLA,
    lesson: [
      text(
        "Un database tiene i dati in tabelle. Ecco una tabella di nome Citta."
      ),
      citta,
      text(
        "Ogni riga è una cosa. Qui ogni riga è una città. La riga si chiama anche record."
      ),
      text(
        "Ogni colonna è una caratteristica: il nome, la regione. La colonna si chiama anche campo."
      ),
      text(
        "Una colonna ha un valore diverso in ogni riga e identifica la riga. È la chiave primaria. Qui è id."
      ),
      text("Se un dato manca, la casella contiene NULL. Vuol dire: non c’è."),
    ],
    misconceptions: [
      {
        answer: "righe",
        accept: ["riga", "le righe", "record"],
        description: "Scambia le righe con le colonne",
        id: RIGHE_COLONNE,
        note: "La riga va da sinistra a destra ed è una cosa: un film, un’auto. La colonna va dall’alto in basso ed è una caratteristica, come il genere.",
        question:
          "Nel database arriva un film nuovo. Aumentano le righe o le colonne?",
      },
    ],
    title: "Leggere una tabella",
    unit: UNIT,
  }),

  skill({
    example: {
      prompt: [text("Mostra titolo e prezzo di tutti i libri.")],
      steps: [
        [
          text(
            "Le colonne che voglio sono titolo e prezzo. Vanno dopo SELECT."
          ),
          code("sql", "SELECT titolo, prezzo"),
        ],
        [
          text("La tabella è Libro. Va dopo FROM."),
          code("sql", "SELECT titolo, prezzo\nFROM Libro;"),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra il titolo di tutti i libri.",
        libri,
        "SELECT titolo FROM Libro;"
      ),
      queryExercise(
        "Mostra titolo e autore di tutti i libri.",
        libri,
        "SELECT titolo, autore FROM Libro;"
      ),
      queryExercise(
        "Mostra tutte le colonne di tutti i libri.",
        libri,
        "SELECT * FROM Libro;"
      ),
      queryExercise(
        "Mostra nome e prezzo di tutti i prodotti.",
        prodotti,
        "SELECT nome, prezzo FROM Prodotto;"
      ),
      queryExercise(
        "Mostra nome, cognome e telefono di tutti i soci.",
        soci,
        "SELECT nome, cognome, telefono FROM Socio;"
      ),
      queryExercise(
        "L’ufficio vuole un elenco dei dipendenti con nome, reparto e data di assunzione.",
        dipendenti,
        "SELECT nome, reparto, assunto FROM Dipendente;"
      ),
      queryExercise(
        "Il magazzino vuole sapere quanti pezzi restano di ogni prodotto. Mostra codice, nome e quantità.",
        prodotti,
        "SELECT codice, nome, quantita FROM Prodotto;"
      ),
      queryExercise(
        "Serve una copia completa dei dati dei soci, con ogni colonna.",
        soci,
        "SELECT * FROM Socio;"
      ),
    ],
    id: SELECT,
    lesson: [
      text("Una query è una domanda al database. Si scrive in SQL."),
      code("sql", "SELECT nome, prezzo\nFROM Prodotto;"),
      text("Dopo SELECT scrivi le colonne che vuoi, separate da virgole."),
      text("Dopo FROM scrivi la tabella."),
      text("Alla fine metti il punto e virgola."),
      text("L’asterisco vuol dire: tutte le colonne."),
      code("sql", "SELECT *\nFROM Prodotto;"),
      text(
        "Errore tipico: una virgola dopo l’ultima colonna. Prima di FROM la virgola non ci va."
      ),
    ],
    needs: [TABELLA],
    title: "Scegliere le colonne: SELECT",
    unit: UNIT,
  }),

  skill({
    contains: [[SELECT, 1]],
    example: {
      prompt: [text("Mostra titolo e anno dei libri di Levi.")],
      steps: [
        [
          text("Parto dalle colonne e dalla tabella."),
          code("sql", "SELECT titolo, anno\nFROM Libro"),
        ],
        [
          text(
            "Voglio solo le righe con autore uguale a Levi. Levi è un testo, quindi va tra apici."
          ),
          code(
            "sql",
            "SELECT titolo, anno\nFROM Libro\nWHERE autore = 'Levi';"
          ),
          table(
            ["titolo", "anno"],
            [
              ["Se questo è un uomo", 1947],
              ["La tregua", 1963],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra il titolo dei libri di Calvino.",
        libri,
        "SELECT titolo FROM Libro WHERE autore = 'Calvino';"
      ),
      queryExercise(
        "Mostra titolo e prezzo dei libri che costano 13 euro.",
        libri,
        "SELECT titolo, prezzo FROM Libro WHERE prezzo = 13;"
      ),
      queryExercise(
        "Mostra il titolo dei libri con più di 400 pagine.",
        libri,
        "SELECT titolo FROM Libro WHERE pagine > 400;"
      ),
      queryExercise(
        "Mostra nome e prezzo dei prodotti che costano 60 euro o meno.",
        prodotti,
        "SELECT nome, prezzo FROM Prodotto WHERE prezzo <= 60;"
      ),
      queryExercise(
        "Mostra il nome dei prodotti esauriti, cioè con quantità zero.",
        prodotti,
        "SELECT nome FROM Prodotto WHERE quantita = 0;"
      ),
      queryExercise(
        "Mostra titolo e genere dei libri che non sono romanzi.",
        libri,
        "SELECT titolo, genere FROM Libro WHERE genere <> 'romanzo';"
      ),
      queryExercise(
        "Mostra titolo e autore dei libri usciti prima del 1960.",
        libri,
        "SELECT titolo, autore FROM Libro WHERE anno < 1960;"
      ),
      queryExercise(
        "Mostra nome e stipendio dei dipendenti che guadagnano almeno 1900 euro.",
        dipendenti,
        "SELECT nome, stipendio FROM Dipendente WHERE stipendio >= 1900;"
      ),
    ],
    id: WHERE,
    lesson: [
      text("WHERE tiene solo le righe che rispettano una condizione."),
      code("sql", "SELECT nome, prezzo\nFROM Prodotto\nWHERE prezzo > 100;"),
      table(
        ["nome", "prezzo"],
        [
          ["Monitor", 180],
          ["Sedia", 120],
        ]
      ),
      text("I confronti sono sei."),
      table(
        ["segno", "significato"],
        [
          ["=", "uguale"],
          ["<>", "diverso"],
          ["<", "minore"],
          ["<=", "minore o uguale"],
          [">", "maggiore"],
          [">=", "maggiore o uguale"],
        ]
      ),
      text("Il testo va tra apici: 'audio'. I numeri si scrivono senza apici."),
      text("«Almeno 10» vuol dire 10 o più: il segno è >=."),
    ],
    needs: [SELECT],
    title: "Filtrare le righe: WHERE",
    unit: UNIT,
  }),

  skill({
    contains: [[WHERE, 1]],
    example: {
      prompt: [
        text(
          "Mostra il nome dei prodotti audio o casa che costano meno di 50 euro."
        ),
      ],
      steps: [
        [
          text("La categoria può essere una di due: uso OR."),
          code("sql", "categoria = 'audio' OR categoria = 'casa'"),
        ],
        [
          text(
            "Il prezzo deve valere per entrambe. Metto OR tra parentesi e aggiungo AND."
          ),
          code(
            "sql",
            "SELECT nome\nFROM Prodotto\nWHERE (categoria = 'audio' OR categoria = 'casa')\n  AND prezzo < 50;"
          ),
          table(["nome"], [["Cuffie"], ["Lampada"]]),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra il titolo dei romanzi di Calvino usciti dopo il 1960.",
        libri,
        "SELECT titolo FROM Libro WHERE autore = 'Calvino' AND anno > 1960;"
      ),
      queryExercise(
        "Mostra titolo e autore dei libri di Eco o di Svevo.",
        libri,
        "SELECT titolo, autore FROM Libro WHERE autore = 'Eco' OR autore = 'Svevo';"
      ),
      queryExercise(
        "Mostra il nome dei prodotti audio disponibili, cioè con quantità maggiore di zero.",
        prodotti,
        "SELECT nome FROM Prodotto WHERE categoria = 'audio' AND quantita > 0;"
      ),
      queryExercise(
        "Mostra nome e cognome dei soci che non abitano né ad Arezzo né a Firenze.",
        soci,
        "SELECT nome, cognome FROM Socio WHERE citta <> 'Arezzo' AND citta <> 'Firenze';"
      ),
      queryExercise(
        "Mostra titolo e prezzo dei libri gialli che costano meno di 15 euro.",
        libri,
        "SELECT titolo, prezzo FROM Libro WHERE genere = 'giallo' AND prezzo < 15;"
      ),
      queryExercise(
        "Mostra il titolo dei libri gialli o di memoria con più di 200 pagine.",
        libri,
        "SELECT titolo FROM Libro WHERE (genere = 'giallo' OR genere = 'memoria') AND pagine > 200;"
      ),
      queryExercise(
        "Mostra nome e reparto dei dipendenti del reparto vendite o acquisti che guadagnano più di 1600 euro.",
        dipendenti,
        "SELECT nome, reparto FROM Dipendente WHERE (reparto = 'vendite' OR reparto = 'acquisti') AND stipendio > 1600;"
      ),
      queryExercise(
        "Mostra il nome dei prodotti da riordinare. Sono quelli con meno di 10 pezzi, tranne i prodotti per la casa.",
        prodotti,
        "SELECT nome FROM Prodotto WHERE quantita < 10 AND categoria <> 'casa';"
      ),
    ],
    id: AND_OR,
    lesson: [
      text("AND vuole che tutte le condizioni siano vere."),
      code("sql", "WHERE categoria = 'audio' AND prezzo < 70"),
      text("OR si accontenta di una condizione vera."),
      code("sql", "WHERE categoria = 'audio' OR categoria = 'casa'"),
      text("NOT rovescia una condizione."),
      code("sql", "WHERE NOT categoria = 'audio'"),
      text(
        "SQL calcola AND prima di OR. Se li usi insieme, metti le parentesi attorno a OR."
      ),
      text(
        "Attenzione alla lingua. «I prodotti audio e casa» in SQL è un OR. Nessun prodotto ha due categorie insieme."
      ),
    ],
    needs: [WHERE],
    title: "Più condizioni: AND, OR, NOT",
    unit: UNIT,
  }),

  skill({
    contains: [
      [WHERE, 1],
      [AND_OR, 0.3],
    ],
    example: {
      prompt: [
        text("Mostra titolo e anno dei libri di Levi o Eco, dal 1960 al 1980."),
      ],
      steps: [
        [
          text("Gli autori ammessi sono un elenco: uso IN."),
          code("sql", "autore IN ('Levi', 'Eco')"),
        ],
        [
          text("Gli anni sono un intervallo con gli estremi: uso BETWEEN."),
          code(
            "sql",
            "SELECT titolo, anno\nFROM Libro\nWHERE autore IN ('Levi', 'Eco')\n  AND anno BETWEEN 1960 AND 1980;"
          ),
          table(
            ["titolo", "anno"],
            [
              ["Il nome della rosa", 1980],
              ["La tregua", 1963],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra nome e cognome dei soci di Arezzo, Siena o Montevarchi.",
        soci,
        "SELECT nome, cognome FROM Socio WHERE citta IN ('Arezzo', 'Siena', 'Montevarchi');"
      ),
      queryExercise(
        "Mostra titolo e prezzo dei libri che costano da 12 a 13 euro, estremi compresi.",
        libri,
        "SELECT titolo, prezzo FROM Libro WHERE prezzo BETWEEN 12 AND 13;"
      ),
      queryExercise(
        "Mostra il titolo dei libri di Svevo, Levi o Sciascia.",
        libri,
        "SELECT titolo FROM Libro WHERE autore IN ('Svevo', 'Levi', 'Sciascia');"
      ),
      queryExercise(
        "Mostra nome e quantità dei prodotti con un numero di pezzi da 5 a 20, estremi compresi.",
        prodotti,
        "SELECT nome, quantita FROM Prodotto WHERE quantita BETWEEN 5 AND 20;"
      ),
      queryExercise(
        "Mostra nome e cognome dei soci che non abitano ad Arezzo, Siena o Firenze. Usa un elenco.",
        soci,
        "SELECT nome, cognome FROM Socio WHERE citta NOT IN ('Arezzo', 'Siena', 'Firenze');"
      ),
      queryExercise(
        "Mostra nome e prezzo dei prodotti audio che costano da 50 a 100 euro.",
        prodotti,
        "SELECT nome, prezzo FROM Prodotto WHERE categoria = 'audio' AND prezzo BETWEEN 50 AND 100;"
      ),
      queryExercise(
        "Mostra titolo e anno dei libri usciti fuori dal periodo 1950-1975.",
        libri,
        "SELECT titolo, anno FROM Libro WHERE anno NOT BETWEEN 1950 AND 1975;"
      ),
      queryExercise(
        "Mostra nome, reparto e stipendio dei dipendenti dei reparti vendite, acquisti o tecnico che guadagnano da 1700 a 2200 euro.",
        dipendenti,
        "SELECT nome, reparto, stipendio FROM Dipendente WHERE reparto IN ('vendite', 'acquisti', 'tecnico') AND stipendio BETWEEN 1700 AND 2200;"
      ),
    ],
    id: IN_BETWEEN,
    lesson: [
      text("IN controlla se un valore sta in un elenco. Sostituisce tanti OR."),
      code("sql", "WHERE categoria IN ('audio', 'casa')"),
      text("BETWEEN controlla se un valore sta in un intervallo."),
      code("sql", "WHERE prezzo BETWEEN 30 AND 60"),
      text("I due estremi sono compresi: 30 e 60 vanno bene."),
      text("Scrivi prima il valore piccolo e poi il grande."),
      text("NOT li rovescia: NOT IN, NOT BETWEEN."),
    ],
    needs: [AND_OR],
    title: "Elenchi e intervalli: IN e BETWEEN",
    unit: UNIT,
  }),

  skill({
    contains: [[WHERE, 1]],
    example: {
      prompt: [
        text("Mostra nome e cognome dei soci con cognome che inizia per Ros."),
      ],
      steps: [
        [
          text("Dopo Ros può esserci qualsiasi testo: metto % in fondo."),
          code("sql", "cognome LIKE 'Ros%'"),
        ],
        [
          text("Scrivo la query completa."),
          code(
            "sql",
            "SELECT nome, cognome\nFROM Socio\nWHERE cognome LIKE 'Ros%';"
          ),
          table(
            ["nome", "cognome"],
            [
              ["Anna", "Rossi"],
              ["Dario", "Rossini"],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra il titolo dei libri che iniziano con «Il ».",
        libri,
        "SELECT titolo FROM Libro WHERE titolo LIKE 'Il %';"
      ),
      queryExercise(
        "Mostra il nome dei prodotti che finiscono con la lettera a.",
        prodotti,
        "SELECT nome FROM Prodotto WHERE nome LIKE '%a';"
      ),
      queryExercise(
        "Mostra il titolo dei libri che contengono la parola «nome».",
        libri,
        "SELECT titolo FROM Libro WHERE titolo LIKE '%nome%';"
      ),
      queryExercise(
        "Mostra nome e telefono dei soci con il numero che inizia per 055.",
        soci,
        "SELECT nome, telefono FROM Socio WHERE telefono LIKE '055%';"
      ),
      queryExercise(
        "Mostra il nome dei soci con un nome di quattro lettere che finisce per «a».",
        soci,
        "SELECT nome FROM Socio WHERE nome LIKE '___a';"
      ),
      queryExercise(
        "Mostra nome e cognome dei soci con cognome che contiene «ni» oppure «ll».",
        soci,
        "SELECT nome, cognome FROM Socio WHERE cognome LIKE '%ni%' OR cognome LIKE '%ll%';"
      ),
      queryExercise(
        "Mostra il titolo dei libri che non iniziano con «La ».",
        libri,
        "SELECT titolo FROM Libro WHERE titolo NOT LIKE 'La %';"
      ),
      queryExercise(
        "Una pagina web cerca i prodotti. L’utente scrive «mo» e vuole spendere meno di 100 euro. Mostra nome e prezzo dei prodotti che contengono quel testo.",
        prodotti,
        "SELECT nome, prezzo FROM Prodotto WHERE nome LIKE '%mo%' AND prezzo < 100;"
      ),
    ],
    id: LIKE,
    lesson: [
      text("LIKE cerca un pezzo di testo. Usa due simboli speciali."),
      table(
        ["simbolo", "significato"],
        [
          ["%", "qualsiasi testo, anche vuoto"],
          ["_", "una lettera sola"],
        ]
      ),
      table(
        ["condizione", "trova i nomi che"],
        [
          ["nome LIKE 'M%'", "iniziano per M"],
          ["nome LIKE '%o'", "finiscono per o"],
          ["nome LIKE '%ta%'", "contengono ta"],
        ]
      ),
      text(
        "Maiuscole e minuscole per MySQL sono uguali: 'm%' trova anche Mouse."
      ),
      text("Errore tipico: usare = con il simbolo %. Con % serve LIKE."),
    ],
    needs: [WHERE],
    title: "Cercare nel testo: LIKE",
    unit: UNIT,
  }),

  skill({
    contains: [[WHERE, 1]],
    example: {
      prompt: [text("Mostra nome e cognome dei soci senza telefono.")],
      steps: [
        [
          text("Senza telefono vuol dire che telefono è NULL."),
          code("sql", "telefono IS NULL"),
        ],
        [
          text("Scrivo la query completa."),
          code(
            "sql",
            "SELECT nome, cognome\nFROM Socio\nWHERE telefono IS NULL;"
          ),
          table(
            ["nome", "cognome"],
            [
              ["Marta", "Bianchi"],
              ["Paolo", "Verdi"],
              ["Elena", "Conti"],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra il nome dei dipendenti senza premio.",
        dipendenti,
        "SELECT nome FROM Dipendente WHERE premio IS NULL;"
      ),
      queryExercise(
        "Mostra nome e telefono dei soci che hanno un telefono.",
        soci,
        "SELECT nome, telefono FROM Socio WHERE telefono IS NOT NULL;"
      ),
      queryExercise(
        "Mostra il nome dei dipendenti che non hanno un reparto.",
        dipendenti,
        "SELECT nome FROM Dipendente WHERE reparto IS NULL;"
      ),
      queryExercise(
        "Mostra nome e cognome dei soci di Arezzo senza telefono.",
        soci,
        "SELECT nome, cognome FROM Socio WHERE citta = 'Arezzo' AND telefono IS NULL;"
      ),
      queryExercise(
        "Mostra nome e premio dei dipendenti del reparto vendite che hanno un premio.",
        dipendenti,
        "SELECT nome, premio FROM Dipendente WHERE reparto = 'vendite' AND premio IS NOT NULL;"
      ),
      queryExercise(
        "Mostra il nome dei dipendenti con un premio minore di 200 euro oppure senza premio.",
        dipendenti,
        "SELECT nome FROM Dipendente WHERE premio < 200 OR premio IS NULL;"
      ),
      queryExercise(
        "Mostra il nome dei dipendenti che non sono del reparto tecnico. Compreso chi non ha un reparto.",
        dipendenti,
        "SELECT nome FROM Dipendente WHERE reparto <> 'tecnico' OR reparto IS NULL;"
      ),
      queryExercise(
        "Controlla i dati. Mostra il nome dei dipendenti a cui manca il reparto o il premio.",
        dipendenti,
        "SELECT nome FROM Dipendente WHERE reparto IS NULL OR premio IS NULL;"
      ),
    ],
    id: NULL,
    lesson: [
      text(
        "NULL vuol dire che il dato manca. Non è zero e non è un testo vuoto."
      ),
      text("Per trovare i NULL scrivi IS NULL."),
      code("sql", "WHERE telefono IS NULL"),
      text("Per trovare chi il dato ce l’ha, scrivi IS NOT NULL."),
      code("sql", "WHERE telefono IS NOT NULL"),
      text("Non scrivere = NULL. Non dà errore, ma non trova mai niente."),
      text(
        "Un confronto con NULL non è mai vero. Per questo reparto <> 'tecnico' salta chi non ha un reparto."
      ),
    ],
    needs: [AND_OR],
    title: "I valori mancanti: IS NULL",
    unit: UNIT,
  }),

  skill({
    contains: [[SELECT, 1]],
    example: {
      prompt: [
        text("In quali città abitano i soci? Mostra ogni città una volta."),
      ],
      steps: [
        [
          text("Senza DISTINCT Arezzo uscirebbe tre volte."),
          code("sql", "SELECT citta\nFROM Socio;"),
        ],
        [
          text("Aggiungo DISTINCT subito dopo SELECT."),
          code("sql", "SELECT DISTINCT citta\nFROM Socio;"),
          table(
            ["citta"],
            [["Arezzo"], ["Firenze"], ["Siena"], ["Montevarchi"]]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra i generi dei libri, ognuno una volta sola.",
        libri,
        "SELECT DISTINCT genere FROM Libro;"
      ),
      queryExercise(
        "Mostra gli autori dei libri, senza ripetizioni.",
        libri,
        "SELECT DISTINCT autore FROM Libro;"
      ),
      queryExercise(
        "Mostra le categorie dei prodotti, ognuna una volta sola.",
        prodotti,
        "SELECT DISTINCT categoria FROM Prodotto;"
      ),
      queryExercise(
        "Mostra, senza ripetizioni, le categorie che hanno almeno un prodotto esaurito.",
        prodotti,
        "SELECT DISTINCT categoria FROM Prodotto WHERE quantita = 0;"
      ),
      queryExercise(
        "Mostra ogni coppia di autore e genere, senza ripetizioni.",
        libri,
        "SELECT DISTINCT autore, genere FROM Libro;"
      ),
      queryExercise(
        "Mostra, senza ripetizioni, gli autori che hanno scritto un libro di più di 250 pagine.",
        libri,
        "SELECT DISTINCT autore FROM Libro WHERE pagine > 250;"
      ),
      queryExercise(
        "Mostra i reparti che compaiono tra i dipendenti, una volta sola. Salta chi non ha un reparto.",
        dipendenti,
        "SELECT DISTINCT reparto FROM Dipendente WHERE reparto IS NOT NULL;"
      ),
      queryExercise(
        "Mostra, senza ripetizioni, le città dei soci che hanno un telefono.",
        soci,
        "SELECT DISTINCT citta FROM Socio WHERE telefono IS NOT NULL;"
      ),
    ],
    id: DISTINCT,
    lesson: [
      text(
        "Una query può dare righe uguali. DISTINCT le mostra una volta sola."
      ),
      code("sql", "SELECT DISTINCT categoria\nFROM Prodotto;"),
      table(["categoria"], [["computer"], ["audio"], ["casa"]]),
      text("DISTINCT si scrive una volta, subito dopo SELECT."),
      text(
        "Con due colonne guarda la coppia. Toglie una riga solo se tutti e due i valori sono uguali."
      ),
    ],
    needs: [WHERE],
    title: "Togliere i doppioni: DISTINCT",
    unit: UNIT,
  }),

  skill({
    contains: [[WHERE, 0.5]],
    example: {
      prompt: [text("Mostra nome e prezzo dei due prodotti audio più cari.")],
      steps: [
        [
          text("Filtro i prodotti audio."),
          code(
            "sql",
            "SELECT nome, prezzo\nFROM Prodotto\nWHERE categoria = 'audio'"
          ),
        ],
        [
          text(
            "I più cari stanno in alto se ordino dal prezzo grande al piccolo. Poi ne tengo due."
          ),
          code(
            "sql",
            "SELECT nome, prezzo\nFROM Prodotto\nWHERE categoria = 'audio'\nORDER BY prezzo DESC\nLIMIT 2;"
          ),
          table(
            ["nome", "prezzo"],
            [
              ["Cassa", 80],
              ["Microfono", 60],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra titolo e anno dei libri, dal più vecchio al più nuovo.",
        libri,
        "SELECT titolo, anno FROM Libro ORDER BY anno;",
        ascending
      ),
      queryExercise(
        "Mostra cognome e nome dei soci, in ordine alfabetico di cognome.",
        soci,
        "SELECT cognome, nome FROM Socio ORDER BY cognome;",
        ascending
      ),
      queryExercise(
        "Mostra nome e prezzo dei prodotti, dal più caro al meno caro.",
        prodotti,
        "SELECT nome, prezzo FROM Prodotto ORDER BY prezzo DESC;",
        ascending
      ),
      queryExercise(
        "Mostra titolo e pagine dei tre libri più lunghi, dal più lungo.",
        libri,
        "SELECT titolo, pagine FROM Libro ORDER BY pagine DESC LIMIT 3;",
        ascending
      ),
      queryExercise(
        "Mostra autore, titolo e anno dei libri. Ordina per autore e poi, per lo stesso autore, dal libro più vecchio.",
        libri,
        "SELECT autore, titolo, anno FROM Libro ORDER BY autore, anno;",
        ascending
      ),
      queryExercise(
        "Mostra nome e stipendio dei dipendenti del reparto tecnico, dallo stipendio più alto.",
        dipendenti,
        "SELECT nome, stipendio FROM Dipendente WHERE reparto = 'tecnico' ORDER BY stipendio DESC;",
        ascending
      ),
      queryExercise(
        "Mostra nome e prezzo del prodotto meno caro tra quelli disponibili.",
        prodotti,
        "SELECT nome, prezzo FROM Prodotto WHERE quantita > 0 ORDER BY prezzo LIMIT 1;",
        ascending
      ),
      queryExercise(
        "Mostra categoria, nome e prezzo dei prodotti. Ordina per categoria dalla A alla Z. Dentro la categoria, metti prima i più cari.",
        prodotti,
        "SELECT categoria, nome, prezzo FROM Prodotto ORDER BY categoria, prezzo DESC;",
        ascending
      ),
    ],
    id: ORDER,
    lesson: [
      text("ORDER BY mette le righe in ordine. Si scrive dopo WHERE."),
      code("sql", "SELECT nome, prezzo\nFROM Prodotto\nORDER BY prezzo;"),
      text("Va dal piccolo al grande. DESC rovescia: dal grande al piccolo."),
      code("sql", "ORDER BY prezzo DESC"),
      text(
        "Puoi dare due colonne. La seconda conta solo quando la prima è uguale."
      ),
      code("sql", "ORDER BY cognome, nome"),
      text("LIMIT tiene solo le prime righe. Si scrive per ultimo."),
      code("sql", "ORDER BY prezzo DESC\nLIMIT 3"),
      text("Senza ORDER BY l’ordine delle righe non è garantito."),
    ],
    needs: [WHERE],
    title: "Ordinare: ORDER BY e LIMIT",
    unit: UNIT,
  }),

  skill({
    contains: [[SELECT, 1]],
    example: {
      prompt: [
        text(
          "Quanto vale la merce di ogni prodotto audio? Mostra nome e valore."
        ),
      ],
      steps: [
        [
          text("Il valore è il prezzo per i pezzi. Gli do un nome con AS."),
          code("sql", "prezzo * quantita AS valore"),
        ],
        [
          text("Scrivo la query completa."),
          code(
            "sql",
            "SELECT nome, prezzo * quantita AS valore\nFROM Prodotto\nWHERE categoria = 'audio';"
          ),
          table(
            ["nome", "valore"],
            [
              ["Cuffie", 0],
              ["Microfono", 480],
              ["Cassa", 240],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra nome e stipendio annuo dei dipendenti. Lo stipendio annuo è lo stipendio per 13.",
        dipendenti,
        "SELECT nome, stipendio * 13 AS annuo FROM Dipendente;"
      ),
      queryExercise(
        "Mostra nome e prezzo scontato dei prodotti. Lo sconto è di 5 euro per tutti.",
        prodotti,
        "SELECT nome, prezzo - 5 AS scontato FROM Prodotto;"
      ),
      queryExercise(
        "Mostra nome e valore della merce di ogni prodotto. Il valore è il prezzo per la quantità.",
        prodotti,
        "SELECT nome, prezzo * quantita AS valore FROM Prodotto;"
      ),
      queryExercise(
        "Mostra nome e prezzo con IVA dei prodotti. Il prezzo con IVA è il prezzo per 1.22.",
        prodotti,
        "SELECT nome, prezzo * 1.22 AS prezzo_ivato FROM Prodotto;"
      ),
      queryExercise(
        "Mostra in una colonna sola il nome, uno spazio e il cognome dei soci.",
        soci,
        "SELECT CONCAT(nome, ' ', cognome) AS socio FROM Socio;"
      ),
      queryExercise(
        "Mostra nome e guadagno dei dipendenti che hanno un premio. Il guadagno è lo stipendio più il premio.",
        dipendenti,
        "SELECT nome, stipendio + premio AS guadagno FROM Dipendente WHERE premio IS NOT NULL;"
      ),
      queryExercise(
        "Mostra titolo e costo per pagina dei libri, arrotondato a due decimali. Il costo per pagina è il prezzo diviso le pagine.",
        libri,
        "SELECT titolo, ROUND(prezzo / pagine, 2) AS costo_pagina FROM Libro;"
      ),
      queryExercise(
        "Mostra nome e valore della merce dei prodotti. Il valore è il prezzo per la quantità. Metti prima i valori più alti e tieni i primi tre.",
        prodotti,
        "SELECT nome, prezzo * quantita AS valore FROM Prodotto ORDER BY valore DESC LIMIT 3;",
        ascending
      ),
    ],
    id: CALCOLI,
    lesson: [
      text("Dopo SELECT puoi scrivere un calcolo. Si fa riga per riga."),
      code("sql", "SELECT nome, prezzo * 2 AS doppio\nFROM Prodotto;"),
      text("AS dà un nome alla colonna nuova. Quel nome si chiama alias."),
      text("I segni sono + - * e /. I decimali vogliono il punto: 1.22."),
      text("Due funzioni utili:"),
      table(
        ["funzione", "che cosa fa"],
        [
          ["ROUND(x, 2)", "arrotonda a due decimali"],
          ["CONCAT(a, b)", "unisce due testi"],
        ]
      ),
      text("Un calcolo con NULL dà NULL: 1500 + NULL non fa 1500."),
    ],
    needs: [ORDER, NULL],
    title: "Colonne calcolate e AS",
    unit: UNIT,
  }),

  skill({
    contains: [
      [WHERE, 1],
      [CALCOLI, 0.3],
    ],
    example: {
      prompt: [text("Mostra nome e data di nascita dei soci nati nel 1998.")],
      steps: [
        [
          text("Dalla data mi serve solo l’anno: uso YEAR."),
          code("sql", "YEAR(nascita) = 1998"),
        ],
        [
          text("Scrivo la query completa."),
          code(
            "sql",
            "SELECT nome, nascita\nFROM Socio\nWHERE YEAR(nascita) = 1998;"
          ),
          table(
            ["nome", "nascita"],
            [
              ["Anna", "1998-03-12"],
              ["Sara", "1998-09-08"],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra nome e data di nascita dei soci nati dopo il 31 dicembre 1999.",
        soci,
        "SELECT nome, nascita FROM Socio WHERE nascita > '1999-12-31';"
      ),
      queryExercise(
        "Mostra nome e data di assunzione dei dipendenti assunti prima del primo gennaio 2016.",
        dipendenti,
        "SELECT nome, assunto FROM Dipendente WHERE assunto < '2016-01-01';"
      ),
      queryExercise(
        "Mostra il nome dei dipendenti assunti nel 2021.",
        dipendenti,
        "SELECT nome FROM Dipendente WHERE YEAR(assunto) = 2021;"
      ),
      queryExercise(
        "Mostra nome e cognome dei soci nati a settembre, di qualsiasi anno.",
        soci,
        "SELECT nome, cognome FROM Socio WHERE MONTH(nascita) = 9;"
      ),
      queryExercise(
        "Mostra nome e anno di nascita dei soci.",
        soci,
        "SELECT nome, YEAR(nascita) AS anno FROM Socio;"
      ),
      queryExercise(
        "Mostra nome e data di assunzione dei dipendenti assunti dal 2015 al 2019 compresi.",
        dipendenti,
        "SELECT nome, assunto FROM Dipendente WHERE YEAR(assunto) BETWEEN 2015 AND 2019;"
      ),
      queryExercise(
        "Mostra nome e cognome del socio più giovane.",
        soci,
        "SELECT nome, cognome FROM Socio ORDER BY nascita DESC LIMIT 1;",
        ascending
      ),
      queryExercise(
        "Mostra nome ed età dei soci in anni compiuti, a oggi.",
        soci,
        "SELECT nome, TIMESTAMPDIFF(YEAR, nascita, CURDATE()) AS eta FROM Socio;"
      ),
    ],
    id: DATE,
    lesson: [
      text(
        "Una data si scrive tra apici: anno, mese, giorno. Il 5 marzo 2027 è '2027-03-05'."
      ),
      text("Le date si confrontano. Una data più recente è maggiore."),
      code("sql", "WHERE assunto > '2020-12-31'"),
      table(
        ["funzione", "che cosa dà"],
        [
          ["YEAR(data)", "l’anno"],
          ["MONTH(data)", "il mese, da 1 a 12"],
          ["CURDATE()", "la data di oggi"],
        ]
      ),
      text("Per gli anni compiuti tra due date si usa questa funzione:"),
      code("sql", "TIMESTAMPDIFF(YEAR, nascita, CURDATE())"),
      text("Negli esercizi oggi è sempre il 16 giugno 2027."),
    ],
    needs: [CALCOLI],
    title: "Lavorare con le date",
    unit: UNIT,
  }),
];
