import {
  askNumber,
  askWord,
  code,
  explain,
  queryExercise,
  recall,
  skill,
  table,
  text,
  theory,
} from "./build.ts";
import {
  azienda,
  dipendenti,
  libri,
  negozio,
  palestra,
  prodotti,
  scuola,
  soci,
} from "./databases.ts";

/**
 * Unit 8: counting and grouping. Grouping is split in small steps, because
 * HAVING, the first of a ranking and the zeros are separate difficulties.
 */

const UNIT = "Contare e raggruppare";

const COUNT = "inf.agg.count";
const SOMME = "inf.agg.somme";
const NULL = "inf.agg.null";
const GROUP = "inf.agg.group";
const GROUP_JOIN = "inf.agg.group-join";
const HAVING = "inf.agg.having";
const WHERE_HAVING = "inf.agg.where-having";
const PRIMO = "inf.agg.primo";
const ZERO = "inf.agg.zero";
const TEORIA = "inf.agg.teoria";

const ordered = { ordered: true };

export const raggruppamenti = [
  skill({
    contains: [["inf.sel.where", 1]],
    example: {
      prompt: [text("Quanti soci abitano ad Arezzo?")],
      steps: [
        [
          text("Filtro i soci di Arezzo con WHERE."),
          code("sql", "FROM Socio\nWHERE citta = 'Arezzo'"),
        ],
        [
          text("Conto le righe rimaste."),
          code(
            "sql",
            "SELECT COUNT(*) AS quanti\nFROM Socio\nWHERE citta = 'Arezzo';"
          ),
          table(["quanti"], [[3]]),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Quanti libri ci sono?",
        libri,
        "SELECT COUNT(*) FROM Libro;"
      ),
      queryExercise(
        "Quanti libri di genere giallo ci sono?",
        libri,
        "SELECT COUNT(*) FROM Libro WHERE genere = 'giallo';"
      ),
      queryExercise(
        "Quanti prodotti costano più di 50 euro?",
        prodotti,
        "SELECT COUNT(*) FROM Prodotto WHERE prezzo > 50;"
      ),
      queryExercise(
        "Quanti autori diversi ci sono? Conta ogni autore una volta sola.",
        libri,
        "SELECT COUNT(DISTINCT autore) FROM Libro;"
      ),
      queryExercise(
        "Quanti soci sono nati nel 1998?",
        soci,
        "SELECT COUNT(*) FROM Socio WHERE nascita BETWEEN '1998-01-01' AND '1998-12-31';"
      ),
      queryExercise(
        "Quante iscrizioni hanno i corsi del lunedì, in tutto?",
        palestra,
        "SELECT COUNT(*) FROM Iscrizione i JOIN Corso c ON i.id_corso = c.id WHERE c.giorno = 'lunedì';"
      ),
      queryExercise(
        "Quanti clienti diversi hanno fatto almeno un ordine?",
        negozio,
        "SELECT COUNT(DISTINCT id_cliente) FROM Ordine;"
      ),
    ],
    id: COUNT,
    lesson: [
      text("COUNT(*) conta le righe del risultato."),
      code("sql", "SELECT COUNT(*) AS quanti\nFROM Socio;"),
      table(["quanti"], [[7]]),
      text("Esce una riga sola, con un numero."),
      text("Con WHERE conti solo le righe che ti interessano."),
      text("Per contare i valori diversi scrivi DISTINCT dentro la parentesi."),
      code("sql", "SELECT COUNT(DISTINCT citta) AS quante\nFROM Socio;"),
      table(["quante"], [[4]]),
    ],
    needs: ["inf.join.filtri"],
    title: "Contare le righe: COUNT",
    unit: UNIT,
  }),

  skill({
    contains: [[COUNT, 0.5]],
    example: {
      prompt: [
        text("Qual è lo stipendio medio del reparto tecnico? E il più alto?"),
      ],
      steps: [
        [
          text("Media: AVG. Più alto: MAX."),
          code("sql", "AVG(stipendio), MAX(stipendio)"),
        ],
        [
          code(
            "sql",
            "SELECT MIN(stipendio) AS minimo,\n  MAX(stipendio) AS massimo\nFROM Dipendente\nWHERE reparto = 'tecnico';"
          ),
          table(["minimo", "massimo"], [[1900, 2600]]),
          text("Per la media cambio la funzione: AVG(stipendio) dà 2233,33."),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Quante pagine hanno tutti i libri insieme?",
        libri,
        "SELECT SUM(pagine) FROM Libro;"
      ),
      queryExercise(
        "Qual è il prezzo più basso tra i prodotti?",
        prodotti,
        "SELECT MIN(prezzo) FROM Prodotto;"
      ),
      queryExercise(
        "Qual è il prezzo medio dei libri di Calvino?",
        libri,
        "SELECT AVG(prezzo) FROM Libro WHERE autore = 'Calvino';"
      ),
      queryExercise(
        "Mostra in una riga sola l’anno del libro più vecchio e quello del più nuovo.",
        libri,
        "SELECT MIN(anno), MAX(anno) FROM Libro;"
      ),
      queryExercise(
        "Quanto vale tutto il magazzino? Ogni prodotto vale prezzo per quantita.",
        prodotti,
        "SELECT SUM(prezzo * quantita) FROM Prodotto;"
      ),
      queryExercise(
        "Qual è la media dei voti in Matematica?",
        scuola,
        "SELECT AVG(v.voto) FROM Voto v JOIN Materia m ON v.id_materia = m.id WHERE m.nome = 'Matematica';"
      ),
      queryExercise(
        "Quanto ha speso in tutto lo Studio Lupi? Ogni riga d’ordine vale prezzo per pezzi.",
        negozio,
        "SELECT SUM(p.prezzo * r.pezzi) FROM Cliente c JOIN Ordine o ON o.id_cliente = c.id JOIN Riga r ON r.id_ordine = o.id JOIN Prodotto p ON r.codice = p.codice WHERE c.nome = 'Studio Lupi';"
      ),
    ],
    id: SOMME,
    lesson: [
      text("Queste funzioni riassumono una colonna in un solo valore."),
      table(
        ["funzione", "che cosa dà"],
        [
          ["SUM(prezzo)", "la somma"],
          ["AVG(prezzo)", "la media"],
          ["MIN(prezzo)", "il valore più piccolo"],
          ["MAX(prezzo)", "il valore più grande"],
        ]
      ),
      text(
        "Non confondere COUNT e SUM. COUNT conta le righe, SUM somma i valori."
      ),
      text("Dentro puoi fare un calcolo."),
      code("sql", "SELECT SUM(prezzo * quantita)\nFROM Prodotto;"),
      text("MIN e MAX funzionano anche con date e testi."),
    ],
    needs: [COUNT, "inf.sel.calcoli", "inf.join.tre"],
    title: "SUM, AVG, MIN, MAX",
    unit: UNIT,
  }),

  skill({
    contains: [[SOMME, 1]],
    example: {
      prompt: [
        text(
          "I dipendenti sono 7. Solo 4 hanno un premio. Quanti premi ci sono, e qual è la media?"
        ),
      ],
      steps: [
        [
          code(
            "sql",
            "SELECT COUNT(*) AS righe,\n  COUNT(premio) AS premi,\n  AVG(premio) AS media\nFROM Dipendente;"
          ),
          table(["righe", "premi", "media"], [[7, 4, 250]]),
        ],
        [
          text(
            "COUNT(*) conta tutti. COUNT(premio) salta i NULL. Anche la media è su 4 persone, non su 7."
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          table(
            ["nome", "punti"],
            [
              ["Ada", 10],
              ["Leo", null],
              ["Nina", 20],
              ["Ivan", null],
            ],
            "Gara"
          ),
        ],
        steps: [
          askNumber("Quanto dà COUNT(*)?", 4),
          askNumber("Quanto dà COUNT(punti)?", 2),
          askNumber("Quanto dà AVG(punti)?", 15),
        ],
      },
      queryExercise(
        "Quanti soci hanno un telefono?",
        soci,
        "SELECT COUNT(telefono) FROM Socio;"
      ),
      queryExercise(
        "Quanti dipendenti non hanno un premio?",
        dipendenti,
        "SELECT COUNT(*) FROM Dipendente WHERE premio IS NULL;"
      ),
      queryExercise(
        "Mostra in una riga sola quanti sono gli impiegati e quanti di loro hanno un capo.",
        azienda,
        "SELECT COUNT(*), COUNT(id_capo) FROM Impiegato;"
      ),
      queryExercise(
        "Mostra la media dei premi contando 0 per chi non ha un premio. Usa IFNULL(premio, 0).",
        dipendenti,
        "SELECT AVG(IFNULL(premio, 0)) FROM Dipendente;"
      ),
      queryExercise(
        "Mostra nome e guadagno totale di ogni dipendente, cioè stipendio più premio. Chi non ha un premio vede solo lo stipendio.",
        dipendenti,
        "SELECT nome, stipendio + IFNULL(premio, 0) FROM Dipendente;"
      ),
    ],
    id: NULL,
    lesson: [
      text("Le funzioni di aggregazione saltano i NULL."),
      table(
        ["scrittura", "che cosa conta"],
        [
          ["COUNT(*)", "tutte le righe"],
          ["COUNT(premio)", "le righe dove premio c’è"],
        ]
      ),
      text(
        "Anche SUM e AVG saltano i NULL. La media dei premi è solo tra chi ha un premio."
      ),
      text(
        "Se vuoi contare zero al posto di NULL, usa IFNULL. Dà il secondo valore quando il primo manca."
      ),
      code("sql", "AVG(IFNULL(premio, 0))"),
      text("Un calcolo con NULL dà NULL: 1500 + NULL non fa 1500."),
    ],
    needs: [SOMME, "inf.sel.null"],
    title: "Le funzioni di aggregazione e i NULL",
    unit: UNIT,
  }),

  skill({
    contains: [
      [COUNT, 0.5],
      [SOMME, 0.5],
    ],
    example: {
      prompt: [text("Quanti soci ci sono in ogni città?")],
      steps: [
        [
          text(
            "Le parole «in ogni» mi dicono di raggruppare. Un gruppo per città."
          ),
          code("sql", "GROUP BY citta"),
        ],
        [
          text("Mostro la città e conto le righe del gruppo."),
          code(
            "sql",
            "SELECT citta, COUNT(*) AS quanti\nFROM Socio\nGROUP BY citta;"
          ),
          table(
            ["citta", "quanti"],
            [
              ["Arezzo", 3],
              ["Firenze", 2],
              ["Montevarchi", 1],
              ["Siena", 1],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Quanti libri ci sono per ogni genere? Mostra genere e numero.",
        libri,
        "SELECT genere, COUNT(*) FROM Libro GROUP BY genere;"
      ),
      queryExercise(
        "Per ogni categoria mostra il nome della categoria e il prezzo più alto.",
        prodotti,
        "SELECT categoria, MAX(prezzo) FROM Prodotto GROUP BY categoria;"
      ),
      queryExercise(
        "Per ogni autore mostra l’autore e il totale delle pagine.",
        libri,
        "SELECT autore, SUM(pagine) FROM Libro GROUP BY autore;"
      ),
      {
        prompt: [
          table(
            ["prodotto", "negozio", "pezzi"],
            [
              ["penna", "A", 5],
              ["penna", "B", 2],
              ["gomma", "A", 1],
              ["penna", "A", 3],
            ],
            "Vendita"
          ),
          code(
            "sql",
            "SELECT prodotto, SUM(pezzi)\nFROM Vendita\nGROUP BY prodotto;"
          ),
        ],
        steps: [
          askNumber("Quante righe escono?", 2),
          askNumber("Quanti pezzi escono per penna?", 10),
        ],
      },
      queryExercise(
        "Mostra ogni reparto con lo stipendio medio. Ordina dalla media più alta.",
        dipendenti,
        "SELECT reparto, AVG(stipendio) FROM Dipendente GROUP BY reparto ORDER BY AVG(stipendio) DESC;",
        ordered
      ),
      queryExercise(
        "Quanti ordini ci sono per ogni mese? Mostra il numero del mese e quanti ordini. Usa MONTH(data).",
        negozio,
        "SELECT MONTH(data), COUNT(*) FROM Ordine GROUP BY MONTH(data);"
      ),
      {
        prompt: [
          code(
            "sql",
            "SELECT citta, nome, COUNT(*)\nFROM Socio\nGROUP BY citta;"
          ),
        ],
        steps: [
          askWord("Quale colonna di SELECT non ha senso qui?", "nome"),
          askNumber("Quanti nomi diversi ha il gruppo Arezzo?", 3),
        ],
      },
      queryExercise(
        "Conta i soci per città e per anno di nascita insieme. Mostra città, anno e numero.",
        soci,
        "SELECT citta, YEAR(nascita), COUNT(*) FROM Socio GROUP BY citta, YEAR(nascita);"
      ),
    ],
    id: GROUP,
    lesson: [
      text(
        "GROUP BY divide le righe in gruppi. Per ogni gruppo esce una riga."
      ),
      code(
        "sql",
        "SELECT genere, COUNT(*) AS quanti\nFROM Libro\nGROUP BY genere;"
      ),
      table(
        ["genere", "quanti"],
        [
          ["giallo", 2],
          ["memoria", 2],
          ["romanzo", 4],
        ]
      ),
      text("Le parole che lo chiedono: «per ogni», «in ciascun»."),
      text(
        "In SELECT metti solo due cose: le colonne del GROUP BY e le funzioni di aggregazione."
      ),
      text(
        "Un titolo qui non ha senso. Il gruppo giallo ha due titoli: quale dovrebbe uscire?"
      ),
    ],
    needs: [SOMME, "inf.sel.order", "inf.sel.date"],
    title: "GROUP BY",
    unit: UNIT,
  }),

  skill({
    contains: [
      [GROUP, 1],
      ["inf.join.tre", 0.5],
    ],
    example: {
      prompt: [text("Qual è il totale di ogni ordine?")],
      steps: [
        [
          text(
            "Il prezzo è in Prodotto, i pezzi in Riga. Unisco le due tabelle."
          ),
          code("sql", "FROM Riga r\nJOIN Prodotto p ON r.codice = p.codice"),
        ],
        [
          text("Voglio una riga per ordine. Raggruppo per id_ordine e sommo."),
          code(
            "sql",
            "SELECT r.id_ordine, SUM(p.prezzo * r.pezzi) AS totale\nFROM Riga r\nJOIN Prodotto p ON r.codice = p.codice\nGROUP BY r.id_ordine;"
          ),
          table(
            ["id_ordine", "totale"],
            [
              [1, 180],
              [2, 390],
              [3, 80],
              [4, 540],
              [5, 295],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Quanti studenti ha ogni classe? Mostra nome della classe e numero.",
        scuola,
        "SELECT c.nome, COUNT(*) FROM Classe c JOIN Studente s ON s.id_classe = c.id GROUP BY c.id, c.nome;"
      ),
      queryExercise(
        "Quanti ordini ha fatto ogni cliente con almeno un ordine? Mostra nome e numero.",
        negozio,
        "SELECT c.nome, COUNT(*) FROM Cliente c JOIN Ordine o ON o.id_cliente = c.id GROUP BY c.id, c.nome;"
      ),
      queryExercise(
        "Mostra il nome di ogni reparto e lo stipendio medio dei suoi impiegati.",
        azienda,
        "SELECT r.nome, AVG(i.stipendio) FROM Reparto r JOIN Impiegato i ON i.id_reparto = r.id GROUP BY r.id, r.nome;"
      ),
      queryExercise(
        "Mostra nome, cognome e media dei voti di ogni studente.",
        scuola,
        "SELECT s.nome, s.cognome, AVG(v.voto) FROM Studente s JOIN Voto v ON v.id_studente = s.id GROUP BY s.id, s.nome, s.cognome;"
      ),
      queryExercise(
        "Mostra il nome di ogni progetto e le ore totali di lavoro, dal progetto con più ore.",
        azienda,
        "SELECT p.nome, SUM(l.ore) FROM Progetto p JOIN Lavora l ON l.id_progetto = p.id GROUP BY p.id, p.nome ORDER BY SUM(l.ore) DESC;",
        ordered
      ),
      queryExercise(
        "Quanti iscritti ha ogni istruttore, sommando i suoi corsi? Mostra nome e numero di iscrizioni.",
        palestra,
        "SELECT t.nome, COUNT(*) FROM Istruttore t JOIN Corso c ON c.id_istruttore = t.id JOIN Iscrizione i ON i.id_corso = c.id GROUP BY t.id, t.nome;"
      ),
      queryExercise(
        "Quanto ha speso ogni cliente? Mostra nome e totale. Una riga d’ordine vale prezzo per pezzi.",
        negozio,
        "SELECT c.nome, SUM(p.prezzo * r.pezzi) FROM Cliente c JOIN Ordine o ON o.id_cliente = c.id JOIN Riga r ON r.id_ordine = o.id JOIN Prodotto p ON r.codice = p.codice GROUP BY c.id, c.nome;"
      ),
      queryExercise(
        "Per ogni classe e ogni materia mostra la media dei voti. Servono nome della classe, nome della materia e media.",
        scuola,
        "SELECT c.nome, m.nome, AVG(v.voto) FROM Voto v JOIN Studente s ON v.id_studente = s.id JOIN Classe c ON s.id_classe = c.id JOIN Materia m ON v.id_materia = m.id GROUP BY c.id, c.nome, m.id, m.nome;"
      ),
    ],
    id: GROUP_JOIN,
    lesson: [
      text("Prima unisci le tabelle, poi raggruppi."),
      code(
        "sql",
        "SELECT c.nome, COUNT(*) AS ordini\nFROM Cliente c\nJOIN Ordine o ON o.id_cliente = c.id\nGROUP BY c.id, c.nome;"
      ),
      table(
        ["nome", "ordini"],
        [
          ["Bar Centrale", 2],
          ["Studio Lupi", 2],
          ["Scuola Verdi", 1],
        ]
      ),
      text(
        "Raggruppa per la chiave, e non solo per il nome. Due clienti con lo stesso nome finirebbero insieme."
      ),
      text(
        "In GROUP BY scrivi la chiave e tutte le colonne che mostri senza funzione."
      ),
      text("Così esce una riga per cliente."),
    ],
    needs: [GROUP, "inf.join.tre"],
    title: "GROUP BY con JOIN",
    unit: UNIT,
  }),

  skill({
    contains: [[GROUP, 1]],
    example: {
      prompt: [text("Quali città hanno almeno 2 soci?")],
      steps: [
        [
          text("Conto i soci per città."),
          code(
            "sql",
            "SELECT citta, COUNT(*) AS quanti\nFROM Socio\nGROUP BY citta"
          ),
        ],
        [
          text("Tengo solo i gruppi con un conteggio di almeno 2."),
          code(
            "sql",
            "SELECT citta, COUNT(*) AS quanti\nFROM Socio\nGROUP BY citta\nHAVING COUNT(*) >= 2;"
          ),
          table(
            ["citta", "quanti"],
            [
              ["Arezzo", 3],
              ["Firenze", 2],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra gli autori con più di un libro.",
        libri,
        "SELECT autore FROM Libro GROUP BY autore HAVING COUNT(*) > 1;"
      ),
      queryExercise(
        "Mostra categoria e prezzo medio, solo per le categorie con prezzo medio sopra 70 euro.",
        prodotti,
        "SELECT categoria, AVG(prezzo) FROM Prodotto GROUP BY categoria HAVING AVG(prezzo) > 70;"
      ),
      queryExercise(
        "Mostra il reparto e il totale degli stipendi, solo se il totale supera 3000 euro.",
        dipendenti,
        "SELECT reparto, SUM(stipendio) FROM Dipendente GROUP BY reparto HAVING SUM(stipendio) > 3000;"
      ),
      queryExercise(
        "Mostra il titolo dei corsi con almeno 3 iscritti e il numero di iscritti.",
        palestra,
        "SELECT c.titolo, COUNT(*) FROM Corso c JOIN Iscrizione i ON i.id_corso = c.id GROUP BY c.id, c.titolo HAVING COUNT(*) >= 3;"
      ),
      queryExercise(
        "Mostra nome, cognome e media degli studenti con la media sotto il 6.",
        scuola,
        "SELECT s.nome, s.cognome, AVG(v.voto) FROM Studente s JOIN Voto v ON v.id_studente = s.id GROUP BY s.id, s.nome, s.cognome HAVING AVG(v.voto) < 6;"
      ),
      queryExercise(
        "Mostra il nome degli impiegati che lavorano a più di un progetto.",
        azienda,
        "SELECT i.nome FROM Impiegato i JOIN Lavora l ON l.id_impiegato = i.id GROUP BY i.id, i.nome HAVING COUNT(*) > 1;"
      ),
      queryExercise(
        "Mostra id e totale degli ordini tra 100 e 300 euro. Il totale è la somma di prezzo per pezzi.",
        negozio,
        "SELECT r.id_ordine, SUM(p.prezzo * r.pezzi) FROM Riga r JOIN Prodotto p ON r.codice = p.codice GROUP BY r.id_ordine HAVING SUM(p.prezzo * r.pezzi) BETWEEN 100 AND 300;"
      ),
    ],
    id: HAVING,
    lesson: [
      text("HAVING filtra i gruppi. Si scrive dopo GROUP BY."),
      code(
        "sql",
        "SELECT autore, COUNT(*) AS quanti\nFROM Libro\nGROUP BY autore\nHAVING COUNT(*) > 1;"
      ),
      table(
        ["autore", "quanti"],
        [
          ["Calvino", 2],
          ["Eco", 2],
          ["Levi", 2],
        ]
      ),
      text(
        "Non puoi usare WHERE per un conteggio. WHERE lavora prima che i gruppi esistano."
      ),
      text("WHERE COUNT(*) > 1 dà errore."),
      text(
        "La funzione in HAVING può anche non essere in SELECT. Filtri sul numero e mostri solo l’autore."
      ),
    ],
    needs: [GROUP_JOIN],
    title: "HAVING",
    unit: UNIT,
  }),

  skill({
    contains: [[HAVING, 1]],
    example: {
      prompt: [
        text(
          "Considera solo i libri usciti dopo il 1950. Quali autori ne hanno almeno 2?"
        ),
      ],
      steps: [
        [text("«Dopo il 1950» riguarda ogni singolo libro: va in WHERE.")],
        [
          text("«Almeno 2» riguarda il gruppo: va in HAVING."),
          code(
            "sql",
            "SELECT autore, COUNT(*) AS quanti\nFROM Libro\nWHERE anno > 1950\nGROUP BY autore\nHAVING COUNT(*) >= 2;"
          ),
          table(
            ["autore", "quanti"],
            [
              ["Calvino", 2],
              ["Eco", 2],
            ]
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Dove va la condizione? Scrivi WHERE oppure HAVING.")],
        steps: [
          askWord("I prodotti con prezzo sopra 20 euro", "WHERE"),
          askWord("Le categorie con almeno 3 prodotti", "HAVING"),
          askWord("Gli studenti con la media sopra 7", "HAVING"),
        ],
      },
      queryExercise(
        "Considera solo i prodotti disponibili, con quantita maggiore di 0. Mostra le categorie che ne hanno almeno 2, e quanti sono.",
        prodotti,
        "SELECT categoria, COUNT(*) FROM Prodotto WHERE quantita > 0 GROUP BY categoria HAVING COUNT(*) >= 2;"
      ),
      queryExercise(
        "Considera solo i dipendenti assunti dal 2010 in poi. Mostra i reparti con stipendio medio sopra 1700 euro, e la media. Chi non ha un reparto non conta.",
        dipendenti,
        "SELECT reparto, AVG(stipendio) FROM Dipendente WHERE assunto >= '2010-01-01' AND reparto IS NOT NULL GROUP BY reparto HAVING AVG(stipendio) > 1700;"
      ),
      queryExercise(
        "Considera solo i voti di febbraio 2027. Mostra nome e cognome degli studenti con almeno 2 voti in quel mese.",
        scuola,
        "SELECT s.nome, s.cognome FROM Studente s JOIN Voto v ON v.id_studente = s.id WHERE v.data BETWEEN '2027-02-01' AND '2027-02-28' GROUP BY s.id, s.nome, s.cognome HAVING COUNT(*) >= 2;"
      ),
      queryExercise(
        "Considera solo i soci di Arezzo. Mostra nome e numero di iscrizioni di chi ne ha almeno 2.",
        palestra,
        "SELECT s.nome, COUNT(*) FROM Socio s JOIN Iscrizione i ON i.id_socio = s.id WHERE s.citta = 'Arezzo' GROUP BY s.id, s.nome HAVING COUNT(*) >= 2;"
      ),
      queryExercise(
        "Considera solo i prodotti di categoria computer. Mostra nome e pezzi venduti in tutto, se sono più di 3. Ordina dal più venduto.",
        negozio,
        "SELECT p.nome, SUM(r.pezzi) FROM Prodotto p JOIN Riga r ON r.codice = p.codice WHERE p.categoria = 'computer' GROUP BY p.codice, p.nome HAVING SUM(r.pezzi) > 3 ORDER BY SUM(r.pezzi) DESC;",
        ordered
      ),
    ],
    id: WHERE_HAVING,
    lesson: [
      text(
        "WHERE filtra le righe, prima dei gruppi. HAVING filtra i gruppi, dopo."
      ),
      text("Fatti una domanda: la condizione riguarda una riga o il gruppo?"),
      table(
        ["condizione", "riguarda", "dove va"],
        [
          ["anno > 1950", "un libro", "WHERE"],
          ["COUNT(*) >= 2", "il gruppo", "HAVING"],
        ]
      ),
      text("Se c’è COUNT, SUM, AVG, MIN o MAX, è HAVING."),
      text("L’ordine delle parti è fisso."),
      code(
        "sql",
        "SELECT ...\nFROM ...\nWHERE ...\nGROUP BY ...\nHAVING ...\nORDER BY ...;"
      ),
    ],
    needs: [HAVING],
    title: "WHERE o HAVING",
    unit: UNIT,
  }),

  skill({
    contains: [[GROUP_JOIN, 1]],
    example: {
      prompt: [text("Qual è il corso con più iscritti?")],
      steps: [
        [
          text("Conto gli iscritti di ogni corso e ordino dal più grande."),
          code(
            "sql",
            "SELECT c.titolo, COUNT(*) AS iscritti\nFROM Corso c\nJOIN Iscrizione i ON i.id_corso = c.id\nGROUP BY c.id, c.titolo\nORDER BY iscritti DESC"
          ),
        ],
        [
          text("Tengo solo la prima riga."),
          code(
            "sql",
            "SELECT c.titolo, COUNT(*) AS iscritti\nFROM Corso c\nJOIN Iscrizione i ON i.id_corso = c.id\nGROUP BY c.id, c.titolo\nORDER BY iscritti DESC\nLIMIT 1;"
          ),
          table(["titolo", "iscritti"], [["Nuoto", 4]]),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra titolo e pagine del libro più lungo.",
        libri,
        "SELECT titolo, pagine FROM Libro ORDER BY pagine DESC LIMIT 1;"
      ),
      queryExercise(
        "Quale categoria ha il prezzo medio più alto? Mostra solo la categoria.",
        prodotti,
        "SELECT categoria FROM Prodotto GROUP BY categoria ORDER BY AVG(prezzo) DESC LIMIT 1;"
      ),
      queryExercise(
        "Quale prodotto ha venduto più pezzi? Mostra nome e pezzi.",
        negozio,
        "SELECT p.nome, SUM(r.pezzi) AS venduti FROM Prodotto p JOIN Riga r ON r.codice = p.codice GROUP BY p.codice, p.nome ORDER BY venduti DESC LIMIT 1;"
      ),
      queryExercise(
        "Quale cliente ha speso di più? Mostra nome e totale.",
        negozio,
        "SELECT c.nome, SUM(p.prezzo * r.pezzi) AS totale FROM Cliente c JOIN Ordine o ON o.id_cliente = c.id JOIN Riga r ON r.id_ordine = o.id JOIN Prodotto p ON r.codice = p.codice GROUP BY c.id, c.nome ORDER BY totale DESC LIMIT 1;"
      ),
      queryExercise(
        "Mostra i due impiegati con più ore di lavoro in tutto. Servono nome e ore, dal primo al secondo.",
        azienda,
        "SELECT i.nome, SUM(l.ore) AS totale FROM Impiegato i JOIN Lavora l ON l.id_impiegato = i.id GROUP BY i.id, i.nome ORDER BY totale DESC LIMIT 2;",
        ordered
      ),
      {
        prompt: [
          text("Due corsi hanno 4 iscritti, e nessuno ne ha di più."),
          code("sql", "ORDER BY iscritti DESC\nLIMIT 1"),
        ],
        steps: [
          askNumber("Quanti corsi escono?", 1),
          askNumber("Quanti corsi sono primi a pari merito?", 2),
        ],
      },
      queryExercise(
        "In quale materia la media dei voti è più bassa? Mostra nome e media.",
        scuola,
        "SELECT m.nome, AVG(v.voto) AS media FROM Materia m JOIN Voto v ON v.id_materia = m.id GROUP BY m.id, m.nome ORDER BY media LIMIT 1;"
      ),
    ],
    id: PRIMO,
    lesson: [
      text("Per il primo della classifica servono due mosse."),
      text("Ordina con ORDER BY, poi prendi la prima riga con LIMIT 1."),
      code(
        "sql",
        "SELECT titolo, prezzo\nFROM Libro\nORDER BY prezzo DESC\nLIMIT 1;"
      ),
      table(["titolo", "prezzo"], [["Il pendolo di Foucault", 18]]),
      text("Per il più grande usa DESC. Per il più piccolo non serve."),
      text("LIMIT 3 dà i primi tre."),
      text(
        "Un limite: se due sono primi a pari merito, LIMIT 1 ne mostra uno solo. La soluzione arriva con le query annidate."
      ),
    ],
    needs: [GROUP_JOIN],
    title: "Il primo della classifica",
    unit: UNIT,
  }),

  skill({
    contains: [
      [GROUP_JOIN, 1],
      ["inf.join.left", 1],
    ],
    example: {
      prompt: [
        text("Quanti iscritti ha ogni corso? Anche i corsi con zero iscritti."),
      ],
      steps: [
        [
          text("Tengo tutti i corsi: LEFT JOIN."),
          code(
            "sql",
            "FROM Corso c\nLEFT JOIN Iscrizione i ON i.id_corso = c.id"
          ),
        ],
        [
          text(
            "Conto una colonna di Iscrizione. Per Danza è NULL, quindi dà 0."
          ),
          code(
            "sql",
            "SELECT c.titolo, COUNT(i.id_socio) AS iscritti\nFROM Corso c\nLEFT JOIN Iscrizione i ON i.id_corso = c.id\nGROUP BY c.id, c.titolo;"
          ),
          table(
            ["titolo", "iscritti"],
            [
              ["Yoga", 3],
              ["Pilates", 1],
              ["Nuoto", 4],
              ["Boxe", 1],
              ["Danza", 0],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Quanti ordini ha fatto ogni cliente? Mostra nome e numero, anche zero.",
        negozio,
        "SELECT c.nome, COUNT(o.id) FROM Cliente c LEFT JOIN Ordine o ON o.id_cliente = c.id GROUP BY c.id, c.nome;"
      ),
      queryExercise(
        "Quanti impiegati ha ogni reparto? Mostra nome e numero, anche zero.",
        azienda,
        "SELECT r.nome, COUNT(i.id) FROM Reparto r LEFT JOIN Impiegato i ON i.id_reparto = r.id GROUP BY r.id, r.nome;"
      ),
      {
        prompt: [
          text("Il corso Danza non ha iscritti. Uso LEFT JOIN e raggruppo."),
        ],
        steps: [
          askNumber("Quanto dà COUNT(*) per Danza?", 1),
          askNumber("Quanto dà COUNT(i.id_socio) per Danza?", 0),
        ],
      },
      queryExercise(
        "Quanti voti ha ogni studente? Mostra cognome, nome e numero, anche zero. Ordina dal numero più alto, poi per cognome e nome.",
        scuola,
        "SELECT s.cognome, s.nome, COUNT(v.id) FROM Studente s LEFT JOIN Voto v ON v.id_studente = s.id GROUP BY s.id, s.cognome, s.nome ORDER BY COUNT(v.id) DESC, s.cognome, s.nome;",
        ordered
      ),
      queryExercise(
        "Quanti pezzi ha venduto ogni prodotto? Mostra nome e pezzi. Per i prodotti mai venduti deve uscire 0, non NULL.",
        negozio,
        "SELECT p.nome, IFNULL(SUM(r.pezzi), 0) FROM Prodotto p LEFT JOIN Riga r ON r.codice = p.codice GROUP BY p.codice, p.nome;"
      ),
      queryExercise(
        "Mostra il titolo di ogni corso e i posti ancora liberi, cioè posti meno iscritti. Anche per i corsi senza iscritti.",
        palestra,
        "SELECT c.titolo, c.posti - COUNT(i.id_socio) FROM Corso c LEFT JOIN Iscrizione i ON i.id_corso = c.id GROUP BY c.id, c.titolo, c.posti;"
      ),
    ],
    id: ZERO,
    lesson: [
      text(
        "Con INNER JOIN chi ha zero righe collegate sparisce. Per vederlo serve LEFT JOIN."
      ),
      code(
        "sql",
        "SELECT c.nome, COUNT(o.id) AS ordini\nFROM Cliente c\nLEFT JOIN Ordine o ON o.id_cliente = c.id\nGROUP BY c.id, c.nome;"
      ),
      table(
        ["nome", "ordini"],
        [
          ["Bar Centrale", 2],
          ["Studio Lupi", 2],
          ["Scuola Verdi", 1],
          ["Hotel Sole", 0],
        ]
      ),
      text(
        "Non usare COUNT(*). Hotel Sole ha comunque una riga, con NULL, e uscirebbe 1."
      ),
      text("Conta la chiave della seconda tabella: salta i NULL e dà 0."),
      text("SUM su niente dà NULL. Per avere 0 scrivi IFNULL(SUM(...), 0)."),
    ],
    needs: [GROUP_JOIN, NULL, "inf.join.left"],
    title: "Contare anche gli zeri",
    unit: UNIT,
  }),

  theory({
    after: [WHERE_HAVING, ZERO, PRIMO],
    id: TEORIA,
    items: [
      recall(
        `${TEORIA}.having`,
        "Quale parte di SQL filtra i gruppi?",
        "HAVING"
      ),
      recall(
        `${TEORIA}.prima`,
        "Tra WHERE e GROUP BY, quale parte il DBMS esegue prima?",
        "WHERE"
      ),
      explain(
        `${TEORIA}.differenza`,
        "Che differenza c’è tra WHERE e HAVING? Fai un esempio.",
        "WHERE filtra le singole righe prima del raggruppamento. HAVING filtra i gruppi dopo GROUP BY, e può usare funzioni come COUNT. Per esempio, WHERE anno > 1950 sceglie i libri, HAVING COUNT(*) > 1 sceglie gli autori con più di un libro.",
        [
          ["where", "WHERE filtra le righe, prima del raggruppamento"],
          ["having", "HAVING filtra i gruppi, dopo il raggruppamento"],
        ],
        [
          ["funzioni", "Solo HAVING può usare le funzioni di aggregazione"],
          ["esempio", "Fa un esempio giusto"],
        ]
      ),
      explain(
        `${TEORIA}.group`,
        "A che cosa serve GROUP BY? Quali colonne puoi mettere in SELECT?",
        "GROUP BY divide le righe in gruppi con lo stesso valore. Per ogni gruppo esce una riga. In SELECT posso mettere le colonne del GROUP BY e le funzioni di aggregazione, perché hanno un valore solo per gruppo.",
        [
          ["gruppi", "Divide le righe in gruppi e dà una riga per gruppo"],
          [
            "select",
            "In SELECT vanno le colonne raggruppate e le funzioni di aggregazione",
          ],
        ],
        [["perche", "Le altre colonne hanno più valori nello stesso gruppo"]]
      ),
    ],
    lesson: [
      text(
        "Le funzioni di aggregazione sono COUNT, SUM, AVG, MIN e MAX. Riassumono tante righe in un valore."
      ),
      text(
        "GROUP BY applica la funzione a ogni gruppo, e non a tutta la tabella."
      ),
      text(
        "Il DBMS esegue le parti in quest’ordine, diverso da come le scrivi."
      ),
      table(
        ["passo", "parte", "che cosa fa"],
        [
          [1, "FROM e JOIN", "prende e unisce le tabelle"],
          [2, "WHERE", "filtra le righe"],
          [3, "GROUP BY", "forma i gruppi"],
          [4, "HAVING", "filtra i gruppi"],
          [5, "SELECT", "sceglie le colonne"],
          [6, "ORDER BY", "ordina"],
        ]
      ),
      text(
        "Questo ordine spiega tutto. WHERE non può usare COUNT, perché i gruppi non ci sono ancora."
      ),
    ],
    title: "GROUP BY e HAVING all’orale",
    unit: UNIT,
  }),
];
