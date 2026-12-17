import {
  askPage,
  askReason,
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
import { libri, soci } from "./databases.ts";

/**
 * Unit 16: where an application lives, how it is made of layers, and how it is
 * attacked and defended. The attacks are tried for real on the learner's own
 * pages, always in order to close the hole.
 */

const UNIT = "Architettura e sicurezza delle applicazioni web";

const LATO = "inf.arc.lato";
const LIVELLI = "inf.arc.livelli";
const HOSTING = "inf.arc.hosting";
const INJECTION = "inf.arc.injection";
const XSS = "inf.arc.xss";
const PASSWORD = "inf.arc.password";
const DUE_FATTORI = "inf.arc.due-fattori";
const HTTPS = "inf.arc.https";
const DESCRIVERE = "inf.arc.descrivere";

type Page = Parameters<typeof askPage>[1];

const page = (
  request: string,
  setup: string,
  solution: string,
  requests: Page["requests"],
  start?: string
): Exercise => ({
  prompt: [
    ...paragraphs(request),
    ...(start === undefined ? [] : [code("php", `<?php\n${start}`)]),
  ],
  steps: [
    askPage("Scrivi la pagina", {
      requests,
      setup,
      solution: `<?php\n${solution}`,
    }),
  ],
});

const PALESTRA = '$conn = new mysqli("localhost", "root", "", "palestra");\n';

const BIBLIOTECA =
  '$conn = new mysqli("localhost", "root", "", "biblioteca");\n';

const ATTACCO = "' OR '1'='1";
const SCRIPT = "<script>alert(1)</script>";

const accessi = `CREATE TABLE Utente (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(40) NOT NULL UNIQUE,
  ruolo VARCHAR(10) NOT NULL
);
INSERT INTO Utente (email, ruolo) VALUES
  ('ada@example.com', 'admin'),
  ('leo@example.com', 'socio');
`;

export const architetturaSicurezza = [
  theory({
    after: ["inf.pdb.logout"],
    id: LATO,
    items: [
      recall(
        `${LATO}.javascript`,
        "Quale linguaggio di programmazione esegue il browser?",
        "JavaScript",
        ["java script", "js"]
      ),
      recall(
        `${LATO}.php`,
        "PHP è un linguaggio lato client o lato server?",
        "lato server",
        ["server", "server side", "server-side"]
      ),
      recall(
        `${LATO}.sorgente`,
        "L’utente può leggere il codice lato client o quello lato server?",
        "lato client",
        ["client", "quello lato client"]
      ),
      explain(
        `${LATO}.confronto`,
        "Che differenza c’è tra lato client e lato server? Fai un esempio di compito per ciascuno.",
        "Il codice lato client, HTML, CSS e JavaScript, arriva al browser e viene eseguito sul computer dell’utente. Serve per l’aspetto e per reagire subito, come aprire un menu. Il codice lato server, come PHP, viene eseguito sul server. Serve per leggere il database e controllare la password.",
        [
          ["client", "Il codice lato client gira nel browser dell’utente"],
          [
            "server",
            "Il codice lato server gira sul server, con accesso al database",
          ],
          ["compiti", "Un esempio giusto per ciascun lato"],
        ]
      ),
    ],
    lesson: [
      table(
        ["domanda", "lato client", "lato server"],
        [
          ["dove gira", "nel browser", "sul server"],
          ["linguaggi", "HTML, CSS, JavaScript", "PHP, Python, Java, C#"],
          ["l’utente lo vede", "sì", "no"],
          ["accede al database", "no", "sì"],
          ["serve per", "aspetto, reazioni veloci", "dati, accessi, calcoli"],
        ]
      ),
      text(
        "HTML e CSS descrivono la pagina. JavaScript è un vero linguaggio di programmazione."
      ),
      text(
        "Con JavaScript la pagina cambia senza ricaricarsi. Per esempio può controllare un campo mentre scrivi."
      ),
      text(
        "Un controllo lato client è comodo per l’utente, ma si può saltare. I controlli importanti vanno ripetuti sul server."
      ),
    ],
    title: "Linguaggi lato client e lato server",
    unit: UNIT,
  }),

  theory({
    after: [LATO],
    id: LIVELLI,
    items: [
      recall(
        `${LIVELLI}.presentazione`,
        "In quale livello sta il browser?",
        "presentazione",
        ["livello di presentazione", "primo", "client"]
      ),
      recall(`${LIVELLI}.dati`, "In quale livello sta MySQL?", "dati", [
        "livello dei dati",
        "livello dati",
        "terzo",
      ]),
      recall(
        `${LIVELLI}.medio`,
        "Come si chiama il livello di mezzo, dove gira PHP?",
        "applicazione",
        [
          "livello applicativo",
          "applicativo",
          "livello di applicazione",
          "logica",
          "logica applicativa",
          "business logic",
        ]
      ),
      explain(
        `${LIVELLI}.spiega`,
        "Descrivi l’architettura a tre livelli. Perché il browser non parla con il database?",
        "Ci sono tre livelli. La presentazione è il browser, che mostra le pagine. L’applicazione è il server web con PHP, che contiene le regole. I dati sono il DBMS, come MySQL. Il browser parla solo con il server web. Così il database resta nascosto e ogni richiesta passa dai controlli dell’applicazione.",
        [
          ["tre", "I tre livelli sono presentazione, applicazione e dati"],
          ["esempi", "Browser, server web con PHP e DBMS al posto giusto"],
          [
            "protezione",
            "Il database resta protetto perché passa tutto dall’applicazione",
          ],
        ],
        [["separare", "Un livello si può cambiare senza toccare gli altri"]]
      ),
    ],
    lesson: [
      text(
        "Un’applicazione web si divide in tre livelli. In inglese si dice three-tier."
      ),
      table(
        ["livello", "che cosa fa", "esempio"],
        [
          ["presentazione", "mostra le pagine", "browser"],
          ["applicazione", "esegue le regole", "Apache con PHP"],
          ["dati", "conserva i dati", "MySQL"],
        ]
      ),
      text(
        "Ogni livello parla solo con il vicino. Il browser non parla mai con il database."
      ),
      text("Ci sono tre vantaggi."),
      text("Il database resta protetto."),
      text("Puoi cambiare un livello senza toccare gli altri."),
      text(
        "Puoi mettere ogni livello su un computer diverso, se gli utenti aumentano."
      ),
      text(
        "XAMPP mette server web, PHP e database sul tuo computer. Serve per provare, non per pubblicare."
      ),
    ],
    title: "L’architettura a tre livelli di un’applicazione web",
    unit: UNIT,
  }),

  theory({
    after: [LIVELLI],
    id: HOSTING,
    items: [
      recall(
        `${HOSTING}.hosting`,
        "Come si chiama il servizio che affitta spazio su un server già pronto per un sito?",
        "hosting",
        ["web hosting", "l’hosting"]
      ),
      recall(
        `${HOSTING}.dominio`,
        "Quale sistema trasforma il nome di un sito nel suo indirizzo IP?",
        "DNS",
        ["il DNS", "domain name system"]
      ),
      recall(
        `${HOSTING}.paas`,
        "Con quale sigla si indica il cloud che offre una piattaforma pronta per il tuo codice?",
        "PaaS",
        ["platform as a service"]
      ),
      explain(
        `${HOSTING}.scegli`,
        "Una piccola palestra vuole un sito con prenotazioni. Scegli tra server proprio, hosting e cloud, e spiega perché.",
        "Scelgo un hosting con PHP e MySQL. Costa poco e non richiede un tecnico, perché al server pensa il fornitore. Gli utenti sono pochi, quindi non serve la potenza variabile del cloud. Un server proprio costerebbe di più e andrebbe protetto e aggiornato.",
        [
          ["scelta", "Fa una scelta chiara e adatta a una piccola attività"],
          ["motivo", "La motiva con costi, manutenzione o numero di utenti"],
          ["confronto", "Dice perché almeno un’altra soluzione è meno adatta"],
        ]
      ),
    ],
    lesson: [
      table(
        ["soluzione", "vantaggio", "svantaggio"],
        [
          [
            "server proprio",
            "controllo completo",
            "costi, guasti e sicurezza sono tuoi",
          ],
          ["hosting", "economico e semplice", "poco controllo"],
          ["cloud", "cresce con gli utenti", "il costo può variare molto"],
        ]
      ),
      text(
        "Con il cloud affitti risorse via Internet e paghi quelle che usi. Ci sono tre forme."
      ),
      table(
        ["sigla", "che cosa affitti"],
        [
          ["IaaS", "macchine virtuali, rete e dischi"],
          ["PaaS", "una piattaforma pronta per il tuo codice"],
          ["SaaS", "un programma già fatto, come una webmail"],
        ]
      ),
      text(
        "Serve anche un nome di dominio. Il DNS trasforma il nome nell’indirizzo IP del server."
      ),
      text(
        "Se ci sono dati personali, guarda dove stanno. Il GDPR pone regole per i dati fuori dall’Unione europea."
      ),
    ],
    title: "Dove sta un’applicazione: server proprio, hosting e cloud",
    unit: UNIT,
  }),

  skill({
    after: [HOSTING],
    contains: [["inf.pdb.prepared", 1]],
    example: {
      prompt: [
        text(
          "Questa pagina cerca un utente per email. Che cosa può andare storto?"
        ),
        code(
          "php",
          '$sql = "SELECT * FROM Utente WHERE email = \'" . $_GET["email"] . "\'";'
        ),
      ],
      steps: [
        [
          text("Qualcuno scrive nel campo un pezzo di SQL invece di un’email."),
          code("sql", "' OR '1'='1"),
        ],
        [
          text(
            "La query diventa questa. '1'='1' è sempre vero, quindi escono tutti gli utenti."
          ),
          code("sql", "SELECT * FROM Utente WHERE email = '' OR '1'='1'"),
        ],
        [
          text(
            "Con una query preparata il testo resta un dato. Cerca un’email strana e non trova niente."
          ),
          code(
            "php",
            '$stmt = $conn->prepare("SELECT * FROM Utente WHERE email = ?");\n$stmt->bind_param("s", $_GET["email"]);\n$stmt->execute();'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          code(
            "php",
            '$sql = "SELECT * FROM Libro WHERE id = " . $_GET["id"];'
          ),
          text("L’indirizzo è libro.php?id=3 OR 1=1."),
        ],
        steps: [
          askWord("Quanti libri escono: uno, nessuno o tutti?", "tutti"),
          askWord("Come si chiama questo attacco?", "SQL injection", [
            "injection",
            "sql injection",
            "iniezione sql",
          ]),
        ],
      },
      {
        prompt: [text("Quale codice è sicuro? Scrivi A oppure B.")],
        steps: [
          askWord(
            "A: query con il dato unito dal punto. B: prepare con il punto di domanda.",
            "B"
          ),
          askWord(
            'A: prepare("... WHERE nome = \'$nome\'"). B: prepare("... WHERE nome = ?").',
            "B"
          ),
        ],
      },
      page(
        "Questa pagina si può attaccare. Riscrivila in modo sicuro. Mostra il nome dei soci della città che arriva con GET.",
        soci,
        `${PALESTRA}$stmt = $conn->prepare("SELECT nome FROM Socio WHERE citta = ?");\n$stmt->bind_param("s", $_GET["citta"]);\n$stmt->execute();\n$ris = $stmt->get_result();\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<p>" . $riga["nome"] . "</p>";\n}`,
        [
          { get: { citta: "Siena" }, hides: ["Anna"], shows: ["Paolo"] },
          { get: { citta: ATTACCO }, hides: ["Anna", "Paolo"] },
        ],
        `${PALESTRA}$citta = $_GET["citta"];\n$ris = $conn->query("SELECT nome FROM Socio WHERE citta = '$citta'");\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<p>" . $riga["nome"] . "</p>";\n}`
      ),
      page(
        "Riscrivi la pagina in modo sicuro. Arriva id con GET. Mostra il titolo del libro con quell’id, o «Nessun libro».",
        libri,
        `${BIBLIOTECA}$stmt = $conn->prepare("SELECT titolo FROM Libro WHERE id = ?");\n$stmt->bind_param("i", $_GET["id"]);\n$stmt->execute();\n$riga = $stmt->get_result()->fetch_assoc();\nif ($riga) {\n  echo $riga["titolo"];\n} else {\n  echo "Nessun libro";\n}`,
        [
          { get: { id: "6" }, shows: ["La tregua"] },
          { get: { id: "0 OR 1=1" }, shows: ["Nessun libro"] },
        ],
        `${BIBLIOTECA}$ris = $conn->query("SELECT titolo FROM Libro WHERE id = " . $_GET["id"]);\n$riga = $ris->fetch_assoc();\nif ($riga) {\n  echo $riga["titolo"];\n} else {\n  echo "Nessun libro";\n}`
      ),
      page(
        "Arriva email con POST. Mostra il ruolo dell’utente con quell’email, o «Utente non trovato». La pagina deve resistere alla SQL injection. La tabella è Utente(id, email, ruolo), nel database sito.",
        accessi,
        '$conn = new mysqli("localhost", "root", "", "sito");\n$stmt = $conn->prepare("SELECT ruolo FROM Utente WHERE email = ?");\n$stmt->bind_param("s", $_POST["email"]);\n$stmt->execute();\n$riga = $stmt->get_result()->fetch_assoc();\nif ($riga) {\n  echo $riga["ruolo"];\n} else {\n  echo "Utente non trovato";\n}',
        [
          { post: { email: "leo@example.com" }, shows: ["socio"] },
          {
            hides: ["admin", "socio"],
            post: { email: ATTACCO },
            shows: ["Utente non trovato"],
          },
        ]
      ),
      {
        prompt: [
          text(
            "All’esame ti chiedono come un sito si difende dalla SQL injection."
          ),
        ],
        steps: [
          askReason(
            "Spiega che cos’è la SQL injection e come ti difendi.",
            "È un attacco in cui qualcuno scrive del codice SQL in un campo del sito, per cambiare la query. Può leggere, modificare o cancellare dati. Ci si difende con le query preparate, perché il dato arriva separato dalla query. Aiutano anche i controlli sui dati e un utente del database con pochi permessi.",
            [
              ["attacco", "L’utente inserisce codice SQL che cambia la query"],
              [
                "danno",
                "Dice un danno possibile, come leggere o cancellare dati",
              ],
              ["difesa", "La difesa principale sono le query preparate"],
            ]
          ),
        ],
      },
    ],
    id: INJECTION,
    lesson: [
      text(
        "La SQL injection è un attacco. Qualcuno scrive del codice SQL in un campo del tuo sito."
      ),
      text("Funziona se incolli il dato dentro la query."),
      code("php", "$sql = \"SELECT * FROM Socio WHERE citta = '$citta'\";"),
      text(
        "Chi attacca può leggere tutti i dati, entrare senza password o cancellare delle tabelle."
      ),
      text("La difesa è una: query preparate, sempre."),
      code(
        "php",
        '$stmt = $conn->prepare("SELECT * FROM Socio WHERE citta = ?");\n$stmt->bind_param("s", $citta);'
      ),
      text(
        "Il database riceve prima la query e poi il dato. Il dato non può più diventare codice."
      ),
      text("In più, dai all’utente del database solo i permessi che servono."),
    ],
    needs: ["inf.pdb.prepared"],
    title: "La SQL injection",
    unit: UNIT,
  }),

  skill({
    contains: [["inf.web.get", 0.5]],
    example: {
      prompt: [
        text("Una pagina mostra i commenti degli utenti. Uno scrive questo."),
        code("html", '<script>alert("ciao")</script>'),
      ],
      steps: [
        [
          text(
            "Se mostro il testo così com’è, il browser lo esegue come codice."
          ),
          code("php", 'echo $riga["testo"];'),
        ],
        [
          text(
            "htmlspecialchars cambia i simboli. Il browser mostra il testo e non esegue niente."
          ),
          code("php", 'echo htmlspecialchars($riga["testo"]);'),
        ],
      ],
    },
    exercises: [
      {
        prompt: [code("php", 'echo "Ciao " . $_GET["nome"];')],
        steps: [
          askWord(
            "Quale funzione deve proteggere il dato?",
            "htmlspecialchars"
          ),
          askWord("Quale sigla ha questo attacco?", "XSS", [
            "cross site scripting",
          ]),
          askWord(
            "Dove gira il codice di chi attacca: nel browser o sul server?",
            "browser",
            ["nel browser"]
          ),
        ],
      },
      page(
        "Riscrivi la pagina in modo sicuro. Arriva nome con GET. Mostra «Ciao» e il nome.",
        "",
        'echo "Ciao " . htmlspecialchars($_GET["nome"]);',
        [
          { get: { nome: "Ada" }, shows: ["Ciao Ada"] },
          {
            get: { nome: SCRIPT },
            hides: ["<script>"],
            shows: [`Ciao ${SCRIPT}`],
          },
        ],
        'echo "Ciao " . $_GET["nome"];'
      ),
      page(
        "Arrivano autore e testo con POST. Mostra l’autore in un h3 e il testo in un p, in modo sicuro.",
        "",
        'echo "<h3>" . htmlspecialchars($_POST["autore"]) . "</h3>";\necho "<p>" . htmlspecialchars($_POST["testo"]) . "</p>";',
        [
          {
            post: { autore: "Leo", testo: "Bel corso" },
            shows: ["Leo Bel corso"],
          },
          {
            hides: ["<script>"],
            post: { autore: SCRIPT, testo: "ok" },
            shows: [SCRIPT],
          },
          {
            hides: ["<script>"],
            post: { autore: "Leo", testo: SCRIPT },
            shows: [SCRIPT],
          },
        ]
      ),
      page(
        "Arriva cerca con GET. Mostra «Risultati per» e il testo cercato. Se il testo è vuoto mostra «Scrivi qualcosa». La pagina deve essere sicura.",
        "",
        '$cerca = trim($_GET["cerca"] ?? "");\nif ($cerca == "") {\n  echo "Scrivi qualcosa";\n} else {\n  echo "Risultati per " . htmlspecialchars($cerca);\n}',
        [
          { get: { cerca: "yoga" }, shows: ["Risultati per yoga"] },
          { get: { cerca: "" }, shows: ["Scrivi qualcosa"] },
          {
            get: { cerca: "<b>yoga</b>" },
            hides: ["<b>"],
            shows: ["Risultati per <b>yoga</b>"],
          },
        ]
      ),
      page(
        "La tabella Commento(id, autore, testo) è nel database sito. Mostra tutti i commenti, ognuno in un paragrafo, così: «Leo: Bel corso». La pagina deve essere sicura.",
        `CREATE TABLE Commento (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  autore VARCHAR(20) NOT NULL,\n  testo VARCHAR(200) NOT NULL\n);\nINSERT INTO Commento (autore, testo) VALUES ('Leo', 'Bel corso'), ('Nina', '${SCRIPT}');`,
        '$conn = new mysqli("localhost", "root", "", "sito");\n$ris = $conn->query("SELECT autore, testo FROM Commento");\nwhile ($riga = $ris->fetch_assoc()) {\n  echo "<p>" . htmlspecialchars($riga["autore"] . ": " . $riga["testo"]) . "</p>";\n}',
        [
          {
            hides: ["<script>"],
            shows: ["Leo: Bel corso", `Nina: ${SCRIPT}`],
          },
        ]
      ),
      {
        prompt: [
          text(
            "Nel forum di una scuola qualcuno ha pubblicato un messaggio con uno script."
          ),
        ],
        steps: [
          askReason(
            "Spiega che cosa può succedere a chi legge il messaggio e come si evita.",
            "Lo script viene eseguito nel browser di chi apre la pagina. Può rubare il cookie di sessione, mostrare un falso login o mandare l’utente a un altro sito. Si evita mostrando i testi degli utenti con htmlspecialchars.",
            [
              ["esegue", "Lo script gira nel browser di chi legge la pagina"],
              [
                "danno",
                "Dice un danno, come rubare la sessione o mostrare un falso login",
              ],
              [
                "difesa",
                "I testi si mostrano con htmlspecialchars o con un filtro simile",
              ],
            ]
          ),
        ],
      },
    ],
    id: XSS,
    lesson: [
      text(
        "Nel cross-site scripting, XSS, chi attacca scrive del codice JavaScript in un campo. Il tuo sito poi lo mostra agli altri utenti."
      ),
      text(
        "Il browser di chi legge lo esegue. Il codice può rubare il cookie di sessione o mostrare un falso login."
      ),
      text(
        "La difesa: proteggi ogni testo scritto da un utente quando lo mostri."
      ),
      code("php", 'echo htmlspecialchars($riga["testo"]);'),
      table(
        ["simbolo", "diventa"],
        [
          ["<", "&lt;"],
          [">", "&gt;"],
          ['"', "&quot;"],
        ]
      ),
      text(
        "L’utente vede gli stessi simboli, ma il browser non li legge come tag."
      ),
      table(
        ["attacco", "colpisce", "difesa"],
        [
          ["SQL injection", "il database", "query preparate"],
          ["XSS", "gli altri utenti", "htmlspecialchars"],
        ]
      ),
    ],
    needs: [INJECTION],
    title: "Il cross-site scripting",
    unit: UNIT,
  }),

  theory({
    after: [XSS, "inf.pdb.registrazione"],
    id: PASSWORD,
    items: [
      recall(
        `${PASSWORD}.sale`,
        "Come si chiama il valore casuale aggiunto a ogni password prima dell’hash?",
        "sale",
        ["salt", "il sale", "il salt"]
      ),
      recall(
        `${PASSWORD}.inverso`,
        "Dall’hash si può calcolare la password? Scrivi sì o no.",
        "no"
      ),
      recall(
        `${PASSWORD}.forza`,
        "Come si chiama l’attacco che prova tutte le password possibili?",
        "forza bruta",
        ["brute force", "attacco a forza bruta"]
      ),
      explain(
        `${PASSWORD}.perche`,
        "Perché le password si salvano come hash con un sale?",
        "Se qualcuno ruba il database trova solo gli hash, e da un hash non si torna alla password. Il sale è un valore casuale diverso per ogni utente. Così due password uguali hanno hash diversi, e non servono le tabelle di hash già calcolati.",
        [
          ["furto", "Se il database viene rubato, le password non si leggono"],
          ["hash", "L’hash non si può invertire"],
          ["sale", "Il sale rende diversi gli hash di password uguali"],
        ],
        [["funzione", "In PHP si usano password_hash e password_verify"]]
      ),
    ],
    lesson: [
      text(
        "Una password in chiaro nel database è un errore grave. Chi ruba i dati le legge tutte."
      ),
      text(
        "Si salva l’hash: un testo calcolato dalla password, da cui non si torna indietro."
      ),
      text(
        "Prima del calcolo si aggiunge un sale, un valore casuale diverso per ogni utente. password_hash lo fa da solo."
      ),
      table(
        ["parola", "si può tornare indietro"],
        [
          ["hash", "no"],
          ["cifratura", "sì, con la chiave"],
        ]
      ),
      text("Ci sono altre difese."),
      text(
        "Chiedi password lunghe. La lunghezza conta più dei simboli strani."
      ),
      text(
        "Blocca o rallenta l’accesso dopo molti errori. Così fermi l’attacco a forza bruta."
      ),
      text(
        "Per le password usa algoritmi lenti, come bcrypt. MD5 e SHA-1 non vanno bene."
      ),
    ],
    title: "Proteggere le password",
    unit: UNIT,
  }),

  theory({
    after: [PASSWORD],
    id: DUE_FATTORI,
    items: [
      recall(
        `${DUE_FATTORI}.impronta`,
        "L’impronta digitale è qualcosa che sai, che hai o che sei?",
        "che sei",
        ["qualcosa che sei", "sei"]
      ),
      recall(
        `${DUE_FATTORI}.telefono`,
        "Il telefono è qualcosa che sai, che hai o che sei?",
        "che hai",
        ["qualcosa che hai", "hai"]
      ),
      recall(
        `${DUE_FATTORI}.doppia`,
        "Password più PIN sono due fattori diversi? Scrivi sì o no.",
        "no"
      ),
      explain(
        `${DUE_FATTORI}.spiega`,
        "Che cos’è l’autenticazione a due fattori e perché è più sicura?",
        "L’utente dimostra chi è con due prove di tipo diverso, per esempio la password e un codice sul telefono. È più sicura perché chi ruba la password non entra comunque: gli manca il secondo fattore.",
        [
          ["due", "Servono due prove di tipo diverso"],
          ["esempio", "Un esempio giusto, come password e codice sul telefono"],
          ["perche", "Rubare solo la password non basta"],
        ]
      ),
    ],
    lesson: [
      text(
        "Autenticare vuol dire controllare chi è l’utente. Le prove sono di tre tipi."
      ),
      table(
        ["fattore", "esempio"],
        [
          ["qualcosa che sai", "password, PIN"],
          ["qualcosa che hai", "telefono, chiave di sicurezza"],
          ["qualcosa che sei", "impronta, volto"],
        ]
      ),
      text(
        "Due fattori vuol dire due tipi diversi. Password e PIN sono dello stesso tipo."
      ),
      text(
        "Un esempio comune: dopo la password il sito chiede un codice di 6 cifre. Lo crea un’app sul telefono e vale pochi secondi."
      ),
      text(
        "Un codice per SMS è meno sicuro, perché il numero può essere rubato."
      ),
      table(
        ["parola", "domanda"],
        [
          ["autenticazione", "chi sei?"],
          ["autorizzazione", "che cosa puoi fare?"],
        ]
      ),
    ],
    title: "L’autenticazione a due fattori",
    unit: UNIT,
  }),

  theory({
    after: [DUE_FATTORI],
    id: HTTPS,
    items: [
      recall(
        `${HTTPS}.protocollo`,
        "Quale protocollo cifra i dati in HTTPS?",
        "TLS",
        ["SSL", "TLS/SSL", "SSL/TLS"]
      ),
      recall(
        `${HTTPS}.certificato`,
        "Che cosa dimostra che il sito è davvero lui?",
        "il certificato",
        ["certificato", "certificato digitale", "il certificato digitale"]
      ),
      recall(
        `${HTTPS}.csrf`,
        "Quale sigla ha l’attacco che fa partire una richiesta al posto dell’utente già entrato?",
        "CSRF",
        ["cross site request forgery"]
      ),
      explain(
        `${HTTPS}.serve`,
        "Che cosa garantisce HTTPS? Che cosa invece non garantisce?",
        "HTTPS cifra i dati tra browser e server, così chi ascolta la rete non li legge e non li può cambiare. Il certificato dimostra l’identità del sito. Non garantisce che il sito sia onesto o senza errori: SQL injection e XSS restano possibili.",
        [
          ["cifra", "I dati viaggiano cifrati tra browser e server"],
          ["identita", "Il certificato conferma l’identità del sito"],
          [
            "limite",
            "Non protegge dagli errori dell’applicazione, o da un sito disonesto",
          ],
        ]
      ),
    ],
    lesson: [
      text(
        "Con HTTP i dati viaggiano in chiaro. Chi ascolta la rete può leggere una password."
      ),
      text("HTTPS è HTTP con la cifratura TLS. Dà tre garanzie."),
      table(
        ["garanzia", "vuol dire"],
        [
          ["riservatezza", "nessuno legge i dati in viaggio"],
          ["integrità", "nessuno li cambia in viaggio"],
          ["identità", "il certificato dice che il sito è lui"],
        ]
      ),
      text(
        "HTTPS non corregge gli errori del tuo codice. Restano altri rischi."
      ),
      table(
        ["rischio", "difesa"],
        [
          [
            "CSRF: una richiesta fatta al posto tuo",
            "un codice segreto in ogni form",
          ],
          ["furto della sessione", "HTTPS e cookie protetti"],
          ["programmi vecchi", "aggiornamenti"],
          ["perdita dei dati", "copie di sicurezza"],
        ]
      ),
    ],
    title: "HTTPS e gli altri rischi del web",
    unit: UNIT,
  }),

  theory({
    after: [HTTPS],
    id: DESCRIVERE,
    items: [
      recall(
        `${DESCRIVERE}.schema`,
        "Quale architettura descrivi di solito nella seconda prova?",
        "a tre livelli",
        ["tre livelli", "three tier", "architettura a tre livelli", "3 livelli"]
      ),
      recall(
        `${DESCRIVERE}.server`,
        "Quale programma, come Apache, riceve le richieste HTTP?",
        "server web",
        ["web server", "il server web", "il web server"]
      ),
      explain(
        `${DESCRIVERE}.palestra`,
        "Descrivi l’architettura di un sito per prenotare i corsi di una palestra.",
        "Uso un’architettura a tre livelli. L’utente usa il browser, da computer o telefono, e la pagina è in HTML e CSS. Le richieste arrivano con HTTPS a un server web Apache con PHP, che controlla gli accessi con le sessioni. PHP legge e scrive i dati in un database MySQL. Il tutto sta su un hosting, perché gli utenti sono pochi. Le password sono salvate come hash e le query sono preparate.",
        [
          ["livelli", "Descrive client, server web con il linguaggio, e DBMS"],
          ["comunicazione", "Dice come comunicano, per esempio con HTTPS"],
          ["dove", "Dice dove sta l’applicazione e perché"],
          ["sicurezza", "Cita almeno una misura di sicurezza"],
        ]
      ),
      explain(
        `${DESCRIVERE}.motiva`,
        "Perché in una traccia conviene proporre un’applicazione web e non un programma da installare?",
        "Con un’applicazione web basta un browser, quindi funziona su computer e telefoni senza installare niente. I dati stanno in un posto solo e sono sempre aggiornati. Se cambio il codice, lo cambio una volta sul server.",
        [
          ["browser", "Basta un browser, senza installare niente"],
          [
            "centrale",
            "Dati o aggiornamenti stanno in un posto solo, sul server",
          ],
        ]
      ),
    ],
    lesson: [
      text(
        "Molte tracce chiedono di descrivere il progetto dell’applicazione web. Bastano poche frasi, sempre nello stesso ordine."
      ),
      table(
        ["frase", "che cosa scrivi"],
        [
          ["1", "l’architettura è a tre livelli"],
          ["2", "il client: browser, HTML, CSS"],
          ["3", "il server: Apache e PHP"],
          ["4", "il DBMS: MySQL"],
          ["5", "dove sta: hosting o cloud, e perché"],
          ["6", "la sicurezza: HTTPS, hash, query preparate, sessioni"],
        ]
      ),
      text(
        "Aggiungi un piccolo disegno: tre riquadri in fila, browser, server web e database."
      ),
      text("Poi elenca le pagine principali e chi le può usare."),
      text(
        "Ogni scelta vuole un motivo legato al caso. «Uso un hosting perché la palestra è piccola» vale più di una definizione."
      ),
    ],
    title: "Descrivere l’architettura nella seconda prova",
    unit: UNIT,
  }),
];
