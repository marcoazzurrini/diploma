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
} from "./databases.ts";

/** Unit 9: a query inside another, from one value to a whole table. */

const UNIT = "Le query annidate";

const VALORE = "inf.sub.valore";
const IN = "inf.sub.in";
const EXISTS = "inf.sub.exists";
const ANY_ALL = "inf.sub.any-all";
const CORRELATA = "inf.sub.correlata";
const FROM = "inf.sub.from";
const MASSIMO = "inf.sub.massimo";
const TEORIA = "inf.sub.teoria";

export const subquery = [
  skill({
    contains: [["inf.agg.somme", 1]],
    example: {
      prompt: [text("Quali libri costano più della media?")],
      steps: [
        [
          text("Prima trovo la media, con una query."),
          code("sql", "SELECT AVG(prezzo) FROM Libro"),
        ],
        [
          text("Poi la metto tra parentesi nella condizione."),
          code(
            "sql",
            "SELECT titolo, prezzo\nFROM Libro\nWHERE prezzo > (\n  SELECT AVG(prezzo) FROM Libro\n);"
          ),
          table(
            ["titolo", "prezzo"],
            [
              ["Il nome della rosa", 16],
              ["Il pendolo di Foucault", 18],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra il nome del prodotto più caro. Se più prodotti hanno il prezzo massimo, devono uscire tutti.",
        prodotti,
        "SELECT nome FROM Prodotto WHERE prezzo = (SELECT MAX(prezzo) FROM Prodotto);"
      ),
      queryExercise(
        "Mostra nome e stipendio dei dipendenti che guadagnano meno della media.",
        dipendenti,
        "SELECT nome, stipendio FROM Dipendente WHERE stipendio < (SELECT AVG(stipendio) FROM Dipendente);"
      ),
      queryExercise(
        "Mostra il titolo dei libri più lunghi di «La tregua».",
        libri,
        "SELECT titolo FROM Libro WHERE pagine > (SELECT pagine FROM Libro WHERE titolo = 'La tregua');"
      ),
      queryExercise(
        "Mostra il nome dei dipendenti dello stesso reparto di Fabio. Fabio non deve uscire.",
        dipendenti,
        "SELECT nome FROM Dipendente WHERE reparto = (SELECT reparto FROM Dipendente WHERE nome = 'Fabio') AND nome <> 'Fabio';"
      ),
      {
        prompt: [
          code(
            "sql",
            "SELECT nome\nFROM Prodotto\nWHERE prezzo = MAX(prezzo);"
          ),
        ],
        steps: [
          askWord("La query funziona? Scrivi sì o no.", "no"),
          askWord("Che cosa ci vuole al posto di MAX(prezzo)?", "una query", [
            "una query annidata",
            "una subquery",
            "subquery",
            "query annidata",
            "una query tra parentesi",
            "(SELECT MAX(prezzo) FROM Prodotto)",
          ]),
        ],
      },
      queryExercise(
        "Mostra cognome e voto degli studenti che in Informatica hanno preso il voto più alto della materia.",
        scuola,
        "SELECT s.cognome, v.voto FROM Voto v JOIN Studente s ON v.id_studente = s.id JOIN Materia m ON v.id_materia = m.id WHERE m.nome = 'Informatica' AND v.voto = (SELECT MAX(v2.voto) FROM Voto v2 JOIN Materia m2 ON v2.id_materia = m2.id WHERE m2.nome = 'Informatica');"
      ),
      queryExercise(
        "Mostra nome e stipendio degli impiegati del reparto Sviluppo che guadagnano più della media di tutta l’azienda.",
        azienda,
        "SELECT i.nome, i.stipendio FROM Impiegato i JOIN Reparto r ON i.id_reparto = r.id WHERE r.nome = 'Sviluppo' AND i.stipendio > (SELECT AVG(stipendio) FROM Impiegato);"
      ),
    ],
    id: VALORE,
    lesson: [
      text(
        "Una query può stare dentro un’altra, tra parentesi. Si dice annidata."
      ),
      code(
        "sql",
        "SELECT titolo\nFROM Libro\nWHERE prezzo = (\n  SELECT MAX(prezzo) FROM Libro\n);"
      ),
      table(["titolo"], [["Il pendolo di Foucault"]]),
      text(
        "Il DBMS calcola prima quella dentro. Poi usa il risultato in quella fuori."
      ),
      text("Con = oppure > la query dentro deve dare un solo valore."),
      text(
        "Non puoi scrivere WHERE prezzo = MAX(prezzo). Le funzioni di aggregazione non vanno in WHERE."
      ),
      text("Così escono anche i pari merito. Con LIMIT 1 ne usciva uno solo."),
    ],
    needs: ["inf.agg.where-having"],
    after: ["inf.agg.teoria"],
    title: "Confrontare con il risultato di una query",
    unit: UNIT,
  }),

  skill({
    contains: [[VALORE, 0.5]],
    example: {
      prompt: [text("Quali soci non sono iscritti a nessun corso?")],
      steps: [
        [
          text("Prima trovo chi è iscritto."),
          code("sql", "SELECT id_socio FROM Iscrizione"),
        ],
        [
          text("Poi prendo i soci che non sono in quell’elenco."),
          code(
            "sql",
            "SELECT nome, cognome\nFROM Socio\nWHERE id NOT IN (\n  SELECT id_socio FROM Iscrizione\n);"
          ),
          table(
            ["nome", "cognome"],
            [
              ["Paolo", "Verdi"],
              ["Elena", "Conti"],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra il nome dei clienti che hanno fatto almeno un ordine. Usa IN.",
        negozio,
        "SELECT nome FROM Cliente WHERE id IN (SELECT id_cliente FROM Ordine);"
      ),
      queryExercise(
        "Mostra il nome dei prodotti mai venduti. Usa NOT IN.",
        negozio,
        "SELECT nome FROM Prodotto WHERE codice NOT IN (SELECT codice FROM Riga);"
      ),
      queryExercise(
        "Mostra nome e cognome degli studenti che hanno almeno un voto sotto il 6.",
        scuola,
        "SELECT nome, cognome FROM Studente WHERE id IN (SELECT id_studente FROM Voto WHERE voto < 6);"
      ),
      queryExercise(
        "Mostra nome e cognome degli studenti che non hanno nessun voto in Informatica.",
        scuola,
        "SELECT nome, cognome FROM Studente WHERE id NOT IN (SELECT v.id_studente FROM Voto v JOIN Materia m ON v.id_materia = m.id WHERE m.nome = 'Informatica');"
      ),
      queryExercise(
        "Mostra il nome dei soci iscritti sia al corso 1 sia al corso 3.",
        palestra,
        "SELECT nome FROM Socio WHERE id IN (SELECT id_socio FROM Iscrizione WHERE id_corso = 1) AND id IN (SELECT id_socio FROM Iscrizione WHERE id_corso = 3);"
      ),
      queryExercise(
        "Mostra il nome degli impiegati che non dirigono nessuno. Attenzione: id_capo contiene un NULL.",
        azienda,
        "SELECT nome FROM Impiegato WHERE id NOT IN (SELECT id_capo FROM Impiegato WHERE id_capo IS NOT NULL);"
      ),
      queryExercise(
        "Mostra il nome dei clienti che hanno comprato il Mouse ma mai la Cassa.",
        negozio,
        "SELECT nome FROM Cliente WHERE id IN (SELECT o.id_cliente FROM Ordine o JOIN Riga r ON r.id_ordine = o.id JOIN Prodotto p ON r.codice = p.codice WHERE p.nome = 'Mouse') AND id NOT IN (SELECT o.id_cliente FROM Ordine o JOIN Riga r ON r.id_ordine = o.id JOIN Prodotto p ON r.codice = p.codice WHERE p.nome = 'Cassa');"
      ),
    ],
    id: IN,
    lesson: [
      text("Se la query dentro dà più valori, usa IN al posto di =."),
      code(
        "sql",
        "SELECT nome\nFROM Cliente\nWHERE id IN (\n  SELECT id_cliente FROM Ordine\n);"
      ),
      table(["nome"], [["Bar Centrale"], ["Studio Lupi"], ["Scuola Verdi"]]),
      text("NOT IN fa il contrario: chi non è nell’elenco."),
      text("La query dentro deve dare una colonna sola."),
      text(
        "Attenzione ai NULL. Se l’elenco ne contiene uno, NOT IN non dà nessuna riga. Toglili con IS NOT NULL."
      ),
      text(
        "Per «mai» e «nessuno» usa NOT IN. Un filtro semplice come nome <> 'Cassa' sbaglia."
      ),
    ],
    needs: [VALORE, "inf.join.mancanti"],
    title: "IN e NOT IN con una query",
    unit: UNIT,
  }),

  skill({
    contains: [[IN, 1]],
    example: {
      prompt: [text("Quali istruttori non tengono nessun corso? Usa EXISTS.")],
      steps: [
        [
          text("Per ogni istruttore cerco un corso suo."),
          code("sql", "SELECT * FROM Corso c\nWHERE c.id_istruttore = i.id"),
        ],
        [
          text("Voglio quelli per cui il corso non esiste."),
          code(
            "sql",
            "SELECT i.nome\nFROM Istruttore i\nWHERE NOT EXISTS (\n  SELECT * FROM Corso c\n  WHERE c.id_istruttore = i.id\n);"
          ),
          table(["nome"], [["Carla"]]),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra il nome dei clienti che hanno almeno un ordine. Usa EXISTS.",
        negozio,
        "SELECT c.nome FROM Cliente c WHERE EXISTS (SELECT * FROM Ordine o WHERE o.id_cliente = c.id);"
      ),
      queryExercise(
        "Mostra il nome dei reparti senza impiegati. Usa NOT EXISTS.",
        azienda,
        "SELECT r.nome FROM Reparto r WHERE NOT EXISTS (SELECT * FROM Impiegato i WHERE i.id_reparto = r.id);"
      ),
      queryExercise(
        "Mostra il titolo dei corsi senza iscritti. Usa NOT EXISTS.",
        palestra,
        "SELECT c.titolo FROM Corso c WHERE NOT EXISTS (SELECT * FROM Iscrizione i WHERE i.id_corso = c.id);"
      ),
      {
        prompt: [
          code(
            "sql",
            "SELECT c.nome\nFROM Cliente c\nWHERE EXISTS (SELECT * FROM Ordine);"
          ),
          text("I clienti sono 4. Uno non ha ordini."),
        ],
        steps: [
          askNumber("Quanti clienti escono?", 4),
          askWord("Che cosa manca nella query dentro?", "la condizione", [
            "condizione",
            "WHERE",
            "il WHERE",
            "il collegamento",
            "il legame",
            "la condizione con il cliente",
            "WHERE o.id_cliente = c.id",
            "WHERE id_cliente = c.id",
          ]),
        ],
      },
      queryExercise(
        "Mostra nome e cognome degli studenti con almeno un voto da 8 in su. Usa EXISTS.",
        scuola,
        "SELECT s.nome, s.cognome FROM Studente s WHERE EXISTS (SELECT * FROM Voto v WHERE v.id_studente = s.id AND v.voto >= 8);"
      ),
      queryExercise(
        "Mostra nome e cognome degli studenti che hanno dei voti, tutti da 6 in su.",
        scuola,
        "SELECT s.nome, s.cognome FROM Studente s WHERE EXISTS (SELECT * FROM Voto v WHERE v.id_studente = s.id) AND NOT EXISTS (SELECT * FROM Voto v WHERE v.id_studente = s.id AND v.voto < 6);"
      ),
    ],
    id: EXISTS,
    lesson: [
      text("EXISTS chiede: la query dentro trova almeno una riga?"),
      code(
        "sql",
        "SELECT c.nome\nFROM Cliente c\nWHERE EXISTS (\n  SELECT * FROM Ordine o\n  WHERE o.id_cliente = c.id\n);"
      ),
      text(
        "La query dentro usa c.id, che viene da fuori. Così vale per ogni cliente."
      ),
      text("Senza quella condizione EXISTS è vero per tutti."),
      text(
        "NOT EXISTS tiene chi non ha righe collegate. Non ha problemi con i NULL."
      ),
      text(
        "Per dire «tutti i voti da 6 in su», scrivi il contrario: non esiste un voto sotto il 6."
      ),
    ],
    needs: [IN],
    title: "EXISTS e NOT EXISTS",
    unit: UNIT,
  }),

  skill({
    contains: [[VALORE, 0.5]],
    example: {
      prompt: [
        text(
          "Quali prodotti costano più di tutti i prodotti della categoria audio?"
        ),
      ],
      steps: [
        [
          text("Prendo i prezzi della categoria audio: 45, 60, 80."),
          code("sql", "SELECT prezzo FROM Prodotto\nWHERE categoria = 'audio'"),
        ],
        [
          text("Più di tutti vuol dire più di 80. Uso > ALL."),
          code(
            "sql",
            "SELECT nome, prezzo\nFROM Prodotto\nWHERE prezzo > ALL (\n  SELECT prezzo FROM Prodotto\n  WHERE categoria = 'audio'\n);"
          ),
          table(
            ["nome", "prezzo"],
            [
              ["Monitor", 180],
              ["Sedia", 120],
            ]
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("La query dentro dà i valori 10, 20 e 30.")],
        steps: [
          askWord("25 > ALL è vero? Scrivi sì o no.", "no"),
          askWord("25 > ANY è vero? Scrivi sì o no.", "sì"),
          askWord("5 < ALL è vero? Scrivi sì o no.", "sì"),
        ],
      },
      queryExercise(
        "Mostra il nome dei dipendenti che guadagnano più di tutti quelli del reparto vendite.",
        dipendenti,
        "SELECT nome FROM Dipendente WHERE stipendio > ALL (SELECT stipendio FROM Dipendente WHERE reparto = 'vendite');"
      ),
      queryExercise(
        "Mostra il titolo dei libri più corti di almeno un libro giallo.",
        libri,
        "SELECT titolo FROM Libro WHERE pagine < ANY (SELECT pagine FROM Libro WHERE genere = 'giallo');"
      ),
      {
        prompt: [text("Scrivi la parola o il simbolo.")],
        steps: [
          askWord("= ANY dà lo stesso risultato di quale parola?", "IN"),
          askWord("<> ALL dà lo stesso risultato di quali parole?", "NOT IN"),
          askWord("Quale funzione puoi usare al posto di > ALL?", "MAX", [
            "> MAX",
            "MAX()",
          ]),
        ],
      },
      queryExercise(
        "Mostra il titolo del libro con meno pagine. Usa <= ALL.",
        libri,
        "SELECT titolo FROM Libro WHERE pagine <= ALL (SELECT pagine FROM Libro);"
      ),
      queryExercise(
        "Mostra l’autore con la media di pagine più alta. Usa GROUP BY e HAVING con >= ALL.",
        libri,
        "SELECT autore FROM Libro GROUP BY autore HAVING AVG(pagine) >= ALL (SELECT AVG(pagine) FROM Libro GROUP BY autore);"
      ),
    ],
    id: ANY_ALL,
    lesson: [
      text("ANY e ALL confrontano un valore con un elenco di valori."),
      table(
        ["scrittura", "è vero se"],
        [
          ["prezzo > ALL (...)", "supera ogni valore"],
          ["prezzo > ANY (...)", "supera almeno un valore"],
        ]
      ),
      text("> ALL vuol dire più del massimo. > ANY vuol dire più del minimo."),
      text(
        "Con >= ALL trovi il più grande, pari merito compresi. L’uguale serve, perché il massimo è anche lui nell’elenco."
      ),
      text("= ANY è la stessa cosa di IN."),
    ],
    needs: [VALORE, "inf.agg.having"],
    title: "ANY e ALL",
    unit: UNIT,
  }),

  skill({
    contains: [[EXISTS, 0.5]],
    example: {
      prompt: [text("Quali libri costano più della media del loro genere?")],
      steps: [
        [
          text(
            "La media cambia per ogni libro, perché dipende dal suo genere."
          ),
        ],
        [
          text(
            "Uso due alias. Dentro filtro per il genere del libro di fuori."
          ),
          code(
            "sql",
            "SELECT a.titolo\nFROM Libro a\nWHERE a.prezzo > (\n  SELECT AVG(b.prezzo)\n  FROM Libro b\n  WHERE b.genere = a.genere\n);"
          ),
          table(
            ["titolo"],
            [["Il nome della rosa"], ["La tregua"], ["Il pendolo di Foucault"]]
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          code(
            "sql",
            "SELECT a.nome\nFROM Dipendente a\nWHERE a.stipendio > (\n  SELECT AVG(b.stipendio)\n  FROM Dipendente b\n  WHERE b.reparto = a.reparto\n);"
          ),
        ],
        steps: [
          askWord("Quale alias viene da fuori?", "a"),
          askWord(
            "Senza l’ultimo WHERE, la media di chi è? Scrivi reparto oppure tutti.",
            "tutti"
          ),
        ],
      },
      queryExercise(
        "Mostra nome e categoria dei prodotti che costano più della media della loro categoria.",
        prodotti,
        "SELECT a.nome, a.categoria FROM Prodotto a WHERE a.prezzo > (SELECT AVG(b.prezzo) FROM Prodotto b WHERE b.categoria = a.categoria);"
      ),
      queryExercise(
        "Per ogni reparto mostra chi guadagna di più: reparto e nome. Chi non ha un reparto non conta.",
        dipendenti,
        "SELECT a.reparto, a.nome FROM Dipendente a WHERE a.stipendio = (SELECT MAX(b.stipendio) FROM Dipendente b WHERE b.reparto = a.reparto);"
      ),
      queryExercise(
        "Per ogni autore mostra il suo libro più vecchio: autore e titolo.",
        libri,
        "SELECT a.autore, a.titolo FROM Libro a WHERE a.anno = (SELECT MIN(b.anno) FROM Libro b WHERE b.autore = a.autore);"
      ),
      queryExercise(
        "Mostra cognome dello studente, id della materia e voto, solo dove il voto supera la media di quella materia.",
        scuola,
        "SELECT s.cognome, v.id_materia, v.voto FROM Voto v JOIN Studente s ON v.id_studente = s.id WHERE v.voto > (SELECT AVG(w.voto) FROM Voto w WHERE w.id_materia = v.id_materia);"
      ),
      queryExercise(
        "Mostra il nome di ogni cliente e la data del suo ultimo ordine. Metti la query annidata in SELECT. Chi non ha ordini ha NULL.",
        negozio,
        "SELECT c.nome, (SELECT MAX(o.data) FROM Ordine o WHERE o.id_cliente = c.id) AS ultimo FROM Cliente c;"
      ),
    ],
    id: CORRELATA,
    lesson: [
      text("Una query correlata usa dentro una colonna che viene da fuori."),
      code(
        "sql",
        "SELECT a.nome\nFROM Dipendente a\nWHERE a.stipendio > (\n  SELECT AVG(b.stipendio)\n  FROM Dipendente b\n  WHERE b.reparto = a.reparto\n);"
      ),
      table(["nome"], [["Irene"], ["Teresa"]]),
      text(
        "Il DBMS la ricalcola per ogni riga di fuori. Per Irene usa la media delle vendite, per Teresa quella del tecnico."
      ),
      text("La stessa tabella sta due volte, quindi servono due alias."),
      text(
        "La riconosci dalle parole «del suo»: del suo reparto, della sua categoria."
      ),
    ],
    needs: [EXISTS, "inf.agg.group"],
    title: "Le query correlate",
    unit: UNIT,
  }),

  skill({
    contains: [["inf.agg.group-join", 0.5]],
    example: {
      prompt: [text("In media, quanto vale un ordine?")],
      steps: [
        [
          text("Prima calcolo il totale di ogni ordine."),
          code(
            "sql",
            "SELECT r.id_ordine, SUM(p.prezzo * r.pezzi) AS totale\nFROM Riga r\nJOIN Prodotto p ON r.codice = p.codice\nGROUP BY r.id_ordine"
          ),
        ],
        [
          text("Poi tratto quel risultato come una tabella, con un alias."),
          code(
            "sql",
            "SELECT AVG(t.totale) AS media\nFROM (\n  SELECT SUM(p.prezzo * r.pezzi) AS totale\n  FROM Riga r\n  JOIN Prodotto p ON r.codice = p.codice\n  GROUP BY r.id_ordine\n) AS t;"
          ),
          table(["media"], [[297]]),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "In media, quanti libri ha ogni autore? Prima conta i libri per autore, poi fai la media.",
        libri,
        "SELECT AVG(t.quanti) FROM (SELECT COUNT(*) AS quanti FROM Libro GROUP BY autore) AS t;"
      ),
      queryExercise(
        "In media, quanti iscritti ha un corso? Conta solo i corsi con almeno un iscritto.",
        palestra,
        "SELECT AVG(t.iscritti) FROM (SELECT COUNT(*) AS iscritti FROM Iscrizione GROUP BY id_corso) AS t;"
      ),
      {
        prompt: [
          code(
            "sql",
            "SELECT AVG(quanti)\nFROM (\n  SELECT COUNT(*) AS quanti\n  FROM Ordine\n  GROUP BY id_cliente\n);"
          ),
          text("MySQL dà un errore."),
        ],
        steps: [
          askWord("Che cosa manca dopo la parentesi?", "un alias", [
            "alias",
            "l’alias",
            "AS t",
            "il nome",
            "un nome",
            "nome",
          ]),
        ],
      },
      queryExercise(
        "Qual è il totale dell’ordine più grande? Mostra solo il numero.",
        negozio,
        "SELECT MAX(t.totale) FROM (SELECT SUM(p.prezzo * r.pezzi) AS totale FROM Riga r JOIN Prodotto p ON r.codice = p.codice GROUP BY r.id_ordine) AS t;"
      ),
      queryExercise(
        "Quanti studenti hanno la media dei voti da 7 in su? Mostra solo il numero.",
        scuola,
        "SELECT COUNT(*) FROM (SELECT id_studente FROM Voto GROUP BY id_studente HAVING AVG(voto) >= 7) AS t;"
      ),
      queryExercise(
        "Mostra il nome degli studenti e la loro media, solo se supera la media 7. Unisci Studente con una tabella di medie.",
        scuola,
        "SELECT s.nome, t.media FROM Studente s JOIN (SELECT id_studente, AVG(voto) AS media FROM Voto GROUP BY id_studente) AS t ON t.id_studente = s.id WHERE t.media > 7;"
      ),
    ],
    id: FROM,
    lesson: [
      text(
        "Il risultato di una query è una tabella. Quindi può stare in FROM."
      ),
      code(
        "sql",
        "SELECT AVG(t.quanti) AS media\nFROM (\n  SELECT COUNT(*) AS quanti\n  FROM Socio\n  GROUP BY citta\n) AS t;"
      ),
      table(["media"], [[1.75]]),
      text(
        "Serve per calcolare in due passi: prima conti per gruppo, poi fai la media."
      ),
      text("AVG(COUNT(*)) non si può scrivere."),
      text(
        "Due regole. La tabella deve avere un alias: AS t. La colonna calcolata deve avere un nome: AS quanti."
      ),
    ],
    needs: [VALORE, "inf.agg.having"],
    title: "Una query al posto di una tabella",
    unit: UNIT,
  }),

  skill({
    contains: [
      [FROM, 1],
      ["inf.agg.primo", 1],
    ],
    example: {
      prompt: [
        text(
          "Quali clienti hanno fatto più ordini? Se sono pari merito, mostrali tutti."
        ),
      ],
      steps: [
        [
          text("Trovo il numero di ordini più alto, in due passi."),
          code(
            "sql",
            "SELECT MAX(t.quanti)\nFROM (\n  SELECT COUNT(*) AS quanti\n  FROM Ordine\n  GROUP BY id_cliente\n) AS t"
          ),
        ],
        [
          text("Poi tengo i clienti che arrivano a quel numero."),
          code(
            "sql",
            "SELECT c.nome\nFROM Cliente c\nJOIN Ordine o ON o.id_cliente = c.id\nGROUP BY c.id, c.nome\nHAVING COUNT(*) = (\n  SELECT MAX(t.quanti)\n  FROM (\n    SELECT COUNT(*) AS quanti\n    FROM Ordine\n    GROUP BY id_cliente\n  ) AS t\n);"
          ),
          table(["nome"], [["Bar Centrale"], ["Studio Lupi"]]),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra gli autori con più libri. Se sono pari merito, devono uscire tutti.",
        libri,
        "SELECT autore FROM Libro GROUP BY autore HAVING COUNT(*) = (SELECT MAX(t.quanti) FROM (SELECT COUNT(*) AS quanti FROM Libro GROUP BY autore) AS t);"
      ),
      queryExercise(
        "Mostra il genere con più libri. Se sono pari merito, devono uscire tutti.",
        libri,
        "SELECT genere FROM Libro GROUP BY genere HAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM Libro GROUP BY genere);"
      ),
      queryExercise(
        "Mostra il nome dei soci con più iscrizioni, pari merito compresi.",
        palestra,
        "SELECT s.nome FROM Socio s JOIN Iscrizione i ON i.id_socio = s.id GROUP BY s.id, s.nome HAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM Iscrizione GROUP BY id_socio);"
      ),
      queryExercise(
        "Mostra nome e cognome degli studenti con la media più alta, pari merito compresi.",
        scuola,
        "SELECT s.nome, s.cognome FROM Studente s JOIN Voto v ON v.id_studente = s.id GROUP BY s.id, s.nome, s.cognome HAVING AVG(v.voto) >= ALL (SELECT AVG(voto) FROM Voto GROUP BY id_studente);"
      ),
      queryExercise(
        "Mostra il nome dei progetti con più persone al lavoro, pari merito compresi.",
        azienda,
        "SELECT p.nome FROM Progetto p JOIN Lavora l ON l.id_progetto = p.id GROUP BY p.id, p.nome HAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM Lavora GROUP BY id_progetto);"
      ),
      queryExercise(
        "Mostra id e totale degli ordini sopra la media degli ordini. Il totale è la somma di prezzo per pezzi.",
        negozio,
        "SELECT r.id_ordine, SUM(p.prezzo * r.pezzi) FROM Riga r JOIN Prodotto p ON r.codice = p.codice GROUP BY r.id_ordine HAVING SUM(p.prezzo * r.pezzi) > (SELECT AVG(t.totale) FROM (SELECT SUM(p2.prezzo * r2.pezzi) AS totale FROM Riga r2 JOIN Prodotto p2 ON r2.codice = p2.codice GROUP BY r2.id_ordine) AS t);"
      ),
    ],
    id: MASSIMO,
    lesson: [
      text(
        "LIMIT 1 mostra un solo vincitore. Per avere tutti i pari merito ci sono due modi."
      ),
      text("Primo modo: conti, e confronti con tutti i conteggi."),
      code(
        "sql",
        "SELECT citta\nFROM Socio\nGROUP BY citta\nHAVING COUNT(*) >= ALL (\n  SELECT COUNT(*) FROM Socio\n  GROUP BY citta\n);"
      ),
      table(["citta"], [["Arezzo"]]),
      text(
        "Secondo modo: calcoli il massimo con una query in FROM, poi usi HAVING COUNT(*) = quel massimo."
      ),
      text("MAX(COUNT(*)) non si può scrivere."),
      text("È una richiesta tipica della seconda prova."),
    ],
    needs: [FROM, ANY_ALL, "inf.agg.primo"],
    title: "Il massimo di un conteggio",
    unit: UNIT,
  }),

  theory({
    after: [MASSIMO, CORRELATA],
    id: TEORIA,
    items: [
      recall(
        `${TEORIA}.operatore`,
        "Quale operatore usi se la query dentro dà più valori, e cerchi un’uguaglianza?",
        "IN",
        ["= ANY", "ANY"]
      ),
      recall(
        `${TEORIA}.correlata`,
        "Come si chiama una query annidata che usa una colonna della query esterna?",
        "correlata",
        ["query correlata", "subquery correlata", "sottoquery correlata"]
      ),
      explain(
        `${TEORIA}.definizione`,
        "Che cos’è una query annidata? In quali punti può stare?",
        "È una query scritta tra parentesi dentro un’altra. Può stare in WHERE o in HAVING, per confrontare un valore o un elenco. Può stare in FROM, al posto di una tabella, con un alias. Per esempio trova i libri che costano più della media.",
        [
          ["definizione", "È una query dentro un’altra query"],
          ["where", "Può stare nella condizione, in WHERE o HAVING"],
          ["from", "Può stare in FROM, al posto di una tabella"],
        ],
        [["esempio", "Fa un esempio giusto"]]
      ),
    ],
    lesson: [
      text("Una query annidata è una query tra parentesi dentro un’altra."),
      table(
        ["dove sta", "che cosa dà", "si usa con"],
        [
          ["WHERE o HAVING", "un valore", "=, <, >"],
          ["WHERE o HAVING", "un elenco", "IN, ANY, ALL"],
          ["WHERE", "vero o falso", "EXISTS"],
          ["FROM", "una tabella", "un alias"],
        ]
      ),
      text(
        "Una query semplice si calcola una volta sola, prima di quella fuori."
      ),
      text(
        "Una query correlata usa una colonna di fuori. Si ricalcola per ogni riga, quindi può essere più lenta."
      ),
      text("Molte query con IN si possono scrivere anche con un JOIN."),
    ],
    title: "Le query annidate all’orale",
    unit: UNIT,
  }),
];
