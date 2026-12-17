import {
  askJudged,
  askNumber,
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
 * Unit 12: just enough HTML and CSS to write the pages of the second paper,
 * with the form as its centre. A page cannot be run to be judged, so short
 * questions come first and a language model reads the pages.
 */

const UNIT = "HTML e CSS";

const PAGINA = "inf.html.pagina";
const ELEMENTI = "inf.html.elementi";
const ELENCHI = "inf.html.elenchi";
const FORM = "inf.html.form";
const CONTROLLI = "inf.html.controlli";
const INVIO = "inf.html.invio";
const CSS = "inf.html.css";
const CSS_DOVE = "inf.html.css-dove";
const DIV = "inf.html.div";

type Points = Parameters<typeof askJudged>[3];

/** An exercise answered with HTML or CSS. */
const write = (
  request: string,
  expected: string,
  points: Points
): Exercise => ({
  prompt: [text(request)],
  steps: [askJudged("Scrivi il codice", "code", expected, points)],
});

const CHIUSI = ["chiusi", "I tag sono chiusi nel modo giusto"] as const;

export const htmlCss = [
  skill({
    after: ["inf.ava.xml-json"],
    example: {
      prompt: [
        text(
          "Scrivi una pagina con titolo della scheda «Biblioteca» e un paragrafo di benvenuto."
        ),
      ],
      steps: [
        [
          text("Comincio con il tipo di documento e il tag html."),
          code("html", '<!DOCTYPE html>\n<html lang="it">\n</html>'),
        ],
        [
          text(
            "Dentro metto head e body. Il titolo va in head, il testo in body."
          ),
          code(
            "html",
            '<!DOCTYPE html>\n<html lang="it">\n<head>\n  <meta charset="UTF-8">\n  <title>Biblioteca</title>\n</head>\n<body>\n  <p>Benvenuto!</p>\n</body>\n</html>'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("In quale parte della pagina va? Scrivi head o body.")],
        steps: [
          askWord("Il testo che si legge nella pagina", "body"),
          askWord("Il nome che si legge nella scheda del browser", "head"),
        ],
      },
      {
        prompt: [code("html", "<title>Biblioteca<title>")],
        steps: [
          askWord(
            "C’è un errore. Quale simbolo manca nel secondo tag?",
            "barra",
            ["la barra", "slash", "lo slash", "la barra /", "una barra"]
          ),
          askWord(
            "Dove si legge il testo di title? Scrivi scheda o pagina.",
            "scheda"
          ),
        ],
      },
      {
        prompt: [text("Scrivi il nome del tag, senza parentesi.")],
        steps: [
          askWord("Contiene tutta la pagina.", "html"),
          askWord(
            "Contiene le informazioni sulla pagina, come il titolo.",
            "head"
          ),
          askWord("Contiene ciò che si vede.", "body"),
        ],
      },
      {
        prompt: [code("html", "<p>Ciao <b>Ada</p></b>")],
        steps: [
          askWord(
            "I tag si chiudono nell’ordine sbagliato. Quale devi chiudere per primo?",
            "b",
            ["/b", "il tag b"]
          ),
        ],
      },
      write(
        "Scrivi una pagina completa. Il titolo della scheda è «Palestra». Nella pagina c’è il paragrafo «Aperti dal lunedì al sabato».",
        '<!DOCTYPE html>\n<html lang="it">\n<head>\n  <meta charset="UTF-8">\n  <title>Palestra</title>\n</head>\n<body>\n  <p>Aperti dal lunedì al sabato</p>\n</body>\n</html>',
        [
          ["struttura", "La pagina ha html, head e body annidati bene"],
          ["title", "Il testo Palestra è in title, dentro head"],
          ["p", "Il paragrafo è in un tag p, dentro body"],
        ]
      ),
      write(
        "Scrivi una pagina completa per un cinema. Indica la lingua italiana e la codifica UTF-8. Il titolo della scheda è «Cinema Luna». Nella pagina ci sono due paragrafi a tua scelta.",
        '<!DOCTYPE html>\n<html lang="it">\n<head>\n  <meta charset="UTF-8">\n  <title>Cinema Luna</title>\n</head>\n<body>\n  <p>Stasera: Il faro.</p>\n  <p>Inizio alle 21.</p>\n</body>\n</html>',
        [
          ["struttura", "La pagina ha html, head e body annidati bene"],
          ["lingua", 'Il tag html ha lang="it"'],
          ["codifica", "In head c’è meta charset UTF-8"],
          ["paragrafi", "In body ci sono due paragrafi p"],
        ]
      ),
    ],
    id: PAGINA,
    lesson: [
      text("HTML descrive il contenuto di una pagina con dei tag."),
      text("Un tag si apre e si chiude. La chiusura ha una barra."),
      code("html", "<p>Un paragrafo</p>"),
      text("Ogni pagina ha questo scheletro."),
      code(
        "html",
        '<!DOCTYPE html>\n<html lang="it">\n<head>\n  <meta charset="UTF-8">\n  <title>Nome della scheda</title>\n</head>\n<body>\n  Qui va ciò che si vede.\n</body>\n</html>'
      ),
      text("In head ci sono le informazioni. In body c’è il contenuto."),
      text(
        "I tag si chiudono al contrario: l’ultimo aperto è il primo chiuso."
      ),
    ],
    title: "La struttura di una pagina",
    unit: UNIT,
  }),

  skill({
    contains: [[PAGINA, 0.5]],
    example: {
      prompt: [
        text(
          "Scrivi un titolo «I nostri corsi», un paragrafo e un link alla pagina orari.html."
        ),
      ],
      steps: [
        [
          text("Il titolo principale è h1. Il paragrafo è p."),
          code(
            "html",
            "<h1>I nostri corsi</h1>\n<p>Scegli il corso adatto a te.</p>"
          ),
        ],
        [
          text("Il link è a. L’indirizzo va in href, il testo tra i tag."),
          code("html", '<a href="orari.html">Guarda gli orari</a>'),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Scrivi il nome del tag, senza parentesi.")],
        steps: [
          askWord("Il titolo più importante della pagina", "h1"),
          askWord("Un paragrafo", "p"),
          askWord("Un collegamento a un’altra pagina", "a"),
        ],
      },
      {
        prompt: [
          code("html", '<img src="gatto.jpg" alt="Un gatto sul divano">'),
        ],
        steps: [
          askWord("Quale attributo dice quale file mostrare?", "src"),
          askWord(
            "Quale attributo contiene la descrizione per chi non vede l’immagine?",
            "alt"
          ),
        ],
      },
      {
        prompt: [code("html", '<a src="contatti.html">Contatti</a>')],
        steps: [
          askWord("L’attributo è sbagliato. Qual è quello giusto?", "href"),
        ],
      },
      write(
        "Scrivi il titolo principale «Ricette», poi un sottotitolo «Torta di mele» e un paragrafo con una frase.",
        "<h1>Ricette</h1>\n<h2>Torta di mele</h2>\n<p>Una torta semplice per la domenica.</p>",
        [
          ["h1", "Ricette è in un h1"],
          ["h2", "Torta di mele è in un titolo di livello inferiore, come h2"],
          ["p", "La frase è in un paragrafo p"],
        ]
      ),
      write(
        "Scrivi un’immagine del file logo.png, con la descrizione «Logo della palestra». Sotto metti un link con testo «Iscriviti» alla pagina iscrizione.php.",
        '<img src="logo.png" alt="Logo della palestra">\n<a href="iscrizione.php">Iscriviti</a>',
        [
          ["img", "Usa img con src logo.png"],
          ["alt", "L’immagine ha alt con la descrizione"],
          ["a", "Il link usa a con href iscrizione.php e il testo Iscriviti"],
        ]
      ),
      write(
        "Scrivi il corpo della pagina di un libro. Servono il titolo principale, l’immagine della copertina con descrizione, un paragrafo con la parola «novità» in evidenza e un link per tornare a index.html.",
        '<h1>La gita</h1>\n<img src="gita.jpg" alt="Copertina di La gita">\n<p>Una <strong>novità</strong> di questo mese.</p>\n<a href="index.html">Torna all’inizio</a>',
        [
          ["h1", "C’è un titolo principale h1"],
          ["img", "C’è un’immagine con src e alt"],
          [
            "strong",
            "La parola novità è in strong, b oppure em, dentro un paragrafo",
          ],
          ["a", "C’è un link a index.html"],
        ]
      ),
    ],
    id: ELEMENTI,
    lesson: [
      text("Questi sono i tag che usi sempre."),
      table(
        ["tag", "che cosa è"],
        [
          ["h1, h2, h3", "titoli, dal più al meno importante"],
          ["p", "un paragrafo"],
          ["a", "un link"],
          ["img", "un’immagine"],
          ["strong", "testo importante"],
          ["br", "a capo"],
        ]
      ),
      text(
        "Un tag può avere degli attributi: nome, uguale, valore tra virgolette."
      ),
      code(
        "html",
        '<a href="corsi.html">I corsi</a>\n<img src="foto.jpg" alt="La sala pesi">'
      ),
      text("img e br non si chiudono: non contengono testo."),
      text("Scrivi sempre alt. Lo legge chi non può vedere l’immagine."),
    ],
    needs: [PAGINA],
    title: "Titoli, paragrafi, link e immagini",
    unit: UNIT,
  }),

  skill({
    contains: [[ELEMENTI, 0.5]],
    example: {
      prompt: [
        text(
          "Scrivi una tabella con due corsi: Yoga il lunedì, Nuoto il martedì."
        ),
      ],
      steps: [
        [
          text("La prima riga ha le intestazioni: th."),
          code("html", "<tr>\n  <th>Corso</th>\n  <th>Giorno</th>\n</tr>"),
        ],
        [
          text("Poi una riga per corso, con le celle td. Tutto dentro table."),
          code(
            "html",
            "<table>\n  <tr><th>Corso</th><th>Giorno</th></tr>\n  <tr><td>Yoga</td><td>lunedì</td></tr>\n  <tr><td>Nuoto</td><td>martedì</td></tr>\n</table>"
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Scrivi il nome del tag, senza parentesi.")],
        steps: [
          askWord("Una riga di una tabella", "tr"),
          askWord("Una cella normale", "td"),
          askWord("Una cella di intestazione", "th"),
        ],
      },
      {
        prompt: [text("Scrivi il nome del tag, senza parentesi.")],
        steps: [
          askWord("Un elenco numerato", "ol"),
          askWord("Un elenco con i pallini", "ul"),
          askWord("Una voce di un elenco", "li"),
        ],
      },
      {
        prompt: [
          text(
            "Una tabella ha un’intestazione e 5 prodotti. Ogni prodotto ha nome, prezzo e categoria."
          ),
        ],
        steps: [
          askNumber("Quanti tag tr si aprono?", 6),
          askNumber("Quanti tag td si aprono?", 15),
        ],
      },
      write(
        "Scrivi un elenco con i pallini e tre voci: pane, latte, uova.",
        "<ul>\n  <li>pane</li>\n  <li>latte</li>\n  <li>uova</li>\n</ul>",
        [
          ["ul", "L’elenco è in ul"],
          ["li", "Ogni voce è in un li"],
        ]
      ),
      write(
        "Scrivi una tabella con le intestazioni Nome e Voto, e due righe: Ada 9, Leo 7.",
        "<table>\n  <tr><th>Nome</th><th>Voto</th></tr>\n  <tr><td>Ada</td><td>9</td></tr>\n  <tr><td>Leo</td><td>7</td></tr>\n</table>",
        [
          ["table", "Tutto è dentro table"],
          ["righe", "Ci sono tre righe tr"],
          ["celle", "Le intestazioni sono th e i dati sono td"],
        ]
      ),
      write(
        "Scrivi un menu: un elenco con i pallini di tre link. I link sono Home per index.html, Corsi per corsi.php e Contatti per contatti.html.",
        '<ul>\n  <li><a href="index.html">Home</a></li>\n  <li><a href="corsi.php">Corsi</a></li>\n  <li><a href="contatti.html">Contatti</a></li>\n</ul>',
        [
          ["elenco", "C’è un ul con tre li"],
          ["link", "Ogni li contiene un a con l’href giusto"],
          CHIUSI,
        ]
      ),
    ],
    id: ELENCHI,
    lesson: [
      text(
        "Un elenco con i pallini è ul. Un elenco numerato è ol. Ogni voce è li."
      ),
      code("html", "<ul>\n  <li>Yoga</li>\n  <li>Nuoto</li>\n</ul>"),
      text("Una tabella è fatta di righe, e le righe di celle."),
      table(
        ["tag", "che cosa è"],
        [
          ["table", "la tabella"],
          ["tr", "una riga"],
          ["th", "una cella di intestazione"],
          ["td", "una cella di dati"],
        ]
      ),
      text(
        "Non esiste un tag per le colonne. La colonna viene dall’ordine delle celle."
      ),
      text(
        "Ogni riga deve avere lo stesso numero di celle. La tabella ti serve per mostrare il risultato di una query."
      ),
    ],
    needs: [ELEMENTI],
    title: "Elenchi e tabelle",
    unit: UNIT,
  }),

  skill({
    contains: [[ELEMENTI, 0.5]],
    example: {
      prompt: [text("Scrivi un form con nome, email e pulsante di invio.")],
      steps: [
        [
          text(
            "Un campo è una label più un input. Il for della label è uguale all’id dell’input."
          ),
          code(
            "html",
            '<label for="nome">Nome</label>\n<input type="text" id="nome" name="nome">'
          ),
        ],
        [
          text("Per l’email cambio il tipo. Alla fine metto il pulsante."),
          code(
            "html",
            '<form>\n  <label for="nome">Nome</label>\n  <input type="text" id="nome" name="nome" required>\n\n  <label for="email">Email</label>\n  <input type="email" id="email" name="email" required>\n\n  <button type="submit">Invia</button>\n</form>'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Quale valore di type usi? Scrivi una parola.")],
        steps: [
          askWord("Una password, con i caratteri nascosti", "password"),
          askWord("Una data, con il calendario", "date"),
          askWord("Una quantità", "number"),
        ],
      },
      {
        prompt: [
          code(
            "html",
            '<label for="citta">Città</label>\n<input type="text" id="paese" name="citta">'
          ),
        ],
        steps: [
          askWord(
            "La label non è collegata al campo. Quale valore deve avere l’id?",
            "citta"
          ),
          askWord("Quale attributo rende il campo obbligatorio?", "required"),
        ],
      },
      write(
        "Scrivi una label «Cognome» e il suo campo di testo. I due devono essere collegati.",
        '<label for="cognome">Cognome</label>\n<input type="text" id="cognome" name="cognome">',
        [
          ["input", "C’è un input di tipo testo"],
          ["label", "C’è una label con testo Cognome"],
          [
            "collegati",
            "Il for della label è uguale all’id dell’input, oppure l’input è dentro la label",
          ],
        ]
      ),
      write(
        "Scrivi un form di accesso con email, password e pulsante «Accedi».",
        '<form>\n  <label for="email">Email</label>\n  <input type="email" id="email" name="email" required>\n  <label for="password">Password</label>\n  <input type="password" id="password" name="password" required>\n  <button type="submit">Accedi</button>\n</form>',
        [
          ["form", "Tutto è dentro un tag form"],
          [
            "email",
            "C’è un input per l’email, con type email o text, e un name",
          ],
          ["password", "C’è un input con type password e un name"],
          ["pulsante", "C’è un pulsante che invia il form, con testo Accedi"],
        ]
      ),
      write(
        "Scrivi un form per prenotare un tavolo. Servono nome, giorno e numero di persone, da 1 a 10. Tutti i campi sono obbligatori.",
        '<form>\n  <label for="nome">Nome</label>\n  <input type="text" id="nome" name="nome" required>\n  <label for="giorno">Giorno</label>\n  <input type="date" id="giorno" name="giorno" required>\n  <label for="persone">Persone</label>\n  <input type="number" id="persone" name="persone" min="1" max="10" required>\n  <button type="submit">Prenota</button>\n</form>',
        [
          ["giorno", "Il giorno ha type date"],
          ["persone", "Le persone hanno type number con min 1 e max 10"],
          ["obbligatori", "I campi hanno required"],
          ["invio", "C’è un pulsante di invio dentro il form"],
        ]
      ),
      write(
        "Scrivi il form di registrazione di un sito. Servono nome, cognome, email, data di nascita e password di almeno 8 caratteri. Ogni campo ha la sua label.",
        '<form>\n  <label for="nome">Nome</label>\n  <input type="text" id="nome" name="nome" required>\n  <label for="cognome">Cognome</label>\n  <input type="text" id="cognome" name="cognome" required>\n  <label for="email">Email</label>\n  <input type="email" id="email" name="email" required>\n  <label for="nascita">Data di nascita</label>\n  <input type="date" id="nascita" name="nascita" required>\n  <label for="password">Password</label>\n  <input type="password" id="password" name="password" minlength="8" required>\n  <button type="submit">Registrati</button>\n</form>',
        [
          ["campi", "Ci sono i cinque campi, ognuno con un name"],
          ["tipi", "Email, data e password hanno il type adatto"],
          ["minimo", "La password ha minlength 8"],
          ["label", "Ogni campo ha una label"],
        ]
      ),
    ],
    id: FORM,
    lesson: [
      text("Un form raccoglie i dati dell’utente. Ogni campo è un input."),
      code(
        "html",
        '<form>\n  <label for="email">Email</label>\n  <input type="email" id="email" name="email" required>\n  <button type="submit">Invia</button>\n</form>'
      ),
      text(
        "label è il testo del campo. Il suo for è uguale all’id dell’input."
      ),
      table(
        ["type", "per che cosa"],
        [
          ["text", "un testo breve"],
          ["email", "un indirizzo email"],
          ["password", "una password, nascosta"],
          ["number", "un numero, con min e max"],
          ["date", "una data"],
        ]
      ),
      text("required rende il campo obbligatorio."),
      text("button con type submit invia il form."),
    ],
    needs: [ELEMENTI],
    title: "I form: input, label e button",
    unit: UNIT,
  }),

  skill({
    contains: [[FORM, 1]],
    example: {
      prompt: [
        text(
          "Scrivi la scelta della taglia: S, M o L. Se ne può scegliere una sola."
        ),
      ],
      steps: [
        [
          text(
            "Una sola scelta: radio oppure select. Uso radio. Il name deve essere uguale per tutti."
          ),
          code(
            "html",
            '<label><input type="radio" name="taglia" value="S"> S</label>\n<label><input type="radio" name="taglia" value="M"> M</label>\n<label><input type="radio" name="taglia" value="L"> L</label>'
          ),
        ],
        [
          text("Con molte scelte è più comodo un menu."),
          code(
            "html",
            '<select name="taglia">\n  <option value="S">S</option>\n  <option value="M">M</option>\n  <option value="L">L</option>\n</select>'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          text(
            "Quale controllo usi? Scrivi select, radio, checkbox o textarea."
          ),
        ],
        steps: [
          askWord("Scegliere una provincia tra 107", "select"),
          askWord("Accettare le condizioni d’uso", "checkbox"),
          askWord("Scrivere una recensione lunga", "textarea"),
        ],
      },
      {
        prompt: [
          code(
            "html",
            '<input type="radio" name="a" value="si"> Sì\n<input type="radio" name="b" value="no"> No'
          ),
        ],
        steps: [
          askWord("Si possono scegliere tutti e due? Scrivi sì o no.", "sì"),
          askWord("Quale attributo deve essere uguale?", "name"),
        ],
      },
      {
        prompt: [
          code(
            "html",
            '<select name="corso">\n  <option value="3">Nuoto</option>\n</select>'
          ),
          text("L’utente sceglie Nuoto e invia."),
        ],
        steps: [askWord("Quale valore arriva al server?", "3", ["tre"])],
      },
      write(
        "Scrivi un menu a discesa con name genere e tre scelte: giallo, romanzo, saggio.",
        '<select name="genere">\n  <option value="giallo">giallo</option>\n  <option value="romanzo">romanzo</option>\n  <option value="saggio">saggio</option>\n</select>',
        [
          ["select", "C’è un select con name genere"],
          ["option", "Le tre scelte sono option"],
        ]
      ),
      write(
        "Scrivi una domanda con due risposte, Sì e No. Se ne sceglie una sola. Usa i radio con name fumatore.",
        '<p>Fumatore?</p>\n<label><input type="radio" name="fumatore" value="si"> Sì</label>\n<label><input type="radio" name="fumatore" value="no"> No</label>',
        [
          ["radio", "Ci sono due input con type radio"],
          ["name", "I due radio hanno lo stesso name, fumatore"],
          ["value", "I due radio hanno value diversi"],
        ]
      ),
      write(
        "Scrivi il form di una recensione. Servono un menu con le stelle da 1 a 5 e un’area di testo per il commento. Aggiungi una casella per restare anonimi e il pulsante di invio.",
        '<form>\n  <label for="stelle">Stelle</label>\n  <select id="stelle" name="stelle">\n    <option value="1">1</option>\n    <option value="2">2</option>\n    <option value="3">3</option>\n    <option value="4">4</option>\n    <option value="5">5</option>\n  </select>\n  <label for="commento">Commento</label>\n  <textarea id="commento" name="commento" rows="4"></textarea>\n  <label><input type="checkbox" name="anonimo" value="1"> Resta anonimo</label>\n  <button type="submit">Invia</button>\n</form>',
        [
          ["select", "Le stelle sono un select con cinque option"],
          ["textarea", "Il commento è una textarea, con il tag di chiusura"],
          ["checkbox", "L’anonimato è un input con type checkbox"],
          ["name", "Ogni controllo ha un name"],
        ]
      ),
    ],
    id: CONTROLLI,
    lesson: [
      text("Non tutti i campi sono righe di testo."),
      table(
        ["controllo", "quando usarlo"],
        [
          ["select", "una scelta tra molte"],
          ["radio", "una scelta tra poche"],
          ["checkbox", "sì o no, oppure più scelte"],
          ["textarea", "un testo lungo"],
        ]
      ),
      text("In un select ogni scelta è una option."),
      code(
        "html",
        '<select name="corso">\n  <option value="1">Yoga</option>\n  <option value="3">Nuoto</option>\n</select>'
      ),
      text("L’utente vede Yoga. Al server arriva il value: 1."),
      text(
        "I radio dello stesso gruppo hanno lo stesso name. Altrimenti si possono scegliere tutti."
      ),
    ],
    needs: [FORM],
    title: "Select, radio, checkbox e textarea",
    unit: UNIT,
  }),

  skill({
    contains: [[FORM, 1]],
    example: {
      prompt: [
        text(
          "Il form di accesso deve mandare i dati alla pagina login.php, senza mostrarli nell’indirizzo."
        ),
      ],
      steps: [
        [
          text(
            "La pagina che riceve va in action. Per non mostrare i dati uso POST."
          ),
          code("html", '<form action="login.php" method="post">'),
        ],
        [
          text("Ogni campo ha un name. È il nome con cui il server lo trova."),
          code(
            "html",
            '<form action="login.php" method="post">\n  <input type="email" name="email">\n  <input type="password" name="password">\n  <button type="submit">Accedi</button>\n</form>'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Scrivi il nome dell’attributo.")],
        steps: [
          askWord("Dice a quale pagina vanno i dati.", "action"),
          askWord("Dice se usare GET o POST.", "method"),
          askWord("Dice con quale nome il campo arriva al server.", "name"),
        ],
      },
      {
        prompt: [
          code(
            "html",
            '<form action="cerca.php" method="get">\n  <input type="text" id="testo">\n  <button type="submit">Cerca</button>\n</form>'
          ),
        ],
        steps: [
          askWord(
            "Il server non riceve il testo. Quale attributo manca nell’input?",
            "name"
          ),
        ],
      },
      {
        prompt: [
          code(
            "html",
            '<form action="cerca.php" method="get">\n  <input type="text" name="titolo">\n</form>'
          ),
          text("L’utente scrive «mare» e invia."),
        ],
        steps: [
          askWord("Completa l’indirizzo: cerca.php?", "titolo=mare", [
            "?titolo=mare",
            "cerca.php?titolo=mare",
          ]),
          askWord(
            "Con method post il testo si vede nell’indirizzo? Scrivi sì o no.",
            "no"
          ),
        ],
      },
      write(
        "Scrivi un form di ricerca. Manda il campo parola alla pagina cerca.php con GET.",
        '<form action="cerca.php" method="get">\n  <label for="parola">Cerca</label>\n  <input type="text" id="parola" name="parola">\n  <button type="submit">Cerca</button>\n</form>',
        [
          ["action", "Il form ha action cerca.php"],
          ["method", "Il metodo è get, oppure non è scritto"],
          ["name", "L’input ha name parola"],
        ]
      ),
      write(
        "Scrivi un form che aggiunge un libro. Manda titolo, anno e prezzo alla pagina aggiungi.php con POST.",
        '<form action="aggiungi.php" method="post">\n  <label for="titolo">Titolo</label>\n  <input type="text" id="titolo" name="titolo" required>\n  <label for="anno">Anno</label>\n  <input type="number" id="anno" name="anno" required>\n  <label for="prezzo">Prezzo</label>\n  <input type="number" id="prezzo" name="prezzo" step="0.01" required>\n  <button type="submit">Aggiungi</button>\n</form>',
        [
          ["form", "Il form ha action aggiungi.php e method post"],
          ["campi", "Ci sono i campi con name titolo, anno e prezzo"],
          ["tipi", "Anno e prezzo hanno type number"],
          ["invio", "C’è un pulsante di invio"],
        ]
      ),
      write(
        "Scrivi un form che modifica l’email di un utente. Manda i dati a modifica.php con POST. L’id dell’utente è 7: deve arrivare al server, ma l’utente non lo vede.",
        '<form action="modifica.php" method="post">\n  <input type="hidden" name="id" value="7">\n  <label for="email">Nuova email</label>\n  <input type="email" id="email" name="email" required>\n  <button type="submit">Salva</button>\n</form>',
        [
          ["form", "Il form ha action modifica.php e method post"],
          ["hidden", "L’id 7 è in un input con type hidden e un name"],
          ["email", "C’è un campo email con un name"],
        ]
      ),
    ],
    id: INVIO,
    lesson: [
      text("Tre attributi portano i dati dal form al server."),
      code(
        "html",
        '<form action="login.php" method="post">\n  <input type="email" name="email">\n</form>'
      ),
      table(
        ["attributo", "che cosa dice"],
        [
          ["action", "la pagina che riceve i dati"],
          ["method", "come viaggiano: get o post"],
          ["name", "il nome del dato"],
        ]
      ),
      text("Con get i dati stanno nell’indirizzo: cerca.php?titolo=mare."),
      text(
        "Con post non si vedono nell’indirizzo. Usalo per password e modifiche."
      ),
      text(
        "Senza name il campo non arriva. id serve alla label, name serve al server."
      ),
      text("type hidden manda un valore che l’utente non vede."),
    ],
    needs: [FORM],
    title: "Action, method e name",
    unit: UNIT,
  }),

  skill({
    contains: [[ELEMENTI, 0.5]],
    example: {
      prompt: [text("I titoli h1 devono essere blu e centrati.")],
      steps: [
        [
          text("Il selettore dice a chi si applica: h1."),
          code("html", "h1 {\n}"),
        ],
        [
          text(
            "Dentro le graffe scrivo proprietà, due punti, valore e punto e virgola."
          ),
          code("html", "h1 {\n  color: blue;\n  text-align: center;\n}"),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Scrivi il nome della proprietà CSS.")],
        steps: [
          askWord("Il colore del testo", "color"),
          askWord("Il colore dello sfondo", "background-color", ["background"]),
          askWord("La grandezza del testo", "font-size"),
        ],
      },
      {
        prompt: [code("html", "p {\n  color = red;\n}")],
        steps: [
          askWord(
            "C’è un errore. Quale simbolo ci vuole al posto dell’uguale?",
            "due punti",
            ["i due punti", "duepunti"]
          ),
          askWord("A quali tag si applica la regola?", "p", [
            "ai paragrafi",
            "paragrafi",
            "i paragrafi",
          ]),
        ],
      },
      {
        prompt: [text("Uno spazio può essere dentro o fuori dal bordo.")],
        steps: [
          askWord(
            "Lo spazio tra il testo e il bordo. Quale proprietà?",
            "padding"
          ),
          askWord("Lo spazio fuori dal bordo. Quale proprietà?", "margin"),
        ],
      },
      write(
        "Scrivi la regola CSS: i paragrafi sono grigi e grandi 18 pixel.",
        "p {\n  color: gray;\n  font-size: 18px;\n}",
        [
          ["selettore", "Il selettore è p"],
          ["colore", "Usa color con un grigio"],
          ["grandezza", "Usa font-size 18px"],
        ]
      ),
      write(
        "Scrivi le regole CSS per una tabella. Le celle th e td hanno un bordo nero di 1 pixel e uno spazio interno di 8 pixel.",
        "th, td {\n  border: 1px solid black;\n  padding: 8px;\n}",
        [
          ["selettore", "La regola vale per th e per td"],
          ["bordo", "C’è un bordo di 1 pixel, solido e nero"],
          ["spazio", "C’è un padding di 8 pixel"],
        ]
      ),
      write(
        "Scrivi le regole CSS. La pagina ha lo sfondo chiaro e il carattere Arial. I link sono verdi e, quando ci passi sopra, sottolineati.",
        "body {\n  background-color: #f5f5f5;\n  font-family: Arial, sans-serif;\n}\n\na {\n  color: green;\n  text-decoration: none;\n}\n\na:hover {\n  text-decoration: underline;\n}",
        [
          ["body", "Una regola su body imposta sfondo e font-family"],
          ["link", "Una regola su a imposta il colore verde"],
          ["hover", "Una regola su a:hover mette la sottolineatura"],
        ]
      ),
    ],
    id: CSS,
    lesson: [
      text("HTML dice che cosa c’è. CSS dice che aspetto ha."),
      code("html", "h1 {\n  color: blue;\n  font-size: 32px;\n}"),
      text(
        "h1 è il selettore: a chi si applica. Dentro le graffe ci sono le proprietà con i valori."
      ),
      text(
        "Dopo la proprietà ci sono i due punti. Alla fine il punto e virgola."
      ),
      table(
        ["proprietà", "che cosa cambia"],
        [
          ["color", "il testo"],
          ["background-color", "lo sfondo"],
          ["font-size", "la grandezza"],
          ["text-align", "l’allineamento"],
          ["border", "il bordo"],
          ["padding", "lo spazio dentro il bordo"],
          ["margin", "lo spazio fuori dal bordo"],
        ]
      ),
      text("Più selettori si separano con la virgola: th, td."),
    ],
    needs: [ELENCHI],
    title: "CSS: selettori e proprietà",
    unit: UNIT,
  }),

  theory({
    after: [CSS],
    id: CSS_DOVE,
    items: [
      recall(
        `${CSS_DOVE}.tag`,
        "Quale tag collega una pagina a un file CSS esterno?",
        "link",
        ["<link>", "il tag link"]
      ),
      recall(
        `${CSS_DOVE}.interno`,
        "Quale tag contiene il CSS interno, dentro head?",
        "style",
        ["<style>", "il tag style"]
      ),
      recall(
        `${CSS_DOVE}.vince`,
        "Un paragrafo ha un colore in linea e un altro nel file esterno. Quale vince?",
        "in linea",
        ["quello in linea", "inline", "il colore in linea"]
      ),
      explain(
        `${CSS_DOVE}.confronto`,
        "In quali tre modi si può scrivere il CSS? Perché di solito conviene il file esterno?",
        "In linea, nell’attributo style di un tag. Interno, nel tag style dentro head. Esterno, in un file collegato con link. L’esterno conviene perché un solo file vale per tutte le pagine: cambio una regola e cambia tutto il sito.",
        [
          ["modi", "I tre modi sono in linea, interno ed esterno"],
          [
            "esterno",
            "Il file esterno vale per più pagine e si modifica una volta sola",
          ],
        ],
        [["separare", "Il file esterno separa il contenuto dall’aspetto"]]
      ),
    ],
    lesson: [
      text("Il CSS si può scrivere in tre posti."),
      text("In linea, dentro un tag. Vale solo per quello."),
      code("html", '<p style="color: red">Attenzione</p>'),
      text("Interno, in head. Vale per la pagina."),
      code("html", "<style>\n  p { color: red; }\n</style>"),
      text(
        "Esterno, in un file a parte. Vale per tutte le pagine che lo collegano."
      ),
      code("html", '<link rel="stylesheet" href="stile.css">'),
      text(
        "Il file esterno è la scelta migliore. Cambi una regola in un posto, e cambia tutto il sito."
      ),
      text(
        "Se due regole sono in conflitto, quella in linea vince sulle altre."
      ),
      text("CSS vuol dire Cascading Style Sheets, fogli di stile a cascata."),
    ],
    title: "CSS in linea, interno ed esterno",
    unit: UNIT,
  }),

  skill({
    contains: [[CSS, 1]],
    example: {
      prompt: [
        text(
          "Tutti gli avvisi della pagina hanno lo sfondo giallo. Il menu, che è uno solo, ha lo sfondo nero."
        ),
      ],
      steps: [
        [
          text(
            "Gli avvisi sono tanti: uso una classe. Il menu è unico: uso un id."
          ),
          code(
            "html",
            '<div id="menu">...</div>\n<p class="avviso">Posti finiti</p>\n<p class="avviso">Pagamento scaduto</p>'
          ),
        ],
        [
          text("In CSS la classe ha il punto, l’id ha il cancelletto."),
          code(
            "html",
            ".avviso {\n  background-color: yellow;\n}\n#menu {\n  background-color: black;\n}"
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [text("Scrivi class oppure id.")],
        steps: [
          askWord("Si può ripetere su più elementi.", "class", ["classe"]),
          askWord("In una pagina deve essere unico.", "id"),
          askWord("In CSS si scrive con il punto.", "class", ["classe"]),
        ],
      },
      {
        prompt: [code("html", '<p class="nota">Prezzi con IVA</p>')],
        steps: [
          askWord("Quale selettore CSS usi per questo paragrafo?", ".nota", [
            "p.nota",
          ]),
          askWord(
            "Posso usare la stessa classe su un altro paragrafo? Scrivi sì o no.",
            "sì"
          ),
        ],
      },
      {
        prompt: [text("Scrivi il nome del tag, senza parentesi.")],
        steps: [
          askWord("Un contenitore che va a capo e occupa tutta la riga", "div"),
          askWord(
            "Un contenitore per un pezzo di testo dentro una riga",
            "span"
          ),
        ],
      },
      write(
        "Scrivi un div con classe scheda. Dentro ci sono il titolo h2 «Yoga» e un paragrafo.",
        '<div class="scheda">\n  <h2>Yoga</h2>\n  <p>Il lunedì alle 18.</p>\n</div>',
        [
          ["div", "C’è un div con class scheda"],
          ["dentro", "Titolo h2 e paragrafo sono dentro il div"],
        ]
      ),
      write(
        "Scrivi la regola CSS per la classe scheda: bordo grigio di 1 pixel, spazio interno di 16 pixel, larghezza di 300 pixel.",
        ".scheda {\n  border: 1px solid gray;\n  padding: 16px;\n  width: 300px;\n}",
        [
          ["selettore", "Il selettore è .scheda, con il punto"],
          ["proprieta", "Ci sono border, padding e width con i valori giusti"],
        ]
      ),
      write(
        "Scrivi l’HTML e il CSS di una pagina divisa in tre parti: testata, contenuto e fondo. Usa tre contenitori con un id ciascuno. La testata ha lo sfondo blu e il testo bianco.",
        '<style>\n  #testata {\n    background-color: blue;\n    color: white;\n  }\n</style>\n\n<div id="testata"><h1>Palestra</h1></div>\n<div id="contenuto"><p>I nostri corsi</p></div>\n<div id="fondo"><p>Via Roma 5</p></div>',
        [
          [
            "parti",
            "Ci sono tre contenitori distinti, come div, header, main o footer",
          ],
          ["id", "Ogni contenitore ha un id diverso"],
          [
            "css",
            "Una regola con il cancelletto imposta sfondo blu e testo bianco della testata",
          ],
        ]
      ),
    ],
    id: DIV,
    lesson: [
      text(
        "Il tag div è una scatola. Raggruppa altri elementi. Da solo non si vede."
      ),
      text("Per dare uno stile solo ad alcuni elementi usa una classe."),
      code("html", '<div class="scheda">\n  <h2>Yoga</h2>\n</div>'),
      code("html", ".scheda {\n  border: 1px solid gray;\n}"),
      table(
        ["attributo", "quante volte", "in CSS"],
        [
          ["class", "su molti elementi", ".scheda"],
          ["id", "su uno solo", "#menu"],
        ]
      ),
      text("span è come div, ma per un pezzo di testo dentro una riga."),
      text(
        "Esistono anche contenitori con un significato: header, nav, main, footer."
      ),
    ],
    needs: [CSS],
    title: "Div, classi e id",
    unit: UNIT,
  }),
];
