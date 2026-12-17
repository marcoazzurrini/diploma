import {
  askPage,
  askWord,
  code,
  paragraphs,
  skill,
  table,
  text,
} from "./build.ts";
import type { Exercise } from "./build.ts";
import { negozio, palestra, prodotti, soci } from "./databases.ts";

/**
 * Unit 15: the page that reads and writes the database, which every second
 * paper asks for. Pages run against a real copy of the tables, and the rows
 * they leave behind are compared with the ones the solution leaves.
 */

const UNIT = "PHP e il database";

const CONNESSIONE = "inf.pdb.connessione";
const SELECT = "inf.pdb.select";
const TABELLA = "inf.pdb.tabella";
const PREPARED = "inf.pdb.prepared";
const INSERT = "inf.pdb.insert";
const UPDATE = "inf.pdb.update";
const DELETE = "inf.pdb.delete";
const REGISTRAZIONE = "inf.pdb.registrazione";
const LOGIN = "inf.pdb.login";
const LOGOUT = "inf.pdb.logout";

type Page = Parameters<typeof askPage>[1];

const connect = (database: string) =>
  `$conn = new mysqli("localhost", "root", "", "${database}");\n`;

/**
 * An exercise answered with one page. `database` is the name the learner must
 * connect to, `setup` the tables that are really there.
 */
const page = (
  request: string,
  database: string,
  setup: string,
  solution: string,
  requests: Page["requests"],
  probes: NonNullable<Page["probes"]> = []
): Exercise => ({
  prompt: paragraphs(request),
  steps: [
    askPage("Scrivi la pagina", {
      probes,
      requests,
      setup,
      solution: `<?php\n${solution.replace("CONNETTI\n", connect(database))}`,
    }),
  ],
});

/** Accounts. The passwords are girasole7 for Ada and montagna9 for Leo. */
const utenti = `CREATE TABLE Utente (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(40) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  ruolo VARCHAR(10) NOT NULL DEFAULT 'socio'
);
INSERT INTO Utente (email, password, ruolo) VALUES
  ('ada@example.com', '$2y$04$qTzD7o62aZxyjkZe2F8Rd.VtWx308FnU9VI/4PgMPYDcJGOvTl9Aq', 'admin'),
  ('leo@example.com', '$2y$04$BU/zrNh4D2oOCWqK6KVxpOPZo2OxoRx1mKV3A6NmDiK2PR3k8r8vC', 'socio');
`;

const TABELLA_UTENTE =
  "La tabella è Utente(id, email, password, ruolo), nel database sito.";

const TABELLA_SOCIO =
  "La tabella è Socio(id, nome, cognome, citta, nascita, telefono), nel database palestra.";

const TABELLA_PRODOTTO =
  "La tabella è Prodotto(codice, nome, categoria, prezzo, quantita), nel database negozio.";

const righeSocio = {
  says: "Le righe di Socio non sono quelle giuste.",
  sql: "SELECT nome, cognome, citta, nascita, telefono FROM Socio ORDER BY id",
};

const righeProdotto = {
  says: "Le righe di Prodotto non sono quelle giuste.",
  sql: "SELECT codice, nome, categoria, prezzo, quantita FROM Prodotto ORDER BY codice",
};

const righeUtente = {
  says: "Le righe di Utente non sono quelle giuste.",
  sql: "SELECT email, ruolo FROM Utente ORDER BY id",
};

const passwordCifrate = {
  says: "La password va salvata con password_hash, non in chiaro.",
  sql: "SELECT COUNT(*) FROM Utente WHERE password LIKE '$2y$%' OR password LIKE '$argon2%'",
};

export const phpDatabase = [
  skill({
    after: ["inf.web.redirect", "inf.dml.insert"],
    example: {
      prompt: [
        text(
          "Collegati al database palestra, sul computer locale, con utente root e password vuota."
        ),
      ],
      steps: [
        [
          text("Servono quattro valori: server, utente, password, database."),
          code(
            "php",
            '<?php\n$conn = new mysqli("localhost", "root", "", "palestra");'
          ),
        ],
        [
          text("Se qualcosa non va, mi fermo con un messaggio."),
          code(
            "php",
            '<?php\n$conn = new mysqli("localhost", "root", "", "palestra");\nif ($conn->connect_error) {\n  die("Connessione non riuscita");\n}\necho "Connesso";'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          code(
            "php",
            '$conn = new mysqli("localhost", "gestore", "abc", "negozio");'
          ),
        ],
        steps: [
          askWord("Qual è il nome del database?", "negozio"),
          askWord("Qual è il nome dell’utente?", "gestore"),
          askWord("Qual è il server?", "localhost"),
        ],
      },
      page(
        "Collegati al database palestra su localhost, con utente root e password vuota. Poi mostra «Connesso».",
        "palestra",
        soci,
        'CONNETTI\necho "Connesso";',
        [{ shows: ["Connesso"] }]
      ),
      {
        prompt: [
          code("php", '$conn = new mysqli("localhost", "root", "palestra");'),
        ],
        steps: [
          askWord(
            "Mancano dei dati. Che cosa legge PHP al posto della password?",
            "palestra"
          ),
        ],
      },
      page(
        "Collegati al database palestra. Se c’è un errore fermati con die e «Connessione non riuscita». Altrimenti mostra «Pronto».",
        "palestra",
        soci,
        'CONNETTI\nif ($conn->connect_error) {\n  die("Connessione non riuscita");\n}\necho "Pronto";',
        [{ hides: ["non riuscita"], shows: ["Pronto"] }]
      ),
      {
        prompt: [
          text(
            "Tutte le pagine usano la stessa connessione. La scrivi in db.php."
          ),
        ],
        steps: [
          askWord(
            "Quale istruzione carica db.php in un’altra pagina e si ferma se manca?",
            "require",
            ["require_once", 'require "db.php"', 'require "db.php";']
          ),
          askWord(
            "Cambi la password del database. Quanti file devi modificare?",
            "1",
            ["uno", "un file", "uno solo"]
          ),
        ],
      },
      page(
        "Collegati al database palestra. Poi mostra quanti soci ci sono, così: «Soci: 7». Usa la query SELECT COUNT(*) AS n FROM Socio, con query e fetch_assoc.",
        "palestra",
        soci,
        'CONNETTI\n$ris = $conn->query("SELECT COUNT(*) AS n FROM Socio");\n$riga = $ris->fetch_assoc();\necho "Soci: " . $riga["n"];',
        [{ shows: ["Soci: 7"] }]
      ),
    ],
    id: CONNESSIONE,
    lesson: [
      text(
        "PHP parla con MySQL attraverso mysqli. Prima di tutto si apre la connessione."
      ),
      code("php", '$conn = new mysqli("localhost", "root", "", "palestra");'),
      table(
        ["posto", "che cosa va"],
        [
          ["1", "il server"],
          ["2", "l’utente"],
          ["3", "la password"],
          ["4", "il nome del database"],
        ]
      ),
      text(
        "$conn è l’oggetto connessione. La freccia -> chiede qualcosa a un oggetto."
      ),
      code(
        "php",
        'if ($conn->connect_error) {\n  die("Connessione non riuscita");\n}'
      ),
      text("die mostra un messaggio e ferma la pagina."),
      text(
        "Di solito la connessione sta in un file a parte, per esempio db.php. Le altre pagine lo caricano."
      ),
      code("php", 'require "db.php";'),
    ],
    needs: ["inf.web.post"],
    title: "Collegarsi a MySQL con mysqli",
    unit: UNIT,
  }),

  skill({
    contains: [
      [CONNESSIONE, 1],
      ["inf.php.while", 0.5],
    ],
    example: {
      prompt: [text("Mostra nome e cognome di tutti i soci, uno per riga.")],
      steps: [
        [
          text("Mi collego e mando la query. Il risultato va in $ris."),
          code(
            "php",
            '$conn = new mysqli("localhost", "root", "", "palestra");\n$ris = $conn->query("SELECT nome, cognome FROM Socio");'
          ),
        ],
        [
          text(
            "fetch_assoc dà una riga alla volta. Quando le righe finiscono dà null, e il ciclo si ferma."
          ),
          code(
            "php",
            '<?php\n$conn = new mysqli("localhost", "root", "", "palestra");\n$ris = $conn->query("SELECT nome, cognome FROM Socio");\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<p>" . $riga["nome"] . " " . $riga["cognome"] . "</p>";\n}'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          code(
            "php",
            '$ris = $conn->query("SELECT nome, citta FROM Socio");\nwhile ($riga = $ris->fetch_assoc()) {\n  echo $riga["?"];\n}'
          ),
        ],
        steps: [
          askWord(
            "Vuoi mostrare la città. Che cosa metti al posto del punto di domanda?",
            "citta"
          ),
          askWord("Quale metodo legge una riga?", "fetch_assoc", [
            "fetch_assoc()",
          ]),
          askWord("La tabella ha 7 righe. Quanti giri fa il ciclo?", "7", [
            "sette",
          ]),
        ],
      },
      page(
        `Mostra il nome di tutti i soci, ognuno in un paragrafo. ${TABELLA_SOCIO}`,
        "palestra",
        soci,
        'CONNETTI\n$ris = $conn->query("SELECT nome FROM Socio");\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<p>" . $riga["nome"] . "</p>";\n}',
        [{ shows: ["Anna", "Marta", "Luca", "Elena"] }]
      ),
      page(
        `Mostra nome e prezzo dei prodotti disponibili, cioè con quantita maggiore di 0. ${TABELLA_PRODOTTO}`,
        "negozio",
        prodotti,
        'CONNETTI\n$ris = $conn->query("SELECT nome, prezzo FROM Prodotto WHERE quantita > 0");\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<p>" . $riga["nome"] . " " . $riga["prezzo"] . "</p>";\n}',
        [
          {
            hides: ["Cuffie", "Sedia"],
            shows: ["Mouse 15", "Monitor 180", "Lampada 25"],
          },
        ]
      ),
      page(
        `Mostra il prezzo medio dei prodotti, con due decimali, così: «Prezzo medio: 69.38». ${TABELLA_PRODOTTO}`,
        "negozio",
        prodotti,
        'CONNETTI\n$ris = $conn->query("SELECT ROUND(AVG(prezzo), 2) AS media FROM Prodotto");\n$riga = $ris->fetch_assoc();\necho "Prezzo medio: " . $riga["media"];',
        [{ shows: ["Prezzo medio: 69.38"] }]
      ),
      page(
        `Mostra i soci di Pisa. Se non ce ne sono mostra «Nessun socio». Usa num_rows. ${TABELLA_SOCIO}`,
        "palestra",
        soci,
        'CONNETTI\n$ris = $conn->query("SELECT nome FROM Socio WHERE citta = \'Pisa\'");\nif ($ris->num_rows == 0) {\n  echo "Nessun socio";\n}\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<p>" . $riga["nome"] . "</p>";\n}',
        [{ shows: ["Nessun socio"] }]
      ),
      page(
        "Mostra ogni corso con il nome del suo istruttore, così: «Yoga con Nadia». Le tabelle sono Corso(id, titolo, giorno, posti, id_istruttore) e Istruttore(id, nome), nel database palestra.",
        "palestra",
        palestra,
        'CONNETTI\n$ris = $conn->query("SELECT titolo, nome FROM Corso JOIN Istruttore ON Corso.id_istruttore = Istruttore.id");\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<p>" . $riga["titolo"] . " con " . $riga["nome"] . "</p>";\n}',
        [
          {
            hides: ["Boxe", "Carla"],
            shows: ["Yoga con Nadia", "Pilates con Nadia", "Danza con Bruno"],
          },
        ]
      ),
    ],
    id: SELECT,
    lesson: [
      text(
        "Per leggere dei dati servono tre passi: connessione, query, ciclo."
      ),
      code(
        "php",
        '$ris = $conn->query("SELECT nome, citta FROM Socio");\nwhile ($riga = $ris->fetch_assoc()) {\n  echo $riga["nome"] . "<br>";\n}'
      ),
      text(
        "$ris contiene il risultato. fetch_assoc prende una riga alla volta."
      ),
      text(
        "$riga è un array associativo. Le chiavi sono i nomi delle colonne della SELECT."
      ),
      text("Se la query dà una riga sola, il ciclo non serve."),
      text("Per un calcolo dai un nome alla colonna con AS."),
      code(
        "php",
        '$ris = $conn->query("SELECT COUNT(*) AS n FROM Socio");\n$riga = $ris->fetch_assoc();\necho $riga["n"];'
      ),
      text("$ris->num_rows dice quante righe ci sono."),
    ],
    needs: [CONNESSIONE, "inf.join.inner"],
    title: "Eseguire una SELECT e mostrare le righe",
    unit: UNIT,
  }),

  skill({
    contains: [
      [SELECT, 1],
      ["inf.html.elenchi", 1],
    ],
    example: {
      prompt: [text("Mostra nome e città dei soci in una tabella HTML.")],
      steps: [
        [
          text("Prima del ciclo apro la tabella e scrivo le intestazioni."),
          code(
            "php",
            'echo "<table>";\necho "<tr><th>Nome</th><th>Città</th></tr>";'
          ),
        ],
        [
          text(
            "Nel ciclo scrivo una riga tr per ogni socio. Dopo il ciclo chiudo."
          ),
          code(
            "php",
            'while ($riga = $ris->fetch_assoc()) {\n  echo "<tr>";\n  echo "<td>" . htmlspecialchars($riga["nome"]) . "</td>";\n  echo "<td>" . htmlspecialchars($riga["citta"]) . "</td>";\n  echo "</tr>";\n}\necho "</table>";'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          text(
            "La query dà 5 righe e 3 colonne. La tabella HTML ha anche l’intestazione."
          ),
        ],
        steps: [
          askWord(
            "Dove va il tag table: prima del ciclo o nel ciclo?",
            "prima del ciclo",
            ["prima"]
          ),
          askWord("Quanti tr escono in tutto?", "6", ["sei"]),
          askWord("Quanti td escono in tutto?", "15", ["quindici"]),
        ],
      },
      page(
        `Mostra i prodotti in una tabella HTML con le intestazioni Nome e Prezzo. ${TABELLA_PRODOTTO}`,
        "negozio",
        prodotti,
        'CONNETTI\n$ris = $conn->query("SELECT nome, prezzo FROM Prodotto");\necho "<table>";\necho "<tr><th>Nome</th><th>Prezzo</th></tr>";\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<tr><td>" . htmlspecialchars($riga["nome"]) . "</td><td>" . $riga["prezzo"] . "</td></tr>";\n}\necho "</table>";',
        [{ shows: ["Nome Prezzo", "Mouse 15", "Sedia 120"] }]
      ),
      page(
        `Mostra i soci in una tabella con le intestazioni Cognome, Nome e Città, in ordine di cognome. ${TABELLA_SOCIO}`,
        "palestra",
        soci,
        'CONNETTI\n$ris = $conn->query("SELECT cognome, nome, citta FROM Socio ORDER BY cognome");\necho "<table>";\necho "<tr><th>Cognome</th><th>Nome</th><th>Città</th></tr>";\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<tr>";\n  echo "<td>" . htmlspecialchars($riga["cognome"]) . "</td>";\n  echo "<td>" . htmlspecialchars($riga["nome"]) . "</td>";\n  echo "<td>" . htmlspecialchars($riga["citta"]) . "</td>";\n  echo "</tr>";\n}\necho "</table>";',
        [
          {
            shows: [
              "Cognome Nome Città",
              "Bianchi Marta Firenze Conti Elena Arezzo",
              "Rossi Anna Arezzo Rossini Dario",
            ],
          },
        ]
      ),
      page(
        `Scrivi un menu a discesa con name corso. Le scelte sono i titoli dei corsi e il value è l’id. La tabella è Corso(id, titolo, giorno, posti, id_istruttore), nel database palestra.`,
        "palestra",
        palestra,
        'CONNETTI\n$ris = $conn->query("SELECT id, titolo FROM Corso");\necho "<select name=\'corso\'>";\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<option value=\'" . $riga["id"] . "\'>" . htmlspecialchars($riga["titolo"]) . "</option>";\n}\necho "</select>";',
        [{ shows: ["Yoga", "Pilates", "Nuoto", "Boxe", "Danza"] }]
      ),
      page(
        "Mostra in una tabella ogni corso e il numero di iscritti, anche quelli con zero iscritti. Le colonne sono Corso e Iscritti. Le tabelle sono Corso(id, titolo, giorno, posti, id_istruttore) e Iscrizione(id_socio, id_corso, data), nel database palestra.",
        "palestra",
        palestra,
        'CONNETTI\n$sql = "SELECT titolo, COUNT(id_socio) AS iscritti\n        FROM Corso LEFT JOIN Iscrizione ON Corso.id = Iscrizione.id_corso\n        GROUP BY Corso.id, titolo";\n$ris = $conn->query($sql);\necho "<table>";\necho "<tr><th>Corso</th><th>Iscritti</th></tr>";\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<tr><td>" . htmlspecialchars($riga["titolo"]) . "</td><td>" . $riga["iscritti"] . "</td></tr>";\n}\necho "</table>";',
        [{ shows: ["Corso Iscritti", "Yoga 3", "Nuoto 4", "Danza 0"] }]
      ),
      page(
        `Mostra i prodotti in una tabella con Nome e Stato. Lo stato è «Esaurito» se la quantita è 0, altrimenti «Disponibile». ${TABELLA_PRODOTTO}`,
        "negozio",
        prodotti,
        'CONNETTI\n$ris = $conn->query("SELECT nome, quantita FROM Prodotto");\necho "<table>";\necho "<tr><th>Nome</th><th>Stato</th></tr>";\nwhile ($riga = $ris->fetch_assoc()) {\n  $stato = "Disponibile";\n  if ($riga["quantita"] == 0) {\n    $stato = "Esaurito";\n  }\n  echo "<tr><td>" . htmlspecialchars($riga["nome"]) . "</td><td>$stato</td></tr>";\n}\necho "</table>";',
        [{ shows: ["Mouse Disponibile", "Cuffie Esaurito", "Sedia Esaurito"] }]
      ),
    ],
    id: TABELLA,
    lesson: [
      text(
        "Nella seconda prova devi spesso mostrare il risultato di una query in una tabella."
      ),
      table(
        ["quando", "che cosa scrivi"],
        [
          ["prima del ciclo", "table e la riga delle intestazioni"],
          ["nel ciclo", "una riga tr con le celle td"],
          ["dopo il ciclo", "la chiusura di table"],
        ]
      ),
      code(
        "php",
        'echo "<table>";\necho "<tr><th>Nome</th></tr>";\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<tr><td>" . htmlspecialchars($riga["nome"]) . "</td></tr>";\n}\necho "</table>";'
      ),
      text(
        "htmlspecialchars protegge la pagina, se nel testo ci sono simboli come <."
      ),
      text("Lo stesso schema vale per gli elenchi e per i menu a discesa."),
    ],
    needs: [SELECT, "inf.agg.group-join"],
    title: "Mostrare i risultati in una tabella HTML",
    unit: UNIT,
  }),

  skill({
    contains: [[SELECT, 1]],
    example: {
      prompt: [text("Mostra i soci della città che arriva con GET.")],
      steps: [
        [
          text("Nella query metto un punto di domanda al posto del dato."),
          code(
            "php",
            '$stmt = $conn->prepare("SELECT nome FROM Socio WHERE citta = ?");'
          ),
        ],
        [
          text("Collego il dato: s vuol dire testo. Poi eseguo."),
          code(
            "php",
            '$stmt->bind_param("s", $_GET["citta"]);\n$stmt->execute();'
          ),
        ],
        [
          text("Con get_result ho il risultato, come prima."),
          code(
            "php",
            '$ris = $stmt->get_result();\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<p>" . htmlspecialchars($riga["nome"]) . "</p>";\n}'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          text("Quale lettera usi in bind_param? Scrivi s, i oppure d."),
        ],
        steps: [
          askWord("Un cognome", "s"),
          askWord("Un id", "i"),
          askWord("Un prezzo con i centesimi", "d"),
        ],
      },
      {
        prompt: [
          code(
            "php",
            '$stmt = $conn->prepare("SELECT * FROM Libro WHERE autore = ? AND anno > ?");\n$stmt->bind_param("...", $autore, $anno);'
          ),
        ],
        steps: [
          askWord("Che cosa scrivi al posto dei puntini?", "si"),
          askWord("Dopo bind_param, quale metodo esegue la query?", "execute", [
            "execute()",
          ]),
        ],
      },
      page(
        `Arriva citta con GET. Mostra il nome dei soci di quella città. ${TABELLA_SOCIO}`,
        "palestra",
        soci,
        'CONNETTI\n$stmt = $conn->prepare("SELECT nome FROM Socio WHERE citta = ?");\n$stmt->bind_param("s", $_GET["citta"]);\n$stmt->execute();\n$ris = $stmt->get_result();\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<p>" . htmlspecialchars($riga["nome"]) . "</p>";\n}',
        [
          {
            get: { citta: "Arezzo" },
            hides: ["Marta", "Paolo"],
            shows: ["Anna", "Luca", "Elena"],
          },
          { get: { citta: "Siena" }, hides: ["Anna"], shows: ["Paolo"] },
        ]
      ),
      page(
        `Arriva id con GET. Mostra nome e cognome del socio con quell’id. Se non esiste mostra «Socio non trovato». ${TABELLA_SOCIO}`,
        "palestra",
        soci,
        'CONNETTI\n$stmt = $conn->prepare("SELECT nome, cognome FROM Socio WHERE id = ?");\n$stmt->bind_param("i", $_GET["id"]);\n$stmt->execute();\n$riga = $stmt->get_result()->fetch_assoc();\nif ($riga) {\n  echo htmlspecialchars($riga["nome"] . " " . $riga["cognome"]);\n} else {\n  echo "Socio non trovato";\n}',
        [
          { get: { id: "3" }, hides: ["Anna"], shows: ["Luca Neri"] },
          { get: { id: "99" }, shows: ["Socio non trovato"] },
        ]
      ),
      page(
        `Arrivano categoria e massimo con GET. Mostra i prodotti di quella categoria che costano al più quel prezzo. ${TABELLA_PRODOTTO}`,
        "negozio",
        prodotti,
        'CONNETTI\n$stmt = $conn->prepare("SELECT nome FROM Prodotto WHERE categoria = ? AND prezzo <= ?");\n$stmt->bind_param("sd", $_GET["categoria"], $_GET["massimo"]);\n$stmt->execute();\n$ris = $stmt->get_result();\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<p>" . htmlspecialchars($riga["nome"]) . "</p>";\n}',
        [
          {
            get: { categoria: "audio", massimo: "60" },
            hides: ["Cassa", "Mouse"],
            shows: ["Cuffie", "Microfono"],
          },
          {
            get: { categoria: "computer", massimo: "20" },
            hides: ["Tastiera"],
            shows: ["Mouse"],
          },
        ]
      ),
      page(
        `Arriva testo con GET. Mostra i prodotti che hanno quel testo nel nome. Usa LIKE e aggiungi i simboli % alla variabile, non alla query. ${TABELLA_PRODOTTO}`,
        "negozio",
        prodotti,
        'CONNETTI\n$cerca = "%" . $_GET["testo"] . "%";\n$stmt = $conn->prepare("SELECT nome FROM Prodotto WHERE nome LIKE ?");\n$stmt->bind_param("s", $cerca);\n$stmt->execute();\n$ris = $stmt->get_result();\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<p>" . htmlspecialchars($riga["nome"]) . "</p>";\n}',
        [
          {
            get: { testo: "mo" },
            hides: ["Cassa"],
            shows: ["Mouse", "Monitor"],
          },
          { get: { testo: "cas" }, hides: ["Mouse"], shows: ["Cassa"] },
        ]
      ),
    ],
    id: PREPARED,
    lesson: [
      text(
        "Se nella query c’è un dato dell’utente, non incollarlo nel testo. Usa una query preparata."
      ),
      code(
        "php",
        '$stmt = $conn->prepare("SELECT nome FROM Socio WHERE citta = ?");\n$stmt->bind_param("s", $citta);\n$stmt->execute();\n$ris = $stmt->get_result();'
      ),
      text("Il punto di domanda è il posto del dato. Non va tra virgolette."),
      text("bind_param vuole una lettera per ogni dato, poi le variabili."),
      table(
        ["lettera", "tipo"],
        [
          ["s", "testo o data"],
          ["i", "numero intero"],
          ["d", "numero decimale"],
        ]
      ),
      text(
        "Il dato arriva al database separato dalla query. Così nessuno può cambiare la tua query."
      ),
    ],
    needs: [SELECT],
    title: "Le query preparate",
    unit: UNIT,
  }),

  skill({
    contains: [[PREPARED, 1]],
    example: {
      prompt: [
        text("Un form manda nome e cognome con POST. Aggiungi l’istruttore."),
        text(
          "La tabella è Istruttore(id, nome, cognome). L’id è AUTO_INCREMENT."
        ),
      ],
      steps: [
        [
          text("Preparo la INSERT. L’id non c’è, perché lo mette il database."),
          code(
            "php",
            '$stmt = $conn->prepare("INSERT INTO Istruttore (nome, cognome) VALUES (?, ?)");\n$stmt->bind_param("ss", $_POST["nome"], $_POST["cognome"]);\n$stmt->execute();'
          ),
        ],
        [
          text(
            "Alla fine mando all’elenco, così chi ricarica non inserisce due volte."
          ),
          code("php", 'header("Location: istruttori.php");\nexit;'),
        ],
      ],
    },
    exercises: [
      page(
        `Arrivano codice, nome, categoria, prezzo e quantita con POST. Inserisci il prodotto e mostra «Prodotto inserito». ${TABELLA_PRODOTTO}`,
        "negozio",
        prodotti,
        'CONNETTI\n$stmt = $conn->prepare("INSERT INTO Prodotto (codice, nome, categoria, prezzo, quantita) VALUES (?, ?, ?, ?, ?)");\n$stmt->bind_param("sssdi", $_POST["codice"], $_POST["nome"], $_POST["categoria"], $_POST["prezzo"], $_POST["quantita"]);\n$stmt->execute();\necho "Prodotto inserito";',
        [
          {
            post: {
              categoria: "casa",
              codice: "P09",
              nome: "Vaso",
              prezzo: "18.5",
              quantita: "6",
            },
            shows: ["Prodotto inserito"],
          },
        ],
        [righeProdotto]
      ),
      page(
        `Arrivano nome, cognome, citta e nascita con POST. Inserisci il socio, senza telefono, e manda a soci.php. ${TABELLA_SOCIO}`,
        "palestra",
        soci,
        'CONNETTI\n$stmt = $conn->prepare("INSERT INTO Socio (nome, cognome, citta, nascita) VALUES (?, ?, ?, ?)");\n$stmt->bind_param("ssss", $_POST["nome"], $_POST["cognome"], $_POST["citta"], $_POST["nascita"]);\n$stmt->execute();\nheader("Location: soci.php");\nexit;',
        [
          {
            post: {
              citta: "Lucca",
              cognome: "D'Amico",
              nascita: "2001-04-09",
              nome: "Gino",
            },
            redirect: "soci.php",
          },
        ],
        [righeSocio]
      ),
      {
        prompt: [
          code(
            "php",
            '$stmt = $conn->prepare("INSERT INTO Voto (voto, data) VALUES (?, ?)");\n$stmt->bind_param("is", $voto, $data);'
          ),
        ],
        steps: [
          askWord(
            "La riga non viene inserita. Quale istruzione manca?",
            "execute",
            ["$stmt->execute();", "$stmt->execute()", "execute()"]
          ),
        ],
      },
      page(
        `Arrivano nome, cognome, citta e nascita con POST. Se nome o cognome è vuoto mostra «Dati mancanti» e non inserire niente. Altrimenti inserisci il socio e mostra «Socio inserito». ${TABELLA_SOCIO}`,
        "palestra",
        soci,
        '$nome = trim($_POST["nome"] ?? "");\n$cognome = trim($_POST["cognome"] ?? "");\nif ($nome == "" || $cognome == "") {\n  die("Dati mancanti");\n}\nCONNETTI\n$stmt = $conn->prepare("INSERT INTO Socio (nome, cognome, citta, nascita) VALUES (?, ?, ?, ?)");\n$stmt->bind_param("ssss", $nome, $cognome, $_POST["citta"], $_POST["nascita"]);\n$stmt->execute();\necho "Socio inserito";',
        [
          {
            post: {
              citta: "Pisa",
              cognome: "Riva",
              nascita: "1999-10-01",
              nome: "Olga",
            },
            shows: ["Socio inserito"],
          },
          {
            post: {
              citta: "Pisa",
              cognome: "Riva",
              nascita: "1999-10-01",
              nome: "",
            },
            hides: ["inserito"],
            shows: ["Dati mancanti"],
          },
        ],
        [righeSocio]
      ),
      page(
        "Nella sessione c’è id_socio. Arriva id_corso con POST. Iscrivi il socio al corso, con la data di oggi, e mostra «Iscrizione riuscita». La tabella è Iscrizione(id_socio, id_corso, data), nel database palestra.",
        "palestra",
        palestra,
        'session_start();\nCONNETTI\n$stmt = $conn->prepare("INSERT INTO Iscrizione (id_socio, id_corso, data) VALUES (?, ?, CURDATE())");\n$stmt->bind_param("ii", $_SESSION["id_socio"], $_POST["id_corso"]);\n$stmt->execute();\necho "Iscrizione riuscita";',
        [
          {
            post: { id_corso: "5" },
            session: { id_socio: "4" },
            shows: ["Iscrizione riuscita"],
          },
        ],
        [
          {
            says: "Le righe di Iscrizione non sono quelle giuste.",
            sql: "SELECT id_socio, id_corso FROM Iscrizione ORDER BY id_socio, id_corso",
          },
        ]
      ),
      page(
        "Arrivano id_cliente, codice e pezzi con POST. Crea un ordine con la data di oggi. Poi aggiungi la riga dell’ordine, usando $conn->insert_id. Mostra «Ordine » e il numero. Le tabelle sono Ordine(id, data, id_cliente) e Riga(id_ordine, codice, pezzi), nel database negozio.",
        "negozio",
        negozio,
        'CONNETTI\n$stmt = $conn->prepare("INSERT INTO Ordine (data, id_cliente) VALUES (CURDATE(), ?)");\n$stmt->bind_param("i", $_POST["id_cliente"]);\n$stmt->execute();\n$ordine = $conn->insert_id;\n\n$stmt = $conn->prepare("INSERT INTO Riga (id_ordine, codice, pezzi) VALUES (?, ?, ?)");\n$stmt->bind_param("isi", $ordine, $_POST["codice"], $_POST["pezzi"]);\n$stmt->execute();\necho "Ordine $ordine";',
        [
          {
            post: { codice: "P07", id_cliente: "4", pezzi: "2" },
            shows: ["Ordine 6"],
          },
        ],
        [
          {
            says: "Manca l’ordine, o ha il cliente sbagliato.",
            sql: "SELECT id, id_cliente FROM Ordine ORDER BY id",
          },
          {
            says: "Le righe dell’ordine non sono quelle giuste.",
            sql: "SELECT id_ordine, codice, pezzi FROM Riga ORDER BY id_ordine, codice",
          },
        ]
      ),
    ],
    id: INSERT,
    lesson: [
      text(
        "Un form manda i dati con POST. La pagina li mette nel database con una INSERT preparata."
      ),
      code(
        "php",
        '$stmt = $conn->prepare("INSERT INTO Socio (nome, citta) VALUES (?, ?)");\n$stmt->bind_param("ss", $_POST["nome"], $_POST["citta"]);\n$stmt->execute();'
      ),
      text("Qui get_result non serve: una INSERT non dà righe."),
      text("L’ordine dei passi è sempre questo."),
      table(
        ["passo", "che cosa fai"],
        [
          ["1", "controlli i dati"],
          ["2", "esegui la INSERT"],
          ["3", "mandi a un’altra pagina"],
        ]
      ),
      text(
        "$conn->insert_id dà l’id appena creato. Serve se devi usarlo in un’altra tabella."
      ),
    ],
    needs: [PREPARED, "inf.dml.insert"],
    title: "Inserire i dati di un form",
    unit: UNIT,
  }),

  skill({
    contains: [[INSERT, 0.5]],
    example: {
      prompt: [
        text(
          "Cambia il telefono di un socio. Arrivano id e telefono con POST."
        ),
      ],
      steps: [
        [
          text("Prima il nuovo valore, poi la condizione."),
          code(
            "php",
            '$stmt = $conn->prepare("UPDATE Socio SET telefono = ? WHERE id = ?");'
          ),
        ],
        [
          text("I dati vanno nello stesso ordine dei punti di domanda."),
          code(
            "php",
            '$stmt->bind_param("si", $_POST["telefono"], $_POST["id"]);\n$stmt->execute();'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          code(
            "php",
            '$stmt = $conn->prepare("UPDATE Prodotto SET prezzo = ? WHERE codice = ?");\n$stmt->bind_param("sd", $codice, $prezzo);'
          ),
        ],
        steps: [
          askWord(
            "Le variabili sono in ordine sbagliato. Quale va per prima?",
            "$prezzo"
          ),
          askWord("Quali lettere scrivi, nell’ordine giusto?", "ds"),
        ],
      },
      page(
        `Arrivano id e citta con POST. Cambia la città del socio e mostra «Salvato». ${TABELLA_SOCIO}`,
        "palestra",
        soci,
        'CONNETTI\n$stmt = $conn->prepare("UPDATE Socio SET citta = ? WHERE id = ?");\n$stmt->bind_param("si", $_POST["citta"], $_POST["id"]);\n$stmt->execute();\necho "Salvato";',
        [{ post: { citta: "Prato", id: "4" }, shows: ["Salvato"] }],
        [righeSocio]
      ),
      page(
        `Arrivano codice e pezzi con POST. Togli quei pezzi dalla quantita del prodotto e mostra «Aggiornato». ${TABELLA_PRODOTTO}`,
        "negozio",
        prodotti,
        'CONNETTI\n$stmt = $conn->prepare("UPDATE Prodotto SET quantita = quantita - ? WHERE codice = ?");\n$stmt->bind_param("is", $_POST["pezzi"], $_POST["codice"]);\n$stmt->execute();\necho "Aggiornato";',
        [{ post: { codice: "P01", pezzi: "3" }, shows: ["Aggiornato"] }],
        [righeProdotto]
      ),
      page(
        `Arriva id con GET. Mostra un form con il campo telefono già pieno con il numero del socio. Sopra il form scrivi «Telefono di» e il nome. ${TABELLA_SOCIO}`,
        "palestra",
        soci,
        'CONNETTI\n$stmt = $conn->prepare("SELECT nome, telefono FROM Socio WHERE id = ?");\n$stmt->bind_param("i", $_GET["id"]);\n$stmt->execute();\n$riga = $stmt->get_result()->fetch_assoc();\necho "<p>Telefono di " . htmlspecialchars($riga["nome"]) . "</p>";\necho "<form action=\'salva.php\' method=\'post\'>";\necho "<input type=\'hidden\' name=\'id\' value=\'" . htmlspecialchars($_GET["id"]) . "\'>";\necho "<input type=\'text\' name=\'telefono\' value=\'" . htmlspecialchars($riga["telefono"]) . "\'>";\necho "<button type=\'submit\'>Salva</button>";\necho "</form>";',
        [
          { get: { id: "1" }, shows: ["Telefono di Anna"] },
          { get: { id: "5" }, shows: ["Telefono di Sara"] },
        ]
      ),
      page(
        `Arrivano id e citta con POST. Cambia la città. Se affected_rows è 0 mostra «Socio non trovato», altrimenti «Salvato». ${TABELLA_SOCIO}`,
        "palestra",
        soci,
        'CONNETTI\n$stmt = $conn->prepare("UPDATE Socio SET citta = ? WHERE id = ?");\n$stmt->bind_param("si", $_POST["citta"], $_POST["id"]);\n$stmt->execute();\nif ($stmt->affected_rows == 0) {\n  echo "Socio non trovato";\n} else {\n  echo "Salvato";\n}',
        [
          { post: { citta: "Prato", id: "2" }, shows: ["Salvato"] },
          {
            hides: ["Salvato"],
            post: { citta: "Prato", id: "50" },
            shows: ["Socio non trovato"],
          },
        ],
        [righeSocio]
      ),
      page(
        `Nella sessione c’è id_socio. Arrivano telefono e citta con POST. L’utente modifica i propri dati. Se non ha fatto l’accesso manda a login.php, altrimenti salva e manda a profilo.php. ${TABELLA_SOCIO}`,
        "palestra",
        soci,
        'session_start();\nif (!isset($_SESSION["id_socio"])) {\n  header("Location: login.php");\n  exit;\n}\nCONNETTI\n$stmt = $conn->prepare("UPDATE Socio SET telefono = ?, citta = ? WHERE id = ?");\n$stmt->bind_param("ssi", $_POST["telefono"], $_POST["citta"], $_SESSION["id_socio"]);\n$stmt->execute();\nheader("Location: profilo.php");\nexit;',
        [
          {
            post: { citta: "Roma", telefono: "055 999" },
            redirect: "profilo.php",
            session: { id_socio: "2" },
          },
          {
            post: { citta: "Roma", telefono: "055 999" },
            redirect: "login.php",
          },
        ],
        [righeSocio]
      ),
    ],
    id: UPDATE,
    lesson: [
      text("La UPDATE preparata funziona come la INSERT."),
      code(
        "php",
        '$stmt = $conn->prepare("UPDATE Socio SET citta = ? WHERE id = ?");\n$stmt->bind_param("si", $citta, $id);\n$stmt->execute();'
      ),
      text(
        "Attenzione all’ordine: il primo dato va nel primo punto di domanda."
      ),
      text("Di solito servono due pagine."),
      table(
        ["pagina", "che cosa fa"],
        [
          ["modifica.php", "legge la riga e riempie il form"],
          ["salva.php", "riceve i dati ed esegue la UPDATE"],
        ]
      ),
      text(
        "L’id passa dal form in un campo hidden. Se l’utente modifica i propri dati, prendi l’id dalla sessione."
      ),
      text("$stmt->affected_rows dice quante righe sono cambiate."),
    ],
    needs: [INSERT, "inf.web.redirect"],
    title: "Modificare una riga",
    unit: UNIT,
  }),

  skill({
    contains: [[UPDATE, 0.5]],
    example: {
      prompt: [text("Accanto a ogni prodotto metti un pulsante «Elimina».")],
      steps: [
        [
          text("Ogni riga ha un piccolo form con il codice nascosto."),
          code(
            "html",
            '<form action="elimina.php" method="post">\n  <input type="hidden" name="codice" value="P04">\n  <button type="submit">Elimina</button>\n</form>'
          ),
        ],
        [
          text("elimina.php riceve il codice ed esegue la DELETE."),
          code(
            "php",
            '$stmt = $conn->prepare("DELETE FROM Prodotto WHERE codice = ?");\n$stmt->bind_param("s", $_POST["codice"]);\n$stmt->execute();\nheader("Location: prodotti.php");\nexit;'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [code("php", '$conn->query("DELETE FROM Socio");')],
        steps: [
          askWord("Quante righe cancella: una, nessuna o tutte?", "tutte"),
          askWord("Quale parola di SQL manca?", "WHERE"),
        ],
      },
      page(
        `Arriva codice con POST. Cancella il prodotto e mostra «Eliminato». ${TABELLA_PRODOTTO}`,
        "negozio",
        prodotti,
        'CONNETTI\n$stmt = $conn->prepare("DELETE FROM Prodotto WHERE codice = ?");\n$stmt->bind_param("s", $_POST["codice"]);\n$stmt->execute();\necho "Eliminato";',
        [{ post: { codice: "P04" }, shows: ["Eliminato"] }],
        [righeProdotto]
      ),
      page(
        `Arriva id con POST. Cancella il socio e manda a soci.php. ${TABELLA_SOCIO}`,
        "palestra",
        soci,
        'CONNETTI\n$stmt = $conn->prepare("DELETE FROM Socio WHERE id = ?");\n$stmt->bind_param("i", $_POST["id"]);\n$stmt->execute();\nheader("Location: soci.php");\nexit;',
        [{ post: { id: "6" }, redirect: "soci.php" }],
        [righeSocio]
      ),
      page(
        "Nella sessione c’è id_socio. Arriva id_corso con POST. Cancella solo l’iscrizione di quel socio a quel corso. Mostra «Iscrizione cancellata». La tabella è Iscrizione(id_socio, id_corso, data), nel database palestra.",
        "palestra",
        palestra,
        'session_start();\nCONNETTI\n$stmt = $conn->prepare("DELETE FROM Iscrizione WHERE id_socio = ? AND id_corso = ?");\n$stmt->bind_param("ii", $_SESSION["id_socio"], $_POST["id_corso"]);\n$stmt->execute();\necho "Iscrizione cancellata";',
        [
          {
            post: { id_corso: "3" },
            session: { id_socio: "3" },
            shows: ["Iscrizione cancellata"],
          },
        ],
        [
          {
            says: "Le righe di Iscrizione non sono quelle giuste.",
            sql: "SELECT id_socio, id_corso FROM Iscrizione ORDER BY id_socio, id_corso",
          },
        ]
      ),
      page(
        `Solo chi ha ruolo admin nella sessione può cancellare. Arriva id con POST. Agli altri mostra «Accesso negato». All’admin mostra «Eliminato» dopo la cancellazione del socio. ${TABELLA_SOCIO}`,
        "palestra",
        soci,
        'session_start();\nif (!isset($_SESSION["ruolo"]) || $_SESSION["ruolo"] != "admin") {\n  die("Accesso negato");\n}\nCONNETTI\n$stmt = $conn->prepare("DELETE FROM Socio WHERE id = ?");\n$stmt->bind_param("i", $_POST["id"]);\n$stmt->execute();\necho "Eliminato";',
        [
          {
            post: { id: "4" },
            session: { ruolo: "admin" },
            shows: ["Eliminato"],
          },
          {
            hides: ["Eliminato"],
            post: { id: "4" },
            session: { ruolo: "socio" },
            shows: ["Accesso negato"],
          },
          {
            hides: ["Eliminato"],
            post: { id: "4" },
            shows: ["Accesso negato"],
          },
        ],
        [righeSocio]
      ),
      page(
        "Arriva id di un corso con POST. Se il corso ha iscritti mostra «Corso con iscritti» e non cancellarlo. Altrimenti cancellalo e mostra «Eliminato». Le tabelle sono Corso(id, titolo, giorno, posti, id_istruttore) e Iscrizione(id_socio, id_corso, data), nel database palestra.",
        "palestra",
        palestra,
        'CONNETTI\n$stmt = $conn->prepare("SELECT COUNT(*) AS n FROM Iscrizione WHERE id_corso = ?");\n$stmt->bind_param("i", $_POST["id"]);\n$stmt->execute();\n$riga = $stmt->get_result()->fetch_assoc();\nif ($riga["n"] > 0) {\n  die("Corso con iscritti");\n}\n$stmt = $conn->prepare("DELETE FROM Corso WHERE id = ?");\n$stmt->bind_param("i", $_POST["id"]);\n$stmt->execute();\necho "Eliminato";',
        [
          { post: { id: "5" }, shows: ["Eliminato"] },
          {
            hides: ["Eliminato"],
            post: { id: "1" },
            shows: ["Corso con iscritti"],
          },
        ],
        [
          {
            says: "Le righe di Corso non sono quelle giuste.",
            sql: "SELECT id, titolo FROM Corso ORDER BY id",
          },
        ]
      ),
    ],
    id: DELETE,
    lesson: [
      text(
        "La DELETE preparata vuole la condizione. Senza WHERE cancelli tutta la tabella."
      ),
      code(
        "php",
        '$stmt = $conn->prepare("DELETE FROM Socio WHERE id = ?");\n$stmt->bind_param("i", $_POST["id"]);\n$stmt->execute();'
      ),
      text(
        "Usa un form con POST, non un link. Un link usa GET, e un programma che segue i link cancellerebbe i dati."
      ),
      text(
        "Se altre tabelle usano quella riga, la chiave esterna può bloccare la cancellazione."
      ),
      text(
        "Prima di cancellare controlla chi è l’utente e se ne ha il diritto."
      ),
    ],
    needs: [UPDATE, "inf.web.protette"],
    title: "Cancellare una riga",
    unit: UNIT,
  }),

  skill({
    contains: [
      [INSERT, 1],
      ["inf.web.controlli", 0.5],
    ],
    example: {
      prompt: [
        text("Arrivano email e password con POST. Registra l’utente."),
        text(TABELLA_UTENTE),
      ],
      steps: [
        [
          text(
            "Trasformo la password. Nel database non va mai il testo scritto dall’utente."
          ),
          code(
            "php",
            '$hash = password_hash($_POST["password"], PASSWORD_DEFAULT);'
          ),
        ],
        [
          text("Inserisco l’email e l’hash."),
          code(
            "php",
            '$stmt = $conn->prepare("INSERT INTO Utente (email, password) VALUES (?, ?)");\n$stmt->bind_param("ss", $_POST["email"], $hash);\n$stmt->execute();\nheader("Location: login.php");\nexit;'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          code("php", '$hash = password_hash("girasole7", PASSWORD_DEFAULT);'),
        ],
        steps: [
          askWord(
            "Dall’hash si può tornare alla password? Scrivi sì o no.",
            "no"
          ),
          askWord(
            "Quale valore salvi nel database? Scrivi password o hash.",
            "hash",
            ["$hash"]
          ),
          askWord(
            "L’hash è lungo 60 caratteri o più. VARCHAR(20) va bene? Scrivi sì o no.",
            "no"
          ),
        ],
      },
      page(
        `Arrivano email e password con POST. Registra l’utente e mostra «Registrato». ${TABELLA_UTENTE}`,
        "sito",
        utenti,
        'CONNETTI\n$hash = password_hash($_POST["password"], PASSWORD_DEFAULT);\n$stmt = $conn->prepare("INSERT INTO Utente (email, password) VALUES (?, ?)");\n$stmt->bind_param("ss", $_POST["email"], $hash);\n$stmt->execute();\necho "Registrato";',
        [
          {
            post: { email: "eva@example.com", password: "tramonto5" },
            shows: ["Registrato"],
          },
        ],
        [righeUtente, passwordCifrate]
      ),
      page(
        `Arrivano email e password con POST. Se la password ha meno di 8 caratteri mostra «Password troppo corta» e non registrare. Altrimenti registra e manda a login.php. ${TABELLA_UTENTE}`,
        "sito",
        utenti,
        'if (strlen($_POST["password"]) < 8) {\n  die("Password troppo corta");\n}\nCONNETTI\n$hash = password_hash($_POST["password"], PASSWORD_DEFAULT);\n$stmt = $conn->prepare("INSERT INTO Utente (email, password) VALUES (?, ?)");\n$stmt->bind_param("ss", $_POST["email"], $hash);\n$stmt->execute();\nheader("Location: login.php");\nexit;',
        [
          {
            post: { email: "eva@example.com", password: "tramonto5" },
            redirect: "login.php",
          },
          {
            post: { email: "eva@example.com", password: "sole" },
            shows: ["Password troppo corta"],
          },
        ],
        [righeUtente, passwordCifrate]
      ),
      page(
        `Arriva email con POST. Mostra «Email già usata» se esiste già un utente con quell’email, altrimenti «Email libera». ${TABELLA_UTENTE}`,
        "sito",
        utenti,
        'CONNETTI\n$stmt = $conn->prepare("SELECT id FROM Utente WHERE email = ?");\n$stmt->bind_param("s", $_POST["email"]);\n$stmt->execute();\nif ($stmt->get_result()->num_rows > 0) {\n  echo "Email già usata";\n} else {\n  echo "Email libera";\n}',
        [
          { post: { email: "leo@example.com" }, shows: ["Email già usata"] },
          { post: { email: "eva@example.com" }, shows: ["Email libera"] },
        ]
      ),
      page(
        `Registrazione completa. Arrivano email e password con POST. Se l’email esiste già mostra «Email già usata». Altrimenti registra l’utente e manda a login.php. ${TABELLA_UTENTE}`,
        "sito",
        utenti,
        'CONNETTI\n$stmt = $conn->prepare("SELECT id FROM Utente WHERE email = ?");\n$stmt->bind_param("s", $_POST["email"]);\n$stmt->execute();\nif ($stmt->get_result()->num_rows > 0) {\n  die("Email già usata");\n}\n$hash = password_hash($_POST["password"], PASSWORD_DEFAULT);\n$stmt = $conn->prepare("INSERT INTO Utente (email, password) VALUES (?, ?)");\n$stmt->bind_param("ss", $_POST["email"], $hash);\n$stmt->execute();\nheader("Location: login.php");\nexit;',
        [
          {
            post: { email: "eva@example.com", password: "tramonto5" },
            redirect: "login.php",
          },
          {
            post: { email: "ada@example.com", password: "tramonto5" },
            shows: ["Email già usata"],
          },
        ],
        [righeUtente, passwordCifrate]
      ),
      page(
        `Arrivano email, password e conferma con POST. Email non valida: «Email non valida». Password diverse: «Le password non coincidono». Altrimenti registra e mostra «Registrato». ${TABELLA_UTENTE}`,
        "sito",
        utenti,
        'if (!filter_var($_POST["email"], FILTER_VALIDATE_EMAIL)) {\n  die("Email non valida");\n}\nif ($_POST["password"] != $_POST["conferma"]) {\n  die("Le password non coincidono");\n}\nCONNETTI\n$hash = password_hash($_POST["password"], PASSWORD_DEFAULT);\n$stmt = $conn->prepare("INSERT INTO Utente (email, password) VALUES (?, ?)");\n$stmt->bind_param("ss", $_POST["email"], $hash);\n$stmt->execute();\necho "Registrato";',
        [
          {
            post: {
              conferma: "tramonto5",
              email: "eva@example.com",
              password: "tramonto5",
            },
            shows: ["Registrato"],
          },
          {
            post: {
              conferma: "tramonto5",
              email: "eva",
              password: "tramonto5",
            },
            shows: ["Email non valida"],
          },
          {
            post: {
              conferma: "tramonto6",
              email: "eva@example.com",
              password: "tramonto5",
            },
            shows: ["Le password non coincidono"],
          },
        ],
        [righeUtente, passwordCifrate]
      ),
    ],
    id: REGISTRAZIONE,
    lesson: [
      text(
        "Registrare un utente è una INSERT, con un passo in più per la password."
      ),
      code(
        "php",
        '$hash = password_hash($_POST["password"], PASSWORD_DEFAULT);'
      ),
      text(
        "password_hash trasforma la password in un testo lungo, l’hash. Dall’hash non si torna indietro."
      ),
      text(
        "Nel database salvi l’hash, mai la password. Se qualcuno ruba i dati, non può leggerle."
      ),
      table(
        ["passo", "che cosa fai"],
        [
          ["1", "controlli email e password"],
          ["2", "cerchi se l’email esiste già"],
          ["3", "calcoli l’hash"],
          ["4", "esegui la INSERT"],
          ["5", "mandi al login"],
        ]
      ),
      text("La colonna password sia VARCHAR(255). L’email sia UNIQUE."),
    ],
    needs: [INSERT, "inf.web.controlli", "inf.web.redirect"],
    title: "La registrazione con password_hash",
    unit: UNIT,
  }),

  skill({
    contains: [
      [REGISTRAZIONE, 0.5],
      [PREPARED, 1],
      ["inf.web.sessioni", 1],
    ],
    example: {
      prompt: [
        text(
          "Arrivano email e password con POST. Controlla se l’utente può entrare."
        ),
        text(TABELLA_UTENTE),
      ],
      steps: [
        [
          text("Cerco l’utente solo con l’email."),
          code(
            "php",
            '$stmt = $conn->prepare("SELECT id, password FROM Utente WHERE email = ?");\n$stmt->bind_param("s", $_POST["email"]);\n$stmt->execute();\n$utente = $stmt->get_result()->fetch_assoc();'
          ),
        ],
        [
          text(
            "password_verify confronta la password scritta con l’hash salvato."
          ),
          code(
            "php",
            'if ($utente && password_verify($_POST["password"], $utente["password"])) {'
          ),
        ],
        [
          text("Se va bene salvo l’id nella sessione e mando alla home."),
          code(
            "php",
            '  $_SESSION["id_utente"] = $utente["id"];\n  header("Location: home.php");\n  exit;\n}\necho "Email o password sbagliata";'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Durante il login.")],
        steps: [
          askWord(
            "Quale funzione confronta la password con l’hash?",
            "password_verify"
          ),
          askWord("Con quale colonna cerchi l’utente?", "email", ["l’email"]),
          askWord("Dove salvi che l’utente è entrato?", "sessione", [
            "nella sessione",
            "$_SESSION",
            "in $_SESSION",
          ]),
        ],
      },
      page(
        "Arriva password con POST. L’hash salvato è nella variabile $hash, che calcoli con password_hash dalla parola girasole7. Mostra «Giusta» o «Sbagliata».",
        "sito",
        "",
        '$hash = password_hash("girasole7", PASSWORD_DEFAULT);\nif (password_verify($_POST["password"], $hash)) {\n  echo "Giusta";\n} else {\n  echo "Sbagliata";\n}',
        [
          { post: { password: "girasole7" }, shows: ["Giusta"] },
          { post: { password: "girasole8" }, shows: ["Sbagliata"] },
        ]
      ),
      page(
        `Arrivano email e password con POST. Mostra «Accesso riuscito» o «Email o password sbagliata». ${TABELLA_UTENTE}`,
        "sito",
        utenti,
        'CONNETTI\n$stmt = $conn->prepare("SELECT password FROM Utente WHERE email = ?");\n$stmt->bind_param("s", $_POST["email"]);\n$stmt->execute();\n$utente = $stmt->get_result()->fetch_assoc();\nif ($utente && password_verify($_POST["password"], $utente["password"])) {\n  echo "Accesso riuscito";\n} else {\n  echo "Email o password sbagliata";\n}',
        [
          {
            post: { email: "ada@example.com", password: "girasole7" },
            shows: ["Accesso riuscito"],
          },
          {
            post: { email: "ada@example.com", password: "montagna9" },
            shows: ["Email o password sbagliata"],
          },
          {
            post: { email: "eva@example.com", password: "girasole7" },
            shows: ["Email o password sbagliata"],
          },
        ]
      ),
      page(
        `Login completo. Arrivano email e password con POST. Se sono giuste salva l’id nella sessione, con la chiave id_utente, e manda a home.php. Altrimenti mostra «Email o password sbagliata». ${TABELLA_UTENTE}`,
        "sito",
        utenti,
        'session_start();\nCONNETTI\n$stmt = $conn->prepare("SELECT id, password FROM Utente WHERE email = ?");\n$stmt->bind_param("s", $_POST["email"]);\n$stmt->execute();\n$utente = $stmt->get_result()->fetch_assoc();\nif ($utente && password_verify($_POST["password"], $utente["password"])) {\n  $_SESSION["id_utente"] = $utente["id"];\n  header("Location: home.php");\n  exit;\n}\necho "Email o password sbagliata";',
        [
          {
            post: { email: "leo@example.com", password: "montagna9" },
            redirect: "home.php",
            sessionAfter: { id_utente: "2" },
          },
          {
            post: { email: "leo@example.com", password: "girasole7" },
            sessionWithout: ["id_utente"],
            shows: ["Email o password sbagliata"],
          },
        ]
      ),
      page(
        `Login con i ruoli. Se email e password sono giuste salva id_utente e ruolo nella sessione. Poi manda l’admin a pannello.php e gli altri a home.php. Altrimenti mostra «Accesso negato». ${TABELLA_UTENTE}`,
        "sito",
        utenti,
        'session_start();\nCONNETTI\n$stmt = $conn->prepare("SELECT id, password, ruolo FROM Utente WHERE email = ?");\n$stmt->bind_param("s", $_POST["email"]);\n$stmt->execute();\n$utente = $stmt->get_result()->fetch_assoc();\nif (!$utente || !password_verify($_POST["password"], $utente["password"])) {\n  die("Accesso negato");\n}\n$_SESSION["id_utente"] = $utente["id"];\n$_SESSION["ruolo"] = $utente["ruolo"];\nif ($utente["ruolo"] == "admin") {\n  header("Location: pannello.php");\n} else {\n  header("Location: home.php");\n}\nexit;',
        [
          {
            post: { email: "ada@example.com", password: "girasole7" },
            redirect: "pannello.php",
            sessionAfter: { id_utente: "1", ruolo: "admin" },
          },
          {
            post: { email: "leo@example.com", password: "montagna9" },
            redirect: "home.php",
            sessionAfter: { id_utente: "2", ruolo: "socio" },
          },
          {
            post: { email: "leo@example.com", password: "sbagliata" },
            sessionWithout: ["id_utente"],
            shows: ["Accesso negato"],
          },
        ]
      ),
      page(
        `La pagina home.php. Nella sessione c’è id_utente. Se manca manda a login.php. Altrimenti leggi l’email dal database e mostra «Ciao» e l’email. ${TABELLA_UTENTE}`,
        "sito",
        utenti,
        'session_start();\nif (!isset($_SESSION["id_utente"])) {\n  header("Location: login.php");\n  exit;\n}\nCONNETTI\n$stmt = $conn->prepare("SELECT email FROM Utente WHERE id = ?");\n$stmt->bind_param("i", $_SESSION["id_utente"]);\n$stmt->execute();\n$utente = $stmt->get_result()->fetch_assoc();\necho "Ciao " . htmlspecialchars($utente["email"]);',
        [
          { session: { id_utente: "2" }, shows: ["Ciao leo@example.com"] },
          { redirect: "login.php" },
        ]
      ),
    ],
    id: LOGIN,
    lesson: [
      text("Il login ha tre passi."),
      table(
        ["passo", "come"],
        [
          ["trova l’utente", "SELECT con l’email"],
          ["controlla la password", "password_verify"],
          ["ricorda chi è", "$_SESSION"],
        ]
      ),
      code(
        "php",
        'if ($utente && password_verify($_POST["password"], $utente["password"])) {\n  $_SESSION["id_utente"] = $utente["id"];\n}'
      ),
      text(
        "Non confrontare gli hash con ==. La stessa password dà ogni volta un hash diverso."
      ),
      text(
        "$utente è null se l’email non esiste. Per questo lo controlli per primo."
      ),
      text(
        "Usa un messaggio solo per i due errori. Non dire quale dei due dati è sbagliato."
      ),
    ],
    needs: [REGISTRAZIONE, "inf.web.sessioni"],
    title: "Il login con password_verify",
    unit: UNIT,
  }),

  skill({
    contains: [[LOGIN, 0.5]],
    example: {
      prompt: [text("Scrivi logout.php. Alla fine l’utente torna al login.")],
      steps: [
        [
          text("Anche per chiudere la sessione devo prima aprirla."),
          code("php", "<?php\nsession_start();"),
        ],
        [
          text("Svuoto i dati, chiudo la sessione e mando al login."),
          code(
            "php",
            '<?php\nsession_start();\nsession_unset();\nsession_destroy();\nheader("Location: login.php");\nexit;'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Scrivi il nome della funzione PHP, senza parentesi.")],
        steps: [
          askWord("Apre la sessione", "session_start"),
          askWord("Svuota tutte le variabili della sessione", "session_unset"),
          askWord("Elimina la sessione dal server", "session_destroy"),
        ],
      },
      page(
        "Chiudi la sessione e mostra «Sei uscito».",
        "sito",
        "",
        'session_start();\nsession_unset();\nsession_destroy();\necho "Sei uscito";',
        [
          {
            session: { id_utente: "1", ruolo: "admin" },
            sessionWithout: ["id_utente", "ruolo"],
            shows: ["Sei uscito"],
          },
        ]
      ),
      page(
        "Scrivi logout.php: chiudi la sessione e manda a index.php.",
        "sito",
        "",
        'session_start();\nsession_unset();\nsession_destroy();\nheader("Location: index.php");\nexit;',
        [
          {
            redirect: "index.php",
            session: { id_utente: "1" },
            sessionWithout: ["id_utente"],
          },
        ]
      ),
      {
        prompt: [
          code(
            "php",
            '<?php\nsession_destroy();\nheader("Location: login.php");'
          ),
        ],
        steps: [
          askWord(
            "Dà un errore. Quale funzione manca in cima?",
            "session_start"
          ),
          askWord("Quale istruzione è meglio mettere alla fine?", "exit", [
            "exit;",
            "die",
          ]),
        ],
      },
      page(
        "Una pagina sola per uscire. Se l’indirizzo contiene conferma chiudi la sessione e manda a login.php. Altrimenti mostra «Vuoi uscire?» e un link a logout.php?conferma=1.",
        "sito",
        "",
        'session_start();\nif (isset($_GET["conferma"])) {\n  session_unset();\n  session_destroy();\n  header("Location: login.php");\n  exit;\n}\necho "<p>Vuoi uscire?</p>";\necho "<a href=\'logout.php?conferma=1\'>Sì</a>";',
        [
          {
            session: { id_utente: "1" },
            sessionAfter: { id_utente: "1" },
            shows: ["Vuoi uscire?"],
          },
          {
            get: { conferma: "1" },
            redirect: "login.php",
            session: { id_utente: "1" },
            sessionWithout: ["id_utente"],
          },
        ]
      ),
      page(
        `L’utente cancella il suo account. Nella sessione c’è id_utente. Cancella la sua riga, chiudi la sessione e manda a index.php. ${TABELLA_UTENTE}`,
        "sito",
        utenti,
        'session_start();\nCONNETTI\n$stmt = $conn->prepare("DELETE FROM Utente WHERE id = ?");\n$stmt->bind_param("i", $_SESSION["id_utente"]);\n$stmt->execute();\nsession_unset();\nsession_destroy();\nheader("Location: index.php");\nexit;',
        [
          {
            redirect: "index.php",
            session: { id_utente: "2" },
            sessionWithout: ["id_utente"],
          },
        ],
        [righeUtente]
      ),
    ],
    id: LOGOUT,
    lesson: [
      text(
        "Uscire vuol dire chiudere la sessione. Così il server non riconosce più l’utente."
      ),
      code(
        "php",
        '<?php\nsession_start();\nsession_unset();\nsession_destroy();\nheader("Location: login.php");\nexit;'
      ),
      table(
        ["funzione", "che cosa fa"],
        [
          ["session_start", "apre la sessione di questo utente"],
          ["session_unset", "svuota $_SESSION"],
          ["session_destroy", "elimina i dati sul server"],
        ]
      ),
      text(
        "Per togliere un solo dato basta unset, e la sessione resta aperta."
      ),
      text(
        "Adesso hai tutto il percorso: registrazione, login, pagina riservata, logout."
      ),
    ],
    needs: [LOGIN],
    title: "Il logout",
    unit: UNIT,
  }),
];
