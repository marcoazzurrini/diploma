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
import { azienda, negozio, palestra, scuola } from "./databases.ts";

/**
 * Unit 7: queries on more than one table. The Cartesian product comes first,
 * because a join is a product with a condition, and a forgotten condition is
 * the usual mistake.
 */

const UNIT = "Unire le tabelle: JOIN";

const PRODOTTO = "inf.join.prodotto";
const INNER = "inf.join.inner";
const ALIAS = "inf.join.alias";
const FILTRI = "inf.join.filtri";
const TRE = "inf.join.tre";
const LEFT = "inf.join.left";
const MANCANTI = "inf.join.mancanti";
const FULL = "inf.join.full";
const SELF = "inf.join.self";
const ALGEBRA = "inf.join.algebra";
const INSIEMI = "inf.join.insiemi";

const ordered = { ordered: true };

const maglie = table(["maglia"], [["blu"], ["rossa"]], "Maglia");
const taglie = table(["taglia"], [["S"], ["M"], ["L"]], "Taglia");

export const join = [
  skill({
    example: {
      prompt: [
        maglie,
        taglie,
        text("Che risultato dà questa query?"),
        code("sql", "SELECT maglia, taglia\nFROM Maglia, Taglia;"),
      ],
      steps: [
        [
          text(
            "Ogni maglia si unisce a ogni taglia. Le maglie sono 2 e le taglie 3. Le righe sono 2 per 3, cioè 6."
          ),
        ],
        [
          table(
            ["maglia", "taglia"],
            [
              ["blu", "S"],
              ["blu", "M"],
              ["blu", "L"],
              ["rossa", "S"],
              ["rossa", "M"],
              ["rossa", "L"],
            ]
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("La tabella A ha 4 righe. La tabella B ha 5 righe.")],
        steps: [askNumber("Quante righe ha il prodotto cartesiano?", 20)],
      },
      {
        prompt: [text("A ha 3 colonne e 10 righe. B ha 2 colonne e 6 righe.")],
        steps: [
          askNumber("Quante righe ha il prodotto cartesiano?", 60),
          askNumber("Quante colonne ha?", 5),
        ],
      },
      queryExercise(
        "Mostra tutte le coppie possibili: il nome dello studente e il nome della materia.",
        scuola,
        "SELECT Studente.nome, Materia.nome FROM Studente, Materia;"
      ),
      {
        prompt: [
          text("Studente ha 6 righe. Classe ha 3 righe."),
          code("sql", "SELECT *\nFROM Studente, Classe;"),
        ],
        steps: [
          askNumber("Quante righe escono?", 18),
          askNumber(
            "Ogni studente ha una classe. Quante righe hanno senso?",
            6
          ),
        ],
      },
      {
        prompt: [
          text(
            "Una query su Cliente e Ordine dà 5000 righe. I clienti sono 50 e gli ordini 100. Ogni ordine ha un cliente."
          ),
        ],
        steps: [
          askWord("Che cosa manca nella query?", "la condizione", [
            "condizione",
            "condizione di join",
            "la condizione di join",
            "la condizione di unione",
            "ON",
            "WHERE",
            "la condizione ON",
          ]),
          askNumber("Quante righe dovrebbe dare?", 100),
        ],
      },
      {
        prompt: [text("Le tabelle A, B e C hanno 10 righe ciascuna.")],
        steps: [
          askNumber("Quante righe ha il prodotto di A e B?", 100),
          askNumber("E quello di A, B e C?", 1000),
        ],
      },
    ],
    id: PRODOTTO,
    lesson: [
      text(
        "Se scrivi due tabelle in FROM, il DBMS unisce ogni riga della prima con ogni riga della seconda."
      ),
      text("È il prodotto cartesiano. Le righe si moltiplicano."),
      code("sql", "SELECT *\nFROM Studente, Classe;"),
      text(
        "6 studenti per 3 classi fanno 18 righe. Ada esce tre volte, anche con le classi dove non sta."
      ),
      text(
        "Quasi sempre non è quello che vuoi. Serve una condizione che tenga solo le coppie giuste. È il JOIN."
      ),
    ],
    needs: ["inf.rel.esterna", "inf.sel.select"],
    after: ["inf.dml.phpmyadmin"],
    title: "Il prodotto cartesiano",
    unit: UNIT,
  }),

  skill({
    contains: [
      [PRODOTTO, 1],
      ["inf.sel.select", 1],
    ],
    example: {
      prompt: [text("Mostra il titolo dei corsi e il nome dell’istruttore.")],
      steps: [
        [
          text(
            "Il titolo è in Corso. Il nome è in Istruttore. Le unisce la chiave esterna id_istruttore."
          ),
        ],
        [
          text("Scrivo le due tabelle e la condizione."),
          code(
            "sql",
            "FROM Corso\nINNER JOIN Istruttore\n  ON Corso.id_istruttore = Istruttore.id"
          ),
        ],
        [
          code(
            "sql",
            "SELECT titolo, nome\nFROM Corso\nINNER JOIN Istruttore\n  ON Corso.id_istruttore = Istruttore.id;"
          ),
          table(
            ["titolo", "nome"],
            [
              ["Yoga", "Nadia"],
              ["Pilates", "Nadia"],
              ["Nuoto", "Bruno"],
              ["Danza", "Bruno"],
            ]
          ),
          text("Boxe non c’è, perché non ha un istruttore."),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          text("Devi unire Studente e Classe."),
          code(
            "sql",
            "FROM Studente\nINNER JOIN Classe\n  ON Studente.id_classe = ______"
          ),
        ],
        steps: [
          askWord("Che cosa scrivi al posto della riga?", "Classe.id", [
            "id",
            "Classe.id;",
          ]),
        ],
      },
      queryExercise(
        "Mostra il cognome degli studenti e l’aula della loro classe.",
        scuola,
        "SELECT cognome, aula FROM Studente INNER JOIN Classe ON Studente.id_classe = Classe.id;"
      ),
      queryExercise(
        "Mostra la data di ogni ordine e la città del cliente.",
        negozio,
        "SELECT data, citta FROM Ordine INNER JOIN Cliente ON Ordine.id_cliente = Cliente.id;"
      ),
      queryExercise(
        "Mostra il cognome dello studente e il voto, per ogni voto.",
        scuola,
        "SELECT cognome, voto FROM Voto INNER JOIN Studente ON Voto.id_studente = Studente.id;"
      ),
      queryExercise(
        "Mostra nome, prezzo e pezzi per ogni riga d’ordine. Le tabelle sono Riga e Prodotto.",
        negozio,
        "SELECT nome, prezzo, pezzi FROM Riga INNER JOIN Prodotto ON Riga.codice = Prodotto.codice;"
      ),
      queryExercise(
        "Mostra lo stipendio di ogni impiegato e la città del suo reparto.",
        azienda,
        "SELECT stipendio, citta FROM Impiegato INNER JOIN Reparto ON Impiegato.id_reparto = Reparto.id;"
      ),
      {
        prompt: [
          text(
            "Impiegato ha 6 righe. Tito ha id_reparto NULL. Il reparto Marketing è vuoto."
          ),
          code(
            "sql",
            "SELECT *\nFROM Impiegato\nINNER JOIN Reparto\n  ON Impiegato.id_reparto = Reparto.id;"
          ),
        ],
        steps: [
          askNumber("Quante righe escono?", 5),
          askWord("Tito esce? Scrivi sì o no.", "no"),
        ],
      },
      queryExercise(
        "Mostra data di iscrizione, giorno del corso e titolo del corso per ogni iscrizione.",
        palestra,
        "SELECT data, giorno, titolo FROM Iscrizione INNER JOIN Corso ON Iscrizione.id_corso = Corso.id;"
      ),
    ],
    id: INNER,
    lesson: [
      text("INNER JOIN unisce due tabelle e tiene solo le coppie giuste."),
      code(
        "sql",
        "SELECT cognome, aula\nFROM Studente\nINNER JOIN Classe\n  ON Studente.id_classe = Classe.id;"
      ),
      text("Dopo ON scrivi: chiave esterna uguale a chiave primaria."),
      text("Davanti alla colonna metti il nome della tabella e un punto."),
      text(
        "Chi non ha una riga collegata non esce. Una classe senza studenti non si vede."
      ),
      text("Puoi scrivere JOIN da solo: è la stessa cosa."),
    ],
    needs: [PRODOTTO],
    title: "INNER JOIN",
    unit: UNIT,
  }),

  skill({
    contains: [[INNER, 1]],
    example: {
      prompt: [text("Mostra il nome di ogni studente e il nome della classe.")],
      steps: [
        [
          text(
            "La colonna nome è in tutte e due le tabelle. Se scrivo solo nome il DBMS dà errore."
          ),
        ],
        [
          text("Do un alias alle tabelle: s e c. Poi scrivo s.nome e c.nome."),
          code(
            "sql",
            "SELECT s.nome, c.nome AS classe\nFROM Studente s\nJOIN Classe c ON s.id_classe = c.id;"
          ),
          table(
            ["nome", "classe"],
            [
              ["Ada", "5A"],
              ["Leo", "5A"],
              ["Nina", "5B"],
              ["Ivan", "5B"],
              ["Rita", "4A"],
              ["Aldo", "4A"],
            ]
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          code(
            "sql",
            "SELECT nome\nFROM Impiegato i\nJOIN Reparto r ON i.id_reparto = r.id;"
          ),
          text("Le due tabelle hanno una colonna nome."),
        ],
        steps: [
          askWord("La query funziona? Scrivi sì o no.", "no"),
          askWord("Come scrivi il nome dell’impiegato?", "i.nome", [
            "Impiegato.nome",
          ]),
        ],
      },
      queryExercise(
        "Mostra il nome degli impiegati e il nome del loro reparto.",
        azienda,
        "SELECT i.nome, r.nome FROM Impiegato i JOIN Reparto r ON i.id_reparto = r.id;"
      ),
      queryExercise(
        "Mostra l’id di ogni ordine e il nome del cliente.",
        negozio,
        "SELECT o.id, c.nome FROM Ordine o JOIN Cliente c ON o.id_cliente = c.id;"
      ),
      queryExercise(
        "Mostra il nome della materia e il voto, per ogni voto.",
        scuola,
        "SELECT m.nome, v.voto FROM Voto v JOIN Materia m ON v.id_materia = m.id;"
      ),
      queryExercise(
        "Per ogni iscrizione mostra nome e cognome del socio e la data di iscrizione.",
        palestra,
        "SELECT s.nome, s.cognome, i.data FROM Iscrizione i JOIN Socio s ON i.id_socio = s.id;"
      ),
      queryExercise(
        "Mostra id dell’ordine, nome del prodotto e importo della riga. L’importo è prezzo per pezzi.",
        negozio,
        "SELECT r.id_ordine, p.nome, p.prezzo * r.pezzi AS importo FROM Riga r JOIN Prodotto p ON r.codice = p.codice;"
      ),
    ],
    id: ALIAS,
    lesson: [
      text(
        "Se due tabelle hanno una colonna con lo stesso nome, devi dire quale vuoi."
      ),
      code("sql", "Studente.nome\nClasse.nome"),
      text("Per scrivere meno, dai un alias alla tabella: una lettera basta."),
      code("sql", "FROM Studente s\nJOIN Classe c ON s.id_classe = c.id"),
      text("Da quel momento usi s e c in tutta la query, anche in SELECT."),
      text(
        "Se usi l’alias, non usare più il nome intero: Studente.nome dà errore."
      ),
      text("Con AS puoi rinominare anche le colonne del risultato."),
    ],
    needs: [INNER],
    title: "Alias e colonne con lo stesso nome",
    unit: UNIT,
  }),

  skill({
    contains: [
      [ALIAS, 1],
      ["inf.sel.and-or", 0.5],
      ["inf.sel.order", 0.5],
    ],
    example: {
      prompt: [
        text(
          "Mostra cognome e voto degli studenti con almeno 8. Prima i voti più alti."
        ),
      ],
      steps: [
        [
          text("Prima unisco le tabelle."),
          code("sql", "FROM Studente s\nJOIN Voto v ON v.id_studente = s.id"),
        ],
        [
          text("Poi filtro con WHERE. Alla fine ordino."),
          code(
            "sql",
            "SELECT s.cognome, v.voto\nFROM Studente s\nJOIN Voto v ON v.id_studente = s.id\nWHERE v.voto >= 8\nORDER BY v.voto DESC;"
          ),
          table(
            ["cognome", "voto"],
            [
              ["Moretti", 9],
              ["Moretti", 8],
              ["Serra", 8],
              ["Leone", 8],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra nome e cognome degli studenti della classe 5A.",
        scuola,
        "SELECT s.nome, s.cognome FROM Studente s JOIN Classe c ON s.id_classe = c.id WHERE c.nome = '5A';"
      ),
      queryExercise(
        "Mostra id e data degli ordini fatti dallo Studio Lupi.",
        negozio,
        "SELECT o.id, o.data FROM Ordine o JOIN Cliente c ON o.id_cliente = c.id WHERE c.nome = 'Studio Lupi';"
      ),
      queryExercise(
        "Mostra nome e stipendio degli impiegati del reparto Sviluppo, dallo stipendio più alto al più basso.",
        azienda,
        "SELECT i.nome, i.stipendio FROM Impiegato i JOIN Reparto r ON i.id_reparto = r.id WHERE r.nome = 'Sviluppo' ORDER BY i.stipendio DESC;",
        ordered
      ),
      queryExercise(
        "Mostra cognome dello studente e voto delle insufficienze, cioè i voti sotto il 6.",
        scuola,
        "SELECT s.cognome, v.voto FROM Voto v JOIN Studente s ON v.id_studente = s.id WHERE v.voto < 6;"
      ),
      queryExercise(
        "Mostra nome del cliente e data degli ordini del primo trimestre 2027, dal più vecchio al più nuovo.",
        negozio,
        "SELECT c.nome, o.data FROM Ordine o JOIN Cliente c ON o.id_cliente = c.id WHERE o.data BETWEEN '2027-01-01' AND '2027-03-31' ORDER BY o.data;",
        ordered
      ),
      queryExercise(
        "Mostra titolo e giorno dei corsi di Nadia con almeno 11 posti.",
        palestra,
        "SELECT c.titolo, c.giorno FROM Corso c JOIN Istruttore i ON c.id_istruttore = i.id WHERE i.nome = 'Nadia' AND c.posti >= 11;"
      ),
      queryExercise(
        "Mostra nome e cognome dei soci di Arezzo o Firenze iscritti al corso con id 3, in ordine di cognome.",
        palestra,
        "SELECT s.nome, s.cognome FROM Socio s JOIN Iscrizione i ON i.id_socio = s.id WHERE i.id_corso = 3 AND s.citta IN ('Arezzo', 'Firenze') ORDER BY s.cognome;",
        ordered
      ),
      queryExercise(
        "Mostra in quali giorni della settimana lavora Bruno. Ogni giorno una volta sola.",
        palestra,
        "SELECT DISTINCT c.giorno FROM Corso c JOIN Istruttore i ON c.id_istruttore = i.id WHERE i.nome = 'Bruno';"
      ),
    ],
    id: FILTRI,
    lesson: [
      text("Dopo il JOIN la query continua come sempre. L’ordine è fisso."),
      code(
        "sql",
        "SELECT ...\nFROM ...\nJOIN ... ON ...\nWHERE ...\nORDER BY ...;"
      ),
      text("ON dice come si uniscono le tabelle. WHERE dice quali righe vuoi."),
      text(
        "Il filtro può usare una colonna che non mostri. Filtri per nome della classe e mostri solo gli studenti."
      ),
      text(
        "Un socio con due iscrizioni esce due volte. Se lo vuoi una volta sola, aggiungi DISTINCT."
      ),
    ],
    needs: [ALIAS, "inf.sel.in-between", "inf.sel.order", "inf.sel.distinct"],
    title: "JOIN con WHERE e ORDER BY",
    unit: UNIT,
  }),

  skill({
    contains: [[FILTRI, 1]],
    example: {
      prompt: [
        text("Mostra i soci iscritti ai corsi del lunedì, con il corso."),
      ],
      steps: [
        [
          text(
            "Socio e Corso non si toccano. In mezzo c’è Iscrizione. Le tabelle sono tre."
          ),
        ],
        [
          text("Parto da Socio. Unisco Iscrizione, poi Corso."),
          code(
            "sql",
            "FROM Socio s\nJOIN Iscrizione i ON i.id_socio = s.id\nJOIN Corso c ON i.id_corso = c.id"
          ),
        ],
        [
          code(
            "sql",
            "SELECT s.nome, c.titolo\nFROM Socio s\nJOIN Iscrizione i ON i.id_socio = s.id\nJOIN Corso c ON i.id_corso = c.id\nWHERE c.giorno = 'lunedì';"
          ),
          table(
            ["nome", "titolo"],
            [
              ["Anna", "Yoga"],
              ["Anna", "Nuoto"],
              ["Marta", "Yoga"],
              ["Luca", "Yoga"],
              ["Luca", "Nuoto"],
              ["Sara", "Nuoto"],
              ["Dario", "Nuoto"],
            ]
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          text("Vuoi il nome dei clienti e il nome dei prodotti comprati."),
        ],
        steps: [
          askNumber("Quante tabelle servono?", 4),
          askNumber("Quanti JOIN servono?", 3),
        ],
      },
      queryExercise(
        "Mostra nome del socio e titolo del corso, per ogni iscrizione.",
        palestra,
        "SELECT s.nome, c.titolo FROM Socio s JOIN Iscrizione i ON i.id_socio = s.id JOIN Corso c ON i.id_corso = c.id;"
      ),
      queryExercise(
        "Mostra cognome dello studente, nome della materia e voto, per ogni voto.",
        scuola,
        "SELECT s.cognome, m.nome, v.voto FROM Voto v JOIN Studente s ON v.id_studente = s.id JOIN Materia m ON v.id_materia = m.id;"
      ),
      queryExercise(
        "Mostra nome e ore degli impiegati che lavorano al progetto App.",
        azienda,
        "SELECT i.nome, l.ore FROM Impiegato i JOIN Lavora l ON l.id_impiegato = i.id JOIN Progetto p ON l.id_progetto = p.id WHERE p.nome = 'App';"
      ),
      queryExercise(
        "Mostra cognome e voto degli studenti in Informatica, dal voto più alto. A parità di voto, in ordine di cognome.",
        scuola,
        "SELECT s.cognome, v.voto FROM Voto v JOIN Studente s ON v.id_studente = s.id JOIN Materia m ON v.id_materia = m.id WHERE m.nome = 'Informatica' ORDER BY v.voto DESC, s.cognome;",
        ordered
      ),
      queryExercise(
        "Mostra i nomi dei prodotti comprati dal Bar Centrale, senza ripetizioni.",
        negozio,
        "SELECT DISTINCT p.nome FROM Cliente c JOIN Ordine o ON o.id_cliente = c.id JOIN Riga r ON r.id_ordine = o.id JOIN Prodotto p ON r.codice = p.codice WHERE c.nome = 'Bar Centrale';"
      ),
      queryExercise(
        "Mostra cognome dello studente, nome della classe, materia e voto per i voti da aprile 2027 in poi.",
        scuola,
        "SELECT s.cognome, c.nome, m.nome, v.voto FROM Voto v JOIN Studente s ON v.id_studente = s.id JOIN Classe c ON s.id_classe = c.id JOIN Materia m ON v.id_materia = m.id WHERE v.data >= '2027-04-01';"
      ),
      queryExercise(
        "Mostra nome e cognome dei soci che seguono almeno un corso di Bruno. Ognuno una volta sola.",
        palestra,
        "SELECT DISTINCT s.nome, s.cognome FROM Socio s JOIN Iscrizione i ON i.id_socio = s.id JOIN Corso c ON i.id_corso = c.id JOIN Istruttore t ON c.id_istruttore = t.id WHERE t.nome = 'Bruno';"
      ),
    ],
    id: TRE,
    lesson: [
      text("Con tre tabelle scrivi due JOIN. Con quattro, tre."),
      text("Per un’associazione N:N passi sempre dalla tabella in mezzo."),
      code(
        "sql",
        "SELECT s.nome, c.titolo\nFROM Socio s\nJOIN Iscrizione i ON i.id_socio = s.id\nJOIN Corso c ON i.id_corso = c.id;"
      ),
      text(
        "Come trovare la strada: segna la tabella di ogni dato che ti serve."
      ),
      text(
        "Poi segui le chiavi esterne da una tabella all’altra. Ogni passo è un JOIN."
      ),
      text("Ogni JOIN ha il suo ON, scritto subito dopo."),
    ],
    needs: [FILTRI, "inf.rel.deriva-nn"],
    title: "Unire tre o più tabelle",
    unit: UNIT,
  }),

  skill({
    contains: [[ALIAS, 1]],
    example: {
      prompt: [
        text(
          "Mostra tutti i corsi con il nome dell’istruttore, anche quelli senza istruttore."
        ),
      ],
      steps: [
        [text("Voglio tutti i corsi. Metto Corso a sinistra e uso LEFT JOIN.")],
        [
          code(
            "sql",
            "SELECT c.titolo, i.nome\nFROM Corso c\nLEFT JOIN Istruttore i ON c.id_istruttore = i.id;"
          ),
          table(
            ["titolo", "nome"],
            [
              ["Yoga", "Nadia"],
              ["Pilates", "Nadia"],
              ["Nuoto", "Bruno"],
              ["Boxe", null],
              ["Danza", "Bruno"],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra il nome di tutti gli impiegati e il nome del reparto, anche per chi non ha un reparto.",
        azienda,
        "SELECT i.nome, r.nome FROM Impiegato i LEFT JOIN Reparto r ON i.id_reparto = r.id;"
      ),
      queryExercise(
        "Mostra il nome di tutti i clienti e la data dei loro ordini, anche per chi non ha ordini.",
        negozio,
        "SELECT c.nome, o.data FROM Cliente c LEFT JOIN Ordine o ON o.id_cliente = c.id;"
      ),
      {
        prompt: [
          text(
            "Corso ha 5 righe. Boxe non ha un istruttore. Gli istruttori sono 3, e Carla non ha corsi."
          ),
        ],
        steps: [
          askNumber("Quante righe dà Corso INNER JOIN Istruttore?", 4),
          askNumber("Quante righe dà Corso LEFT JOIN Istruttore?", 5),
          askNumber("Quante righe dà Corso RIGHT JOIN Istruttore?", 5),
        ],
      },
      queryExercise(
        "Mostra tutti gli istruttori con i titoli dei loro corsi, anche chi non ha corsi. Usa RIGHT JOIN, oppure scambia le tabelle.",
        palestra,
        "SELECT i.nome, c.titolo FROM Corso c RIGHT JOIN Istruttore i ON c.id_istruttore = i.id;"
      ),
      queryExercise(
        "Mostra cognome di tutti gli studenti e i loro voti, anche chi non ne ha. Ordina per cognome, poi per voto.",
        scuola,
        "SELECT s.cognome, v.voto FROM Studente s LEFT JOIN Voto v ON v.id_studente = s.id ORDER BY s.cognome, v.voto;",
        ordered
      ),
      queryExercise(
        "Mostra il nome di tutti i progetti e il nome di chi ci lavora. Deve uscire anche il progetto senza nessuno.",
        azienda,
        "SELECT p.nome, i.nome FROM Progetto p LEFT JOIN Lavora l ON l.id_progetto = p.id LEFT JOIN Impiegato i ON l.id_impiegato = i.id;"
      ),
    ],
    id: LEFT,
    lesson: [
      text(
        "INNER JOIN butta via chi non ha una riga collegata. A volte lo vuoi."
      ),
      text(
        "LEFT JOIN tiene tutte le righe della tabella a sinistra, cioè la prima."
      ),
      code(
        "sql",
        "SELECT c.nome, o.data\nFROM Cliente c\nLEFT JOIN Ordine o ON o.id_cliente = c.id;"
      ),
      text("Chi non ha un ordine esce lo stesso. La data è NULL."),
      text("RIGHT JOIN fa il contrario: tiene tutte le righe della seconda."),
      text(
        "Le parole che lo chiedono: «tutti», «anche chi non ha». Se i JOIN sono due, usa LEFT JOIN in entrambi."
      ),
    ],
    needs: [ALIAS, "inf.sel.null"],
    title: "LEFT JOIN e RIGHT JOIN",
    unit: UNIT,
  }),

  skill({
    contains: [[LEFT, 1]],
    example: {
      prompt: [text("Quali corsi non hanno iscritti?")],
      steps: [
        [
          text("Tengo tutti i corsi con LEFT JOIN."),
          code(
            "sql",
            "FROM Corso c\nLEFT JOIN Iscrizione i ON i.id_corso = c.id"
          ),
        ],
        [
          text("Un corso senza iscritti ha NULL nelle colonne di Iscrizione."),
          code(
            "sql",
            "SELECT c.titolo\nFROM Corso c\nLEFT JOIN Iscrizione i ON i.id_corso = c.id\nWHERE i.id_socio IS NULL;"
          ),
          table(["titolo"], [["Danza"]]),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra il nome dei clienti che non hanno fatto ordini.",
        negozio,
        "SELECT c.nome FROM Cliente c LEFT JOIN Ordine o ON o.id_cliente = c.id WHERE o.id IS NULL;"
      ),
      queryExercise(
        "Mostra nome e cognome degli studenti senza voti.",
        scuola,
        "SELECT s.nome, s.cognome FROM Studente s LEFT JOIN Voto v ON v.id_studente = s.id WHERE v.id IS NULL;"
      ),
      queryExercise(
        "Mostra il nome degli istruttori senza corsi.",
        palestra,
        "SELECT i.nome FROM Istruttore i LEFT JOIN Corso c ON c.id_istruttore = i.id WHERE c.id IS NULL;"
      ),
      queryExercise(
        "Mostra il nome dei reparti senza impiegati.",
        azienda,
        "SELECT r.nome FROM Reparto r LEFT JOIN Impiegato i ON i.id_reparto = r.id WHERE i.id IS NULL;"
      ),
      queryExercise(
        "Mostra codice e nome dei prodotti mai venduti.",
        negozio,
        "SELECT p.codice, p.nome FROM Prodotto p LEFT JOIN Riga r ON r.codice = p.codice WHERE r.codice IS NULL;"
      ),
      queryExercise(
        "Mostra nome e cognome dei soci senza iscrizioni, in ordine di cognome.",
        palestra,
        "SELECT s.nome, s.cognome FROM Socio s LEFT JOIN Iscrizione i ON i.id_socio = s.id WHERE i.id_socio IS NULL ORDER BY s.cognome;",
        ordered
      ),
      queryExercise(
        "Mostra il nome delle materie in cui nessuno ha un voto.",
        scuola,
        "SELECT m.nome FROM Materia m LEFT JOIN Voto v ON v.id_materia = m.id WHERE v.id IS NULL;"
      ),
    ],
    id: MANCANTI,
    lesson: [
      text("Per trovare chi non ha righe collegate servono due mosse."),
      text("Prima: LEFT JOIN, così chi non ha legami resta, con NULL."),
      text("Poi: WHERE con IS NULL sulla chiave della seconda tabella."),
      code(
        "sql",
        "SELECT c.nome\nFROM Cliente c\nLEFT JOIN Ordine o ON o.id_cliente = c.id\nWHERE o.id IS NULL;"
      ),
      text(
        "Con INNER JOIN non esce niente: i clienti senza ordini sono già persi."
      ),
      text(
        "Controlla una colonna che non è mai vuota, come la chiave. Altrimenti confondi un dato mancante con un legame mancante."
      ),
    ],
    needs: [LEFT],
    title: "Trovare chi non ha righe collegate",
    unit: UNIT,
  }),

  skill({
    contains: [[LEFT, 1]],
    example: {
      prompt: [
        text(
          "Mostra tutti i corsi e tutti gli istruttori, uniti dove è possibile."
        ),
      ],
      steps: [
        [
          text(
            "LEFT JOIN tiene tutti i corsi. RIGHT JOIN tiene tutti gli istruttori. Mi servono tutti e due."
          ),
        ],
        [
          text("Li unisco con UNION. Le righe doppie escono una volta."),
          code(
            "sql",
            "SELECT c.titolo, i.nome\nFROM Corso c\nLEFT JOIN Istruttore i ON c.id_istruttore = i.id\nUNION\nSELECT c.titolo, i.nome\nFROM Corso c\nRIGHT JOIN Istruttore i ON c.id_istruttore = i.id;"
          ),
        ],
        [text("Escono anche Boxe senza istruttore e Carla senza corsi.")],
      ],
    },
    exercises: [
      queryExercise(
        "Fai un elenco unico, in una colonna sola, con i nomi dei soci e i nomi degli istruttori.",
        palestra,
        "SELECT nome FROM Socio UNION SELECT nome FROM Istruttore;"
      ),
      queryExercise(
        "Fai un elenco unico, in una colonna sola, con i nomi dei reparti e i nomi dei progetti.",
        azienda,
        "SELECT nome FROM Reparto UNION SELECT nome FROM Progetto;"
      ),
      {
        prompt: [
          text(
            "La query A dà 5 righe. La query B ne dà 4. Due righe di A sono anche in B."
          ),
        ],
        steps: [
          askNumber("Quante righe dà A UNION B?", 7),
          askNumber("Quante righe dà A UNION ALL B?", 9),
        ],
      },
      queryExercise(
        "Mostra tutti gli impiegati e tutti i reparti, uniti dove è possibile. Servono nome dell’impiegato e nome del reparto.",
        azienda,
        "SELECT i.nome, r.nome FROM Impiegato i LEFT JOIN Reparto r ON i.id_reparto = r.id UNION SELECT i.nome, r.nome FROM Impiegato i RIGHT JOIN Reparto r ON i.id_reparto = r.id;"
      ),
      queryExercise(
        "Mostra i nomi dei prodotti che costano più di 100 euro e quelli con quantita 0, in un elenco solo e in ordine alfabetico. Usa UNION.",
        negozio,
        "SELECT nome FROM Prodotto WHERE prezzo > 100 UNION SELECT nome FROM Prodotto WHERE quantita = 0 ORDER BY nome;",
        ordered
      ),
      {
        prompt: [
          code(
            "sql",
            "SELECT nome, citta FROM Socio\nUNION\nSELECT nome FROM Istruttore;"
          ),
        ],
        steps: [
          askWord("La query funziona? Scrivi sì o no.", "no"),
          askWord(
            "Che cosa devono avere uguale le due SELECT?",
            "il numero di colonne",
            [
              "numero di colonne",
              "le colonne",
              "colonne",
              "lo stesso numero di colonne",
              "stesso numero di colonne",
              "il numero delle colonne",
            ]
          ),
        ],
      },
    ],
    id: FULL,
    lesson: [
      text("UNION mette le righe di due query una sotto l’altra."),
      code(
        "sql",
        "SELECT nome FROM Socio\nUNION\nSELECT nome FROM Istruttore;"
      ),
      text("Le due SELECT devono avere lo stesso numero di colonne."),
      text("UNION toglie le righe doppie. UNION ALL le tiene."),
      text(
        "FULL JOIN tiene tutte le righe di tutte e due le tabelle. MySQL non ce l’ha."
      ),
      text("In MySQL si ottiene così: LEFT JOIN, poi UNION, poi RIGHT JOIN."),
      text("ORDER BY si scrive una volta sola, alla fine."),
    ],
    needs: [LEFT],
    title: "UNION e FULL JOIN",
    unit: UNIT,
  }),

  skill({
    contains: [
      [ALIAS, 1],
      [LEFT, 0.5],
    ],
    example: {
      prompt: [
        text("Mostra il nome di ogni impiegato e il nome del suo capo."),
      ],
      steps: [
        [
          text(
            "Il capo è un’altra riga della stessa tabella. Uso Impiegato due volte, con due alias."
          ),
        ],
        [
          text(
            "i è l’impiegato, c è il capo. La condizione: id_capo di i è l’id di c."
          ),
          code(
            "sql",
            "SELECT i.nome AS impiegato, c.nome AS capo\nFROM Impiegato i\nJOIN Impiegato c ON i.id_capo = c.id;"
          ),
          table(
            ["impiegato", "capo"],
            [
              ["Enzo", "Vera"],
              ["Pia", "Enzo"],
              ["Ugo", "Vera"],
              ["Lia", "Ugo"],
              ["Tito", "Vera"],
            ]
          ),
        ],
      ],
    },
    exercises: [
      queryExercise(
        "Mostra il nome degli impiegati diretti da Vera.",
        azienda,
        "SELECT i.nome FROM Impiegato i JOIN Impiegato c ON i.id_capo = c.id WHERE c.nome = 'Vera';"
      ),
      queryExercise(
        "Chi è il capo di Lia? Mostra il nome del capo.",
        azienda,
        "SELECT c.nome FROM Impiegato i JOIN Impiegato c ON i.id_capo = c.id WHERE i.nome = 'Lia';"
      ),
      queryExercise(
        "Mostra il nome di tutti gli impiegati e il nome del capo, anche per chi non ha un capo.",
        azienda,
        "SELECT i.nome, c.nome FROM Impiegato i LEFT JOIN Impiegato c ON i.id_capo = c.id;"
      ),
      queryExercise(
        "Mostra il nome degli impiegati e del capo, solo se il capo guadagna almeno 700 euro in più.",
        azienda,
        "SELECT i.nome, c.nome FROM Impiegato i JOIN Impiegato c ON i.id_capo = c.id WHERE c.stipendio >= i.stipendio + 700;"
      ),
      queryExercise(
        "Mostra il nome degli impiegati che dirigono almeno una persona. Ognuno una volta sola.",
        azienda,
        "SELECT DISTINCT c.nome FROM Impiegato i JOIN Impiegato c ON i.id_capo = c.id;"
      ),
      queryExercise(
        "Mostra le coppie di studenti della stessa classe. Servono i due nomi. Ogni coppia deve uscire una volta sola: usa a.id < b.id.",
        scuola,
        "SELECT a.nome, b.nome FROM Studente a JOIN Studente b ON a.id_classe = b.id_classe WHERE a.id < b.id;"
      ),
    ],
    id: SELF,
    lesson: [
      text("Un’associazione ricorsiva si legge unendo la tabella a se stessa."),
      text(
        "La scrivi due volte, con due alias diversi. Fai finta che siano due tabelle."
      ),
      code("sql", "FROM Impiegato i\nJOIN Impiegato c ON i.id_capo = c.id"),
      text("Scegli alias che dicono il ruolo: i per impiegato, c per capo."),
      text(
        "L’errore tipico è invertire la condizione. La chiave esterna id_capo è dell’impiegato. La chiave id è del capo."
      ),
    ],
    needs: [LEFT, "inf.rel.deriva-ricorsiva"],
    title: "Una tabella unita a se stessa",
    unit: UNIT,
  }),

  theory({
    after: [TRE],
    id: ALGEBRA,
    items: [
      recall(
        `${ALGEBRA}.selezione`,
        "Quale operazione dell’algebra relazionale sceglie le righe?",
        "selezione",
        ["la selezione"]
      ),
      recall(
        `${ALGEBRA}.proiezione`,
        "Quale operazione dell’algebra relazionale sceglie le colonne?",
        "proiezione",
        ["la proiezione"]
      ),
      recall(
        `${ALGEBRA}.calcolo`,
        "Quale linguaggio formale descrive il risultato con una formula logica, senza dire i passi?",
        "calcolo relazionale",
        ["il calcolo relazionale"]
      ),
      explain(
        `${ALGEBRA}.operazioni`,
        "Quali sono le tre operazioni principali dell’algebra relazionale? A che cosa corrispondono in SQL?",
        "La selezione sceglie le righe che rispettano una condizione, come WHERE. La proiezione sceglie le colonne, come l’elenco dopo SELECT. Il join unisce due tabelle secondo una condizione, come JOIN con ON.",
        [
          ["selezione", "La selezione sceglie le righe, come WHERE"],
          [
            "proiezione",
            "La proiezione sceglie le colonne, come l’elenco di SELECT",
          ],
          ["join", "Il join unisce due relazioni con una condizione"],
        ],
        [["risultato", "Il risultato di ogni operazione è una nuova relazione"]]
      ),
    ],
    lesson: [
      text(
        "L’algebra relazionale è la teoria dietro a SQL. Ogni operazione prende tabelle e dà una tabella nuova."
      ),
      table(
        ["operazione", "simbolo", "che cosa fa", "in SQL"],
        [
          ["selezione", "σ", "sceglie le righe", "WHERE"],
          ["proiezione", "π", "sceglie le colonne", "SELECT"],
          ["join", "⋈", "unisce due tabelle", "JOIN ... ON"],
        ]
      ),
      text("Attenzione al nome: la selezione non è SELECT. È WHERE."),
      text(
        "La proiezione toglie anche le righe doppie. In SQL serve DISTINCT."
      ),
      text(
        "Il join naturale unisce le righe che hanno lo stesso valore nelle colonne con lo stesso nome."
      ),
      text(
        "L’algebra dice i passi da fare: è procedurale. Il calcolo relazionale dice solo quali righe vuoi, con una formula: è dichiarativo."
      ),
    ],
    title: "L’algebra relazionale: selezione, proiezione, join",
    unit: UNIT,
  }),

  theory({
    after: [ALGEBRA, FULL],
    id: INSIEMI,
    items: [
      recall(
        `${INSIEMI}.differenza`,
        "Quale operazione dà le righe che sono in A ma non in B?",
        "differenza",
        ["la differenza", "EXCEPT", "MINUS"]
      ),
      recall(
        `${INSIEMI}.intersezione`,
        "Quale operazione dà le righe che sono sia in A sia in B?",
        "intersezione",
        ["l’intersezione", "INTERSECT"]
      ),
      explain(
        `${INSIEMI}.elenco`,
        "Quali operazioni insiemistiche si possono fare tra due relazioni? Quando sono possibili?",
        "L’unione dà le righe di A e di B senza doppioni. L’intersezione dà le righe comuni. La differenza dà le righe di A che non sono in B. Servono relazioni compatibili, con lo stesso numero di colonne e gli stessi domini. Il prodotto cartesiano unisce ogni riga di A con ogni riga di B e funziona sempre.",
        [
          ["unione", "L’unione dà le righe di entrambe, senza doppioni"],
          ["intersezione", "L’intersezione dà le righe comuni"],
          [
            "differenza",
            "La differenza dà le righe della prima che non sono nella seconda",
          ],
          [
            "compatibili",
            "Le relazioni devono avere le stesse colonne, cioè essere compatibili",
          ],
        ],
        [["prodotto", "Il prodotto cartesiano unisce ogni riga con ogni riga"]]
      ),
    ],
    lesson: [
      text(
        "Una relazione è un insieme di righe. Valgono le operazioni sugli insiemi."
      ),
      table(
        ["operazione", "che cosa dà"],
        [
          ["unione", "le righe di A e di B, senza doppioni"],
          ["intersezione", "le righe che sono in tutte e due"],
          ["differenza", "le righe di A che non sono in B"],
          ["prodotto", "ogni riga di A con ogni riga di B"],
        ]
      ),
      text(
        "Per le prime tre servono relazioni compatibili: stesso numero di colonne e stessi domini."
      ),
      text(
        "Esempio: A sono gli iscritti a Yoga, B gli iscritti a Nuoto. La differenza A meno B sono gli iscritti solo a Yoga."
      ),
      text(
        "In SQL l’unione è UNION. Intersezione e differenza sono INTERSECT ed EXCEPT, in MySQL dalla versione 8.0.31."
      ),
      text("Un join è un prodotto cartesiano seguito da una selezione."),
    ],
    title: "Unione, intersezione, differenza e prodotto",
    unit: UNIT,
  }),
];
