import {
  askPage,
  askReason,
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

/**
 * Unit 14: how a page receives data and remembers who is there. Every page is
 * run with a few requests, so an answer that works for one value only fails.
 */

const UNIT = "PHP e il web";

const CLIENT_SERVER = "inf.web.client-server";
const GET = "inf.web.get";
const POST = "inf.web.post";
const GET_POST = "inf.web.get-post";
const CONTROLLI = "inf.web.controlli";
const SUPERGLOBALI = "inf.web.superglobali";
const COOKIE = "inf.web.cookie";
const SESSIONI = "inf.web.sessioni";
const PROTETTE = "inf.web.protette";
const REDIRECT = "inf.web.redirect";

type Requests = Parameters<typeof askPage>[1]["requests"];

/** An exercise answered with one page, tried with every request. */
const page = (
  request: string,
  solution: string,
  requests: Requests
): Exercise => ({
  prompt: [text(request)],
  steps: [
    askPage("Scrivi la pagina", { requests, solution: `<?php\n${solution}` }),
  ],
});

export const phpWeb = [
  theory({
    after: ["inf.php.casuali", "inf.html.invio"],
    id: CLIENT_SERVER,
    items: [
      recall(
        `${CLIENT_SERVER}.client`,
        "Quale programma è di solito il client nel web?",
        "il browser",
        ["browser", "un browser"]
      ),
      recall(
        `${CLIENT_SERVER}.protocollo`,
        "Con quale protocollo parlano browser e server web?",
        "HTTP",
        ["HTTPS", "http o https"]
      ),
      recall(
        `${CLIENT_SERVER}.dove`,
        "Dove viene eseguito il codice PHP: sul client o sul server?",
        "sul server",
        ["server", "nel server", "lato server"]
      ),
      explain(
        `${CLIENT_SERVER}.passi`,
        "Scrivi che cosa succede da quando apri una pagina PHP a quando la vedi.",
        "Il browser manda una richiesta HTTP al server. Il server esegue il codice PHP, che può interrogare il database. Il risultato è HTML. Il server manda l’HTML nella risposta e il browser lo mostra. Il codice PHP non arriva mai al browser.",
        [
          ["richiesta", "Il browser manda una richiesta al server"],
          ["esegue", "Il server esegue il PHP e produce HTML"],
          ["risposta", "Il server risponde con l’HTML e il browser lo mostra"],
        ],
        [["nascosto", "Il codice PHP non arriva al browser"]]
      ),
    ],
    lesson: [
      text(
        "Il client chiede, il server risponde. Nel web il client è il browser."
      ),
      text("Ecco che cosa succede quando apri corsi.php."),
      table(
        ["passo", "chi", "che cosa fa"],
        [
          ["1", "browser", "manda una richiesta HTTP"],
          ["2", "server", "esegue il codice PHP"],
          ["3", "PHP", "se serve, interroga il database"],
          ["4", "server", "risponde con una pagina HTML"],
          ["5", "browser", "mostra la pagina"],
        ]
      ),
      text("Il browser riceve solo HTML. Il codice PHP resta sul server."),
      text(
        "HTTP è senza memoria. Ogni richiesta è nuova, e il server non sa chi sei. Per ricordarlo servono cookie e sessioni."
      ),
    ],
    title: "Client e server: che cosa succede a una richiesta",
    unit: UNIT,
  }),

  skill({
    contains: [["inf.php.foreach", 0.5]],
    example: {
      prompt: [
        text(
          "La pagina corso.php?nome=Yoga mostra «Hai scelto Yoga». Scrivila."
        ),
      ],
      steps: [
        [
          text("Dopo il punto interrogativo c’è nome. Lo trovo in $_GET."),
          code("php", '$nome = $_GET["nome"];'),
        ],
        [
          text("Poi lo mostro."),
          code(
            "php",
            '<?php\n$nome = $_GET["nome"];\necho "<p>Hai scelto $nome</p>";'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [code("html", "libri.php?genere=giallo&anno=1980")],
        steps: [
          askWord('Quanto vale $_GET["anno"]?', "1980"),
          askWord("Quale chiave dà giallo?", "genere"),
          askWord("Quale simbolo separa i due dati?", "&", [
            "e commerciale",
            "la e commerciale",
            "ampersand",
          ]),
        ],
      },
      page(
        "L’indirizzo contiene nome. Mostra «Ciao» e il nome.",
        'echo "Ciao " . $_GET["nome"];',
        [
          { get: { nome: "Ada" }, shows: ["Ciao Ada"] },
          { get: { nome: "Leo" }, shows: ["Ciao Leo"] },
        ]
      ),
      page(
        "L’indirizzo contiene a e b, due numeri. Mostra «Somma: » e la loro somma.",
        '$somma = $_GET["a"] + $_GET["b"];\necho "Somma: $somma";',
        [
          { get: { a: "4", b: "9" }, shows: ["Somma: 13"] },
          { get: { a: "20", b: "5" }, shows: ["Somma: 25"] },
        ]
      ),
      page(
        "L’indirizzo contiene voto. Da 6 in su mostra «Promosso», altrimenti «Bocciato».",
        'if ($_GET["voto"] >= 6) {\n  echo "Promosso";\n} else {\n  echo "Bocciato";\n}',
        [
          { get: { voto: "6" }, hides: ["Bocciato"], shows: ["Promosso"] },
          { get: { voto: "4" }, hides: ["Promosso"], shows: ["Bocciato"] },
        ]
      ),
      page(
        "L’indirizzo contiene n. Mostra i numeri da 1 a n, separati da uno spazio.",
        'for ($i = 1; $i <= $_GET["n"]; $i++) {\n  echo $i . " ";\n}',
        [
          { get: { n: "3" }, hides: ["4"], shows: ["1 2 3"] },
          { get: { n: "6" }, hides: ["7"], shows: ["1 2 3 4 5 6"] },
        ]
      ),
      page(
        "L’indirizzo può contenere lingua. Se c’è, mostra «Lingua: » e il valore. Se manca, mostra «Lingua: italiano».",
        'if (isset($_GET["lingua"])) {\n  $lingua = $_GET["lingua"];\n} else {\n  $lingua = "italiano";\n}\necho "Lingua: $lingua";',
        [
          { get: { lingua: "inglese" }, shows: ["Lingua: inglese"] },
          { shows: ["Lingua: italiano"] },
        ]
      ),
    ],
    id: GET,
    lesson: [
      text(
        "Con GET i dati stanno nell’indirizzo, dopo il punto interrogativo."
      ),
      code("html", "corso.php?nome=Yoga&giorno=lunedì"),
      text("Il simbolo & separa un dato dall’altro."),
      text(
        "PHP li mette in $_GET. È un array associativo, e la chiave è il nome del dato."
      ),
      code("php", 'echo $_GET["nome"];\necho $_GET["giorno"];'),
      text("Il nome viene dal name del campo nel form."),
      text(
        "Se un dato può mancare, controlla prima con isset. Dà vero se esiste."
      ),
      code("php", 'if (isset($_GET["nome"])) {'),
    ],
    needs: ["inf.php.foreach", "inf.html.invio"],
    title: "Leggere i dati con GET",
    unit: UNIT,
  }),

  skill({
    contains: [[GET, 1]],
    example: {
      prompt: [
        text(
          "Un form manda titolo e copie a ordine.php con POST. Scrivi ordine.php."
        ),
      ],
      steps: [
        [
          text("Il metodo è POST, quindi leggo da $_POST."),
          code("php", '$titolo = $_POST["titolo"];\n$copie = $_POST["copie"];'),
        ],
        [
          code(
            "php",
            '<?php\n$titolo = $_POST["titolo"];\n$copie = $_POST["copie"];\necho "<p>Hai ordinato $copie copie di $titolo</p>";'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          code(
            "html",
            '<form action="saluta.php" method="post">\n  <input type="text" name="utente" id="campo1">\n</form>'
          ),
        ],
        steps: [
          askWord(
            "In quale variabile arriva il dato? Scrivi $_GET o $_POST.",
            "$_POST"
          ),
          askWord("Con quale chiave lo leggi?", "utente"),
        ],
      },
      page(
        "Arriva città con POST, nel campo citta. Mostra «Abiti a» e la città.",
        'echo "Abiti a " . $_POST["citta"];',
        [
          { post: { citta: "Siena" }, shows: ["Abiti a Siena"] },
          { post: { citta: "Lucca" }, shows: ["Abiti a Lucca"] },
        ]
      ),
      page(
        "Arrivano prezzo e pezzi con POST. Mostra «Totale: » e il prezzo per i pezzi.",
        '$totale = $_POST["prezzo"] * $_POST["pezzi"];\necho "Totale: $totale";',
        [
          { post: { pezzi: "3", prezzo: "12" }, shows: ["Totale: 36"] },
          { post: { pezzi: "2", prezzo: "45" }, shows: ["Totale: 90"] },
        ]
      ),
      page(
        "Arriva la taglia, S, M o L, dal campo taglia con POST. Mostra il prezzo: S costa «10 euro», M «12 euro», L «15 euro».",
        'switch ($_POST["taglia"]) {\n  case "S":\n    echo "10 euro";\n    break;\n  case "M":\n    echo "12 euro";\n    break;\n  case "L":\n    echo "15 euro";\n    break;\n}',
        [
          { post: { taglia: "S" }, hides: ["12", "15"], shows: ["10 euro"] },
          { post: { taglia: "M" }, hides: ["10", "15"], shows: ["12 euro"] },
          { post: { taglia: "L" }, hides: ["10", "12"], shows: ["15 euro"] },
        ]
      ),
      page(
        "La casella novita può arrivare con POST. Se è selezionata mostra «Iscritto alle novità», altrimenti «Non iscritto». Una casella vuota non arriva.",
        'if (isset($_POST["novita"])) {\n  echo "Iscritto alle novità";\n} else {\n  echo "Non iscritto";\n}',
        [
          {
            hides: ["Non iscritto"],
            post: { novita: "1" },
            shows: ["Iscritto alle novità"],
          },
          { post: { nome: "Ada" }, shows: ["Non iscritto"] },
        ]
      ),
      page(
        "Una pagina sola per il form e la risposta. Se il metodo è POST mostra «Grazie» e il nome. Altrimenti mostra il form, con una label «Il tuo nome» e il campo nome.",
        'if ($_SERVER["REQUEST_METHOD"] == "POST") {\n  echo "<p>Grazie " . $_POST["nome"] . "</p>";\n} else {\n  echo \'<form method="post">\';\n  echo \'<label for="nome">Il tuo nome</label>\';\n  echo \'<input type="text" id="nome" name="nome">\';\n  echo \'<button type="submit">Invia</button>\';\n  echo "</form>";\n}',
        [
          { hides: ["Grazie"], shows: ["Il tuo nome"] },
          {
            hides: ["Il tuo nome"],
            post: { nome: "Ada" },
            shows: ["Grazie Ada"],
          },
        ]
      ),
    ],
    id: POST,
    lesson: [
      text(
        "Con POST i dati viaggiano dentro la richiesta, non nell’indirizzo."
      ),
      text("In PHP li trovi in $_POST. La chiave è il name del campo."),
      code(
        "html",
        '<form action="ordine.php" method="post">\n  <input type="text" name="titolo">\n</form>'
      ),
      code("php", 'echo $_POST["titolo"];'),
      text("Una pagina può fare due cose: mostrare il form e ricevere i dati."),
      code(
        "php",
        'if ($_SERVER["REQUEST_METHOD"] == "POST") {\n  // i dati sono arrivati\n} else {\n  // mostro il form\n}'
      ),
      text(
        "Una casella checkbox non selezionata non arriva. Controllala con isset."
      ),
    ],
    needs: [GET],
    title: "Leggere i dati con POST",
    unit: UNIT,
  }),

  theory({
    after: [POST],
    id: GET_POST,
    items: [
      recall(
        `${GET_POST}.password`,
        "GET o POST per mandare una password?",
        "POST"
      ),
      recall(
        `${GET_POST}.ricerca`,
        "GET o POST per una ricerca che vuoi salvare nei preferiti?",
        "GET"
      ),
      recall(
        `${GET_POST}.link`,
        "Quale metodo usa il browser quando fai clic su un link?",
        "GET"
      ),
      explain(
        `${GET_POST}.differenze`,
        "Spiega due differenze tra GET e POST e quando usare ciascuno.",
        "Con GET i dati stanno nell’indirizzo, con POST stanno nel corpo della richiesta. GET si può salvare e condividere, e va bene per leggere dati, come in una ricerca. POST non mostra i dati nell’indirizzo e va bene per modificare dati e per le password.",
        [
          ["dove", "GET usa l’indirizzo, POST il corpo della richiesta"],
          [
            "quando",
            "GET per leggere o cercare, POST per modificare o per dati riservati",
          ],
        ],
        [["cifrato", "POST da solo non cifra i dati, per questo serve HTTPS"]]
      ),
    ],
    lesson: [
      table(
        ["domanda", "GET", "POST"],
        [
          ["dove sono i dati", "nell’indirizzo", "nel corpo della richiesta"],
          ["si vedono", "sì", "non nell’indirizzo"],
          ["si può salvare il link", "sì", "no"],
          ["quantità di dati", "poca", "molta, anche file"],
          ["si usa per", "leggere e cercare", "inserire e modificare"],
        ]
      ),
      text("La regola: GET chiede dati, POST cambia qualcosa."),
      text(
        "Non mettere mai una password in GET. L’indirizzo resta nella cronologia del browser e nei registri del server."
      ),
      text(
        "POST non vuol dire sicuro. I dati viaggiano in chiaro, se il sito non usa HTTPS."
      ),
    ],
    title: "GET o POST",
    unit: UNIT,
  }),

  skill({
    contains: [[POST, 1]],
    example: {
      prompt: [
        text(
          "Arriva nome con POST. Se è vuoto mostra «Scrivi il nome», altrimenti «Ciao» e il nome."
        ),
      ],
      steps: [
        [
          text(
            "Tolgo gli spazi ai lati con trim. Se il campo manca uso un testo vuoto."
          ),
          code("php", '$nome = trim($_POST["nome"] ?? "");'),
        ],
        [
          text(
            "Se è vuoto mi fermo con un messaggio. Prima di mostrarlo lo proteggo."
          ),
          code(
            "php",
            '<?php\n$nome = trim($_POST["nome"] ?? "");\nif ($nome == "") {\n  echo "Scrivi il nome";\n} else {\n  echo "Ciao " . htmlspecialchars($nome);\n}'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Scrivi il nome della funzione PHP, senza parentesi.")],
        steps: [
          askWord("Dice se una variabile esiste.", "isset"),
          askWord("Toglie gli spazi ai lati di un testo.", "trim"),
          askWord("Dice se un testo è un numero.", "is_numeric"),
        ],
      },
      page(
        "Arriva età con POST, nel campo eta. Se non è un numero mostra «Età non valida», altrimenti «Età: » e il valore.",
        '$eta = $_POST["eta"] ?? "";\nif (!is_numeric($eta)) {\n  echo "Età non valida";\n} else {\n  echo "Età: $eta";\n}',
        [
          { post: { eta: "30" }, hides: ["valida"], shows: ["Età: 30"] },
          { post: { eta: "venti" }, shows: ["Età non valida"] },
          { post: { eta: "" }, shows: ["Età non valida"] },
        ]
      ),
      page(
        "Arrivano nome e cognome con POST. Se uno dei due è vuoto mostra «Compila tutti i campi», altrimenti «Grazie».",
        '$nome = trim($_POST["nome"] ?? "");\n$cognome = trim($_POST["cognome"] ?? "");\nif ($nome == "" || $cognome == "") {\n  echo "Compila tutti i campi";\n} else {\n  echo "Grazie";\n}',
        [
          {
            hides: ["Compila"],
            post: { cognome: "Moretti", nome: "Ada" },
            shows: ["Grazie"],
          },
          {
            hides: ["Grazie"],
            post: { cognome: "", nome: "Ada" },
            shows: ["Compila tutti i campi"],
          },
          {
            hides: ["Grazie"],
            post: { cognome: "Moretti", nome: "  " },
            shows: ["Compila tutti i campi"],
          },
        ]
      ),
      page(
        "Arriva email con POST. Mostra «Email valida» o «Email non valida». Usa filter_var.",
        '$email = $_POST["email"] ?? "";\nif (filter_var($email, FILTER_VALIDATE_EMAIL)) {\n  echo "Email valida";\n} else {\n  echo "Email non valida";\n}',
        [
          { post: { email: "ada@example.com" }, shows: ["Email valida"] },
          { post: { email: "ada.example" }, shows: ["Email non valida"] },
        ]
      ),
      page(
        "Arriva voto con POST. È valido se è un numero da 1 a 10. Mostra «Voto salvato» o «Voto non valido».",
        '$voto = $_POST["voto"] ?? "";\nif (is_numeric($voto) && $voto >= 1 && $voto <= 10) {\n  echo "Voto salvato";\n} else {\n  echo "Voto non valido";\n}',
        [
          { post: { voto: "8" }, shows: ["Voto salvato"] },
          { post: { voto: "11" }, shows: ["Voto non valido"] },
          { post: { voto: "otto" }, shows: ["Voto non valido"] },
        ]
      ),
      page(
        "Registrazione. Arrivano password e conferma con POST. Meno di 8 caratteri: «Password troppo corta». Diverse tra loro: «Le password non coincidono». Altrimenti «Registrazione riuscita».",
        '$password = $_POST["password"] ?? "";\n$conferma = $_POST["conferma"] ?? "";\nif (strlen($password) < 8) {\n  echo "Password troppo corta";\n} elseif ($password != $conferma) {\n  echo "Le password non coincidono";\n} else {\n  echo "Registrazione riuscita";\n}',
        [
          {
            post: { conferma: "girasole7", password: "girasole7" },
            shows: ["Registrazione riuscita"],
          },
          {
            hides: ["riuscita"],
            post: { conferma: "sole", password: "sole" },
            shows: ["Password troppo corta"],
          },
          {
            hides: ["riuscita"],
            post: { conferma: "girasole8", password: "girasole7" },
            shows: ["Le password non coincidono"],
          },
        ]
      ),
    ],
    id: CONTROLLI,
    lesson: [
      text(
        "Non fidarti mai dei dati che arrivano. Controllali sempre sul server."
      ),
      text(
        "I controlli nel form, come required, si possono saltare. Basta mandare la richiesta senza il form."
      ),
      table(
        ["controllo", "come si scrive"],
        [
          ["il dato c’è", 'isset($_POST["nome"])'],
          ["non è vuoto", 'trim($nome) != ""'],
          ["è un numero", "is_numeric($eta)"],
          ["è un’email", "filter_var($email, FILTER_VALIDATE_EMAIL)"],
        ]
      ),
      text("?? dà un valore di riserva se il dato manca."),
      code("php", '$nome = trim($_POST["nome"] ?? "");'),
      text(
        "Quando mostri un dato scritto dall’utente, passalo da htmlspecialchars."
      ),
    ],
    needs: [POST],
    title: "Controllare i dati ricevuti",
    unit: UNIT,
  }),

  theory({
    after: [CONTROLLI],
    id: SUPERGLOBALI,
    items: [
      recall(
        `${SUPERGLOBALI}.metodo`,
        "Quale variabile superglobale contiene REQUEST_METHOD?",
        "$_SERVER",
        ["SERVER"]
      ),
      recall(
        `${SUPERGLOBALI}.sessione`,
        "Quale variabile superglobale contiene i dati della sessione?",
        "$_SESSION",
        ["SESSION"]
      ),
      recall(
        `${SUPERGLOBALI}.file`,
        "Quale variabile superglobale contiene i file caricati con un form?",
        "$_FILES",
        ["FILES"]
      ),
      explain(
        `${SUPERGLOBALI}.che-cosa`,
        "Che cos’è una variabile superglobale? Fai due esempi.",
        "È un array che PHP crea da solo e che si può usare in ogni punto del codice, anche dentro una funzione. Per esempio $_POST contiene i dati mandati da un form con POST, e $_SESSION contiene i dati della sessione.",
        [
          ["ovunque", "Si può usare in ogni punto, anche dentro le funzioni"],
          ["esempi", "Due esempi giusti con il loro contenuto"],
        ],
        [["php", "La crea PHP, non il programmatore"]]
      ),
    ],
    lesson: [
      text(
        "Le superglobali sono array già pronti. Le crea PHP. Si usano ovunque, anche dentro una funzione."
      ),
      table(
        ["variabile", "che cosa contiene"],
        [
          ["$_GET", "i dati dell’indirizzo"],
          ["$_POST", "i dati mandati con POST"],
          ["$_SESSION", "i dati della sessione"],
          ["$_COOKIE", "i cookie mandati dal browser"],
          ["$_SERVER", "le informazioni su server e richiesta"],
          ["$_FILES", "i file caricati"],
          ["$_REQUEST", "GET, POST e cookie insieme"],
        ]
      ),
      text("Una variabile normale, invece, dentro una funzione non si vede."),
      text("Evita $_REQUEST. Non dice da dove arriva il dato."),
    ],
    title: "Le variabili superglobali",
    unit: UNIT,
  }),

  theory({
    after: [SUPERGLOBALI],
    id: COOKIE,
    items: [
      recall(
        `${COOKIE}.dove`,
        "Dove viene salvato un cookie: nel browser o sul server?",
        "nel browser",
        ["browser", "sul client", "client"]
      ),
      recall(
        `${COOKIE}.funzione`,
        "Con quale funzione PHP si crea un cookie?",
        "setcookie",
        ["setcookie()"]
      ),
      recall(
        `${COOKIE}.leggere`,
        "In quale variabile PHP leggi i cookie?",
        "$_COOKIE",
        ["COOKIE"]
      ),
      explain(
        `${COOKIE}.che-cosa`,
        "Che cos’è un cookie e a che cosa serve? Perché non ci metti una password?",
        "Un cookie è un piccolo testo che il server chiede al browser di salvare. Il browser lo rimanda a ogni richiesta allo stesso sito. Serve a ricordare qualcosa, per esempio la lingua. Non ci metto una password perché sta sul computer dell’utente, dove si può leggere e modificare.",
        [
          ["testo", "È un piccolo dato salvato nel browser"],
          ["rimandato", "Il browser lo rimanda al sito a ogni richiesta"],
          ["insicuro", "L’utente o altri possono leggerlo o modificarlo"],
        ]
      ),
    ],
    lesson: [
      text("Un cookie è un piccolo testo salvato nel browser."),
      text(
        "Il server lo crea una volta. Poi il browser lo rimanda a ogni richiesta, solo a quel sito."
      ),
      code(
        "php",
        'setcookie("lingua", "it", time() + 86400 * 30);\necho $_COOKIE["lingua"];'
      ),
      text(
        "Il terzo valore è la scadenza, in secondi. 86400 secondi sono un giorno, quindi qui dura 30 giorni."
      ),
      text(
        "setcookie va prima di ogni echo. Il valore si legge dalla richiesta dopo."
      ),
      text(
        "L’utente può leggere e cambiare i suoi cookie. Non metterci dati riservati."
      ),
      text(
        "Per i cookie che seguono l’utente tra i siti serve il suo consenso."
      ),
    ],
    title: "I cookie",
    unit: UNIT,
  }),

  skill({
    contains: [[CONTROLLI, 0.5]],
    example: {
      prompt: [
        text(
          "Arriva nome con POST. Salvalo nella sessione, così le altre pagine lo conoscono."
        ),
      ],
      steps: [
        [
          text("Prima di tutto apro la sessione."),
          code("php", "<?php\nsession_start();"),
        ],
        [
          text("Poi scrivo in $_SESSION, come in un array."),
          code(
            "php",
            '<?php\nsession_start();\n$_SESSION["nome"] = $_POST["nome"];\necho "Salvato";'
          ),
        ],
        [
          text("In un’altra pagina lo leggo. Anche lì serve session_start."),
          code(
            "php",
            '<?php\nsession_start();\necho "Ciao " . $_SESSION["nome"];'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [code("php", '<?php\necho "Ciao " . $_SESSION["nome"];')],
        steps: [
          askWord(
            "La sessione è vuota. Quale funzione manca in cima?",
            "session_start"
          ),
          askWord(
            "I dati della sessione stanno nel browser o sul server?",
            "server",
            ["sul server", "nel server"]
          ),
        ],
      },
      page(
        "Nella sessione c’è nome. Mostra «Bentornato» e il nome.",
        'session_start();\necho "Bentornato " . $_SESSION["nome"];',
        [
          { session: { nome: "Leo" }, shows: ["Bentornato Leo"] },
          { session: { nome: "Ada" }, shows: ["Bentornato Ada"] },
        ]
      ),
      page(
        "Arriva citta con POST. Salvala nella sessione con la chiave citta e mostra «Salvato».",
        'session_start();\n$_SESSION["citta"] = $_POST["citta"];\necho "Salvato";',
        [
          {
            post: { citta: "Siena" },
            sessionAfter: { citta: "Siena" },
            shows: ["Salvato"],
          },
          {
            post: { citta: "Pisa" },
            sessionAfter: { citta: "Pisa" },
            shows: ["Salvato"],
          },
        ]
      ),
      page(
        "Conta le visite nella sessione, con la chiave visite. La prima volta vale 1, poi aumenta di 1. Mostra «Visite: » e il numero.",
        'session_start();\nif (isset($_SESSION["visite"])) {\n  $_SESSION["visite"]++;\n} else {\n  $_SESSION["visite"] = 1;\n}\necho "Visite: " . $_SESSION["visite"];',
        [
          { sessionAfter: { visite: "1" }, shows: ["Visite: 1"] },
          {
            session: { visite: "4" },
            sessionAfter: { visite: "5" },
            shows: ["Visite: 5"],
          },
        ]
      ),
      page(
        "Se nella sessione c’è nome mostra «Ciao» e il nome, altrimenti «Ciao ospite».",
        'session_start();\nif (isset($_SESSION["nome"])) {\n  echo "Ciao " . $_SESSION["nome"];\n} else {\n  echo "Ciao ospite";\n}',
        [
          { session: { nome: "Nina" }, shows: ["Ciao Nina"] },
          { shows: ["Ciao ospite"] },
        ]
      ),
      page(
        "Togli dalla sessione la chiave sconto, con unset. Lascia nome com’è. Mostra «Sconto tolto».",
        'session_start();\nunset($_SESSION["sconto"]);\necho "Sconto tolto";',
        [
          {
            session: { nome: "Ada", sconto: "10" },
            sessionAfter: { nome: "Ada" },
            sessionWithout: ["sconto"],
            shows: ["Sconto tolto"],
          },
        ]
      ),
    ],
    id: SESSIONI,
    lesson: [
      text(
        "Una sessione ricorda dei dati tra una pagina e l’altra, per un solo utente."
      ),
      text(
        "I dati stanno sul server. Nel browser c’è solo un cookie con il codice della sessione."
      ),
      code("php", '<?php\nsession_start();\n$_SESSION["nome"] = "Ada";'),
      text(
        "session_start va in cima a ogni pagina che usa la sessione, prima di ogni echo."
      ),
      table(
        ["cosa fai", "come si scrive"],
        [
          ["scrivi", '$_SESSION["nome"] = "Ada";'],
          ["leggi", '$_SESSION["nome"]'],
          ["controlli", 'isset($_SESSION["nome"])'],
          ["togli", 'unset($_SESSION["nome"]);'],
        ]
      ),
    ],
    needs: [CONTROLLI],
    title: "Le sessioni",
    unit: UNIT,
  }),

  skill({
    contains: [[SESSIONI, 1]],
    example: {
      prompt: [
        text(
          "La pagina «I miei corsi» è solo per chi ha fatto l’accesso. Chi ha fatto l’accesso ha id_socio nella sessione."
        ),
      ],
      steps: [
        [
          text("Apro la sessione e controllo se id_socio manca."),
          code("php", 'if (!isset($_SESSION["id_socio"])) {'),
        ],
        [
          text("Se manca mostro un messaggio e mi fermo con exit."),
          code(
            "php",
            '<?php\nsession_start();\nif (!isset($_SESSION["id_socio"])) {\n  echo "Devi fare l’accesso";\n  exit;\n}\necho "<h1>I miei corsi</h1>";'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          code(
            "php",
            '<?php\nsession_start();\nif (!isset($_SESSION["id"])) {\n  echo "Accesso negato";\n}\necho "Dati riservati";'
          ),
        ],
        steps: [
          askWord(
            "Senza accesso si vedono i dati riservati? Scrivi sì o no.",
            "sì"
          ),
          askWord("Quale istruzione manca dentro if?", "exit", [
            "exit;",
            "die",
            "exit()",
          ]),
        ],
      },
      page(
        "Se nella sessione non c’è utente mostra solo «Devi fare l’accesso». Altrimenti mostra «Area riservata».",
        'session_start();\nif (!isset($_SESSION["utente"])) {\n  echo "Devi fare l’accesso";\n  exit;\n}\necho "Area riservata";',
        [
          { hides: ["Area riservata"], shows: ["Devi fare l’accesso"] },
          { session: { utente: "Ada" }, shows: ["Area riservata"] },
        ]
      ),
      page(
        "Solo chi ha il ruolo admin nella sessione, chiave ruolo, vede «Pannello». Tutti gli altri vedono «Accesso negato».",
        'session_start();\nif (!isset($_SESSION["ruolo"]) || $_SESSION["ruolo"] != "admin") {\n  echo "Accesso negato";\n  exit;\n}\necho "Pannello";',
        [
          {
            hides: ["negato"],
            session: { ruolo: "admin" },
            shows: ["Pannello"],
          },
          {
            hides: ["Pannello"],
            session: { ruolo: "socio" },
            shows: ["Accesso negato"],
          },
          { hides: ["Pannello"], shows: ["Accesso negato"] },
        ]
      ),
      page(
        "Scrivi un menu. Chi ha nome nella sessione vede «Esci», gli altri vedono «Accedi». Tutti vedono «Home».",
        'session_start();\necho "<a href=\'index.php\'>Home</a> ";\nif (isset($_SESSION["nome"])) {\n  echo "<a href=\'logout.php\'>Esci</a>";\n} else {\n  echo "<a href=\'login.php\'>Accedi</a>";\n}',
        [
          { hides: ["Esci"], shows: ["Home", "Accedi"] },
          {
            hides: ["Accedi"],
            session: { nome: "Ada" },
            shows: ["Home", "Esci"],
          },
        ]
      ),
      page(
        "La pagina riceve id con GET. Nella sessione c’è id_socio. Se sono uguali mostra «Il tuo profilo», altrimenti «Accesso negato». Anche senza accesso mostra «Accesso negato».",
        'session_start();\nif (!isset($_SESSION["id_socio"]) || $_SESSION["id_socio"] != $_GET["id"]) {\n  echo "Accesso negato";\n  exit;\n}\necho "Il tuo profilo";',
        [
          {
            get: { id: "5" },
            session: { id_socio: "5" },
            shows: ["Il tuo profilo"],
          },
          {
            get: { id: "6" },
            hides: ["Il tuo profilo"],
            session: { id_socio: "5" },
            shows: ["Accesso negato"],
          },
          {
            get: { id: "5" },
            hides: ["Il tuo profilo"],
            shows: ["Accesso negato"],
          },
        ]
      ),
      {
        prompt: [
          text(
            "Un sito nasconde il link «Gestione» a chi non è admin. La pagina gestione.php però non controlla la sessione."
          ),
        ],
        steps: [
          askReason(
            "È sicuro? Spiega in due frasi.",
            "No. Chi conosce l’indirizzo può aprire gestione.php anche senza il link. Il controllo va fatto dentro la pagina, sul server.",
            [
              ["no", "Dice che non è sicuro"],
              [
                "indirizzo",
                "Chiunque può aprire la pagina scrivendo l’indirizzo",
              ],
              ["controllo", "La pagina stessa deve controllare la sessione"],
            ]
          ),
        ],
      },
    ],
    id: PROTETTE,
    lesson: [
      text(
        "Al login salvi nella sessione chi è l’utente. Ogni pagina riservata lo controlla."
      ),
      code(
        "php",
        '<?php\nsession_start();\nif (!isset($_SESSION["id_socio"])) {\n  echo "Devi fare l’accesso";\n  exit;\n}\n// da qui in poi l’utente è riconosciuto'
      ),
      text("exit ferma la pagina. Senza exit il resto si vede comunque."),
      text(
        "Il controllo va in cima a ogni pagina riservata. Nascondere il link nel menu non basta."
      ),
      text("Se ci sono più ruoli, salva anche il ruolo e controllalo."),
      code("php", 'if ($_SESSION["ruolo"] != "admin") {'),
    ],
    needs: [SESSIONI],
    title: "Una pagina riservata a chi ha fatto l’accesso",
    unit: UNIT,
  }),

  skill({
    contains: [[PROTETTE, 1]],
    example: {
      prompt: [
        text(
          "Chi non ha fatto l’accesso deve finire su login.php invece di vedere un messaggio."
        ),
      ],
      steps: [
        [
          text("header manda il browser a un’altra pagina."),
          code("php", 'header("Location: login.php");'),
        ],
        [
          text("Subito dopo metto exit. Prima non deve esserci nessun echo."),
          code(
            "php",
            '<?php\nsession_start();\nif (!isset($_SESSION["id_socio"])) {\n  header("Location: login.php");\n  exit;\n}\necho "I miei corsi";'
          ),
        ],
      ],
    },
    exercises: [
      page(
        "Manda subito l’utente alla pagina index.php.",
        'header("Location: index.php");\nexit;',
        [{ redirect: "index.php" }]
      ),
      {
        prompt: [
          code(
            "php",
            '<?php\necho "Attendi";\nheader("Location: home.php");\nexit;'
          ),
        ],
        steps: [
          askWord(
            "PHP può dare un errore. Quale istruzione non deve stare prima di header?",
            "echo",
            ['echo "Attendi"', 'echo "Attendi";', "l’echo"]
          ),
        ],
      },
      page(
        "Pagina riservata. Senza utente nella sessione manda a login.php. Altrimenti mostra «Area riservata».",
        'session_start();\nif (!isset($_SESSION["utente"])) {\n  header("Location: login.php");\n  exit;\n}\necho "Area riservata";',
        [
          { hides: ["Area riservata"], redirect: "login.php" },
          { session: { utente: "Ada" }, shows: ["Area riservata"] },
        ]
      ),
      page(
        "Arriva nome con POST. Salvalo nella sessione con la chiave nome e manda a profilo.php.",
        'session_start();\n$_SESSION["nome"] = $_POST["nome"];\nheader("Location: profilo.php");\nexit;',
        [
          {
            post: { nome: "Ivan" },
            redirect: "profilo.php",
            sessionAfter: { nome: "Ivan" },
          },
          {
            post: { nome: "Rita" },
            redirect: "profilo.php",
            sessionAfter: { nome: "Rita" },
          },
        ]
      ),
      page(
        "Dopo il login. Se nella sessione il ruolo è admin manda a pannello.php, altrimenti a home.php.",
        'session_start();\nif ($_SESSION["ruolo"] == "admin") {\n  header("Location: pannello.php");\n} else {\n  header("Location: home.php");\n}\nexit;',
        [
          { redirect: "pannello.php", session: { ruolo: "admin" } },
          { redirect: "home.php", session: { ruolo: "socio" } },
        ]
      ),
      page(
        "Arriva voto con POST. Se è un numero da 1 a 10 manda a grazie.php. Altrimenti mostra «Voto non valido».",
        '$voto = $_POST["voto"] ?? "";\nif (is_numeric($voto) && $voto >= 1 && $voto <= 10) {\n  header("Location: grazie.php");\n  exit;\n}\necho "Voto non valido";',
        [
          { post: { voto: "7" }, redirect: "grazie.php" },
          { post: { voto: "0" }, shows: ["Voto non valido"] },
          { post: { voto: "ciao" }, shows: ["Voto non valido"] },
        ]
      ),
    ],
    id: REDIRECT,
    lesson: [
      text("header con Location manda il browser a un’altra pagina."),
      code("php", 'header("Location: login.php");\nexit;'),
      text("Servono due regole."),
      table(
        ["regola", "perché"],
        [
          ["nessun echo prima", "le intestazioni partono prima della pagina"],
          ["exit subito dopo", "altrimenti PHP esegue anche il resto"],
        ]
      ),
      text("Anche uno spazio o un tag HTML prima di <?php conta come testo."),
      text(
        "Dopo un inserimento manda sempre a un’altra pagina. Così, se l’utente ricarica, i dati non partono due volte."
      ),
    ],
    needs: [PROTETTE],
    title: "Mandare a un’altra pagina: header",
    unit: UNIT,
  }),
];
