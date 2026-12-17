import type { PageRequest } from "@diploma/course-format";

import {
  askNumber,
  askPage,
  askWord,
  code,
  skill,
  table,
  text,
} from "./build.ts";
import type { Exercise } from "./build.ts";

/**
 * Unit 13: PHP as a first programming language. Nothing is taken for granted:
 * variables, conditions and loops are taught here. The values are written at
 * the top of each page, because forms come in the next unit.
 */

const UNIT = "Le basi di PHP";

const PAGINA = "inf.php.pagina";
const TIPI = "inf.php.tipi";
const IF = "inf.php.if";
const SWITCH = "inf.php.switch";
const FOR = "inf.php.for";
const WHILE = "inf.php.while";
const ARRAY = "inf.php.array";
const FOREACH = "inf.php.foreach";
const FUNZIONI = "inf.php.funzioni";
const CASUALI = "inf.php.casuali";

/** An exercise answered with a page that shows the given texts. */
const page = (
  request: string,
  solution: string,
  expected: Pick<PageRequest, "hides" | "shows">,
  start?: string
): Exercise => ({
  prompt: [
    text(request),
    ...(start === undefined ? [] : [code("php", `<?php\n${start}`)]),
  ],
  steps: [
    askPage("Scrivi la pagina", {
      requests: [expected],
      solution: `<?php\n${start === undefined ? "" : `${start}\n\n`}${solution}`,
    }),
  ],
});

/** Reading a piece of code: what does it print? */
const prints = (
  source: string,
  answer: string,
  accept: readonly string[] = []
): Exercise => ({
  prompt: [code("php", `<?php\n${source}`)],
  steps: [askWord("Che cosa mostra la pagina?", answer, accept)],
});

export const phpBase = [
  skill({
    after: ["inf.html.div"],
    example: {
      prompt: [
        text(
          "Metti il nome Ada in una variabile. Mostra «Ciao Ada» in un paragrafo."
        ),
      ],
      steps: [
        [
          text("Creo la variabile. Il nome comincia con il dollaro."),
          code("php", '<?php\n$nome = "Ada";'),
        ],
        [
          text("Mostro il paragrafo con echo. Il punto unisce i testi."),
          code(
            "php",
            '<?php\n$nome = "Ada";\necho "<p>Ciao " . $nome . "</p>";'
          ),
        ],
      ],
    },
    exercises: [
      page("Mostra il testo «Benvenuto».", 'echo "Benvenuto";', {
        shows: ["Benvenuto"],
      }),
      {
        prompt: [code("php", '<?php\necho "Ciao"\necho "Ada";')],
        steps: [
          askWord(
            "Il codice dà un errore. Che cosa manca alla fine della prima riga?",
            "punto e virgola",
            ["il punto e virgola", "un punto e virgola"]
          ),
        ],
      },
      page(
        "Mostra il valore della variabile.",
        "echo $citta;",
        { shows: ["Arezzo"] },
        '$citta = "Arezzo";'
      ),
      page(
        "Mostra «Titolo: La tregua». Usa la variabile.",
        'echo "Titolo: " . $titolo;',
        { shows: ["Titolo: La tregua"] },
        '$titolo = "La tregua";'
      ),
      prints('$a = "sole";\n$b = "mare";\necho $b . $a;', "maresole", [
        "mare sole",
      ]),
      page(
        "Mostra «Ada Moretti, classe 5A» in un paragrafo. Usa le tre variabili.",
        'echo "<p>" . $nome . " " . $cognome . ", classe " . $classe . "</p>";',
        { shows: ["Ada Moretti, classe 5A"] },
        '$nome = "Ada";\n$cognome = "Moretti";\n$classe = "5A";'
      ),
    ],
    id: PAGINA,
    lesson: [
      text("PHP è un linguaggio che gira sul server. Scrive la pagina HTML."),
      text("Il codice sta tra due segni speciali."),
      code(
        "php",
        '<h1>Corsi</h1>\n<?php\n  $nome = "Ada";\n  echo "<p>Ciao " . $nome . "</p>";\n?>'
      ),
      text("echo mostra un testo. Nel testo puoi mettere dei tag HTML."),
      text(
        "Una variabile è una scatola con un nome. Comincia con il dollaro. Con = ci metti un valore."
      ),
      text("Il punto unisce due testi."),
      text("Ogni istruzione finisce con il punto e virgola."),
    ],
    needs: ["inf.html.elementi"],
    title: "PHP dentro una pagina: echo e variabili",
    unit: UNIT,
  }),

  skill({
    contains: [[PAGINA, 1]],
    example: {
      prompt: [
        text("Un libro costa 12 euro. Ne compro 3. Mostra «Totale: 36 euro»."),
      ],
      steps: [
        [
          text("Metto i numeri in due variabili, senza virgolette."),
          code("php", "<?php\n$prezzo = 12;\n$copie = 3;"),
        ],
        [
          text("Calcolo e mostro."),
          code(
            "php",
            '<?php\n$prezzo = 12;\n$copie = 3;\n$totale = $prezzo * $copie;\necho "Totale: $totale euro";'
          ),
        ],
      ],
    },
    exercises: [
      page(
        "Mostra la somma dei due numeri.",
        "echo $a + $b;",
        { shows: ["42"] },
        "$a = 15;\n$b = 27;"
      ),
      prints("$x = 10;\n$x = $x + 5;\necho $x;", "15"),
      prints("echo 17 % 5;", "2"),
      page(
        "Mostra «Area: 24». L’area è base per altezza.",
        'echo "Area: " . $base * $altezza;',
        { shows: ["Area: 24"] },
        "$base = 6;\n$altezza = 4;"
      ),
      {
        prompt: [
          code(
            "php",
            "<?php\n$nome = 'Ada';\necho \"Ciao $nome\";\necho 'Ciao $nome';"
          ),
        ],
        steps: [
          askWord(
            "Che cosa mostra la riga con le virgolette doppie?",
            "Ciao Ada"
          ),
          askWord("Che cosa mostra la riga con gli apici?", "Ciao $nome"),
        ],
      },
      page(
        "Applica lo sconto del 20% e mostra «Da pagare: 40 euro». Calcola il valore.",
        '$finale = $prezzo - $prezzo * 20 / 100;\necho "Da pagare: $finale euro";',
        { shows: ["Da pagare: 40 euro"] },
        "$prezzo = 50;"
      ),
      page(
        "Mostra la media dei tre voti, così: «Media: 7».",
        '$media = ($v1 + $v2 + $v3) / 3;\necho "Media: $media";',
        { shows: ["Media: 7"] },
        "$v1 = 6;\n$v2 = 8;\n$v3 = 7;"
      ),
    ],
    id: TIPI,
    lesson: [
      text("Un valore ha un tipo."),
      table(
        ["tipo", "esempio"],
        [
          ["stringa", '"Ada"'],
          ["intero", "12"],
          ["decimale", "9.50"],
          ["booleano", "true, false"],
        ]
      ),
      text(
        "I numeri si scrivono senza virgolette, con il punto per i decimali."
      ),
      text(
        "Le operazioni sono +, -, * e /. Il segno % dà il resto: 17 % 5 fa 2."
      ),
      text("Attenzione: il + somma numeri, il punto unisce testi."),
      text(
        "Tra virgolette doppie la variabile diventa il suo valore. Tra apici no."
      ),
      code("php", '$anni = 18;\necho "Hai $anni anni";'),
    ],
    needs: [PAGINA],
    title: "Tipi, operatori e stringhe",
    unit: UNIT,
  }),

  skill({
    contains: [[TIPI, 0.5]],
    example: {
      prompt: [
        text("Se il voto è almeno 6 mostra «Promosso», altrimenti «Bocciato»."),
        code("php", "<?php\n$voto = 5;"),
      ],
      steps: [
        [
          text("La condizione è voto maggiore o uguale a 6."),
          code("php", "if ($voto >= 6) {"),
        ],
        [
          text("Scrivo i due casi tra graffe."),
          code(
            "php",
            '<?php\n$voto = 5;\nif ($voto >= 6) {\n  echo "Promosso";\n} else {\n  echo "Bocciato";\n}'
          ),
          text("5 non è almeno 6, quindi esce Bocciato."),
        ],
      ],
    },
    exercises: [
      prints(
        '$posti = 0;\nif ($posti > 0) {\n  echo "Libero";\n} else {\n  echo "Pieno";\n}',
        "Pieno"
      ),
      page(
        "Se l’età è almeno 18 mostra «Maggiorenne», altrimenti «Minorenne».",
        'if ($eta >= 18) {\n  echo "Maggiorenne";\n} else {\n  echo "Minorenne";\n}',
        { hides: ["Maggiorenne"], shows: ["Minorenne"] },
        "$eta = 16;"
      ),
      {
        prompt: [code("php", "<?php\nif ($x = 5) {\n  echo 'cinque';\n}")],
        steps: [
          askWord("Qui = mette 5 in x. Quale operatore confronta?", "==", [
            "===",
            "due uguali",
            "doppio uguale",
            "uguale uguale",
          ]),
        ],
      },
      page(
        "Se il numero è pari mostra «Numero pari», altrimenti «Numero dispari». Usa il resto della divisione per 2.",
        'if ($n % 2 == 0) {\n  echo "Numero pari";\n} else {\n  echo "Numero dispari";\n}',
        { hides: ["Numero pari"], shows: ["Numero dispari"] },
        "$n = 7;"
      ),
      page(
        "Sotto i 10 gradi mostra «Freddo». Da 10 a 24 mostra «Mite». Da 25 in su mostra «Caldo».",
        'if ($gradi < 10) {\n  echo "Freddo";\n} elseif ($gradi < 25) {\n  echo "Mite";\n} else {\n  echo "Caldo";\n}',
        { hides: ["Freddo", "Caldo"], shows: ["Mite"] },
        "$gradi = 18;"
      ),
      page(
        "La spedizione costa 5 euro, ma è gratis da 50 euro di spesa in su. Mostra «Totale: » e il totale con la spedizione.",
        '$totale = $spesa;\nif ($spesa < 50) {\n  $totale = $totale + 5;\n}\necho "Totale: $totale";',
        { shows: ["Totale: 47"] },
        "$spesa = 42;"
      ),
    ],
    id: IF,
    lesson: [
      text("if esegue un blocco solo se la condizione è vera."),
      code(
        "php",
        'if ($voto >= 6) {\n  echo "Promosso";\n} else {\n  echo "Bocciato";\n}'
      ),
      table(
        ["operatore", "significato"],
        [
          ["==", "uguale"],
          ["!=", "diverso"],
          ["< e >", "minore e maggiore"],
          ["<= e >=", "minore o uguale, maggiore o uguale"],
        ]
      ),
      text("Un solo = non confronta. Mette un valore nella variabile."),
      text("Per più casi aggiungi elseif. PHP si ferma al primo vero."),
    ],
    needs: [TIPI],
    title: "Le condizioni: if, else, elseif",
    unit: UNIT,
  }),

  skill({
    contains: [[IF, 1]],
    example: {
      prompt: [
        text("L’ingresso è gratis per chi ha meno di 6 anni o almeno 65."),
        code("php", "<?php\n$eta = 70;"),
      ],
      steps: [
        [
          text("Basta una delle due condizioni. Uso «oppure»: ||."),
          code("php", "if ($eta < 6 || $eta >= 65) {"),
        ],
        [
          code(
            "php",
            '<?php\n$eta = 70;\nif ($eta < 6 || $eta >= 65) {\n  echo "Gratis";\n} else {\n  echo "10 euro";\n}'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [code("php", "<?php\n$a = 5;\n$b = 20;")],
        steps: [
          askWord("$a > 3 && $b > 30 è vero? Scrivi sì o no.", "no"),
          askWord("$a > 3 || $b > 30 è vero? Scrivi sì o no.", "sì"),
          askWord("!($a > 3) è vero? Scrivi sì o no.", "no"),
        ],
      },
      page(
        "Se il voto è tra 1 e 10 mostra «Valido», altrimenti «Non valido».",
        'if ($voto >= 1 && $voto <= 10) {\n  echo "Valido";\n} else {\n  echo "Non valido";\n}',
        { shows: ["Non valido"] },
        "$voto = 12;"
      ),
      page(
        "Sabato e domenica mostra «Chiuso», gli altri giorni «Aperto».",
        'if ($giorno == "sabato" || $giorno == "domenica") {\n  echo "Chiuso";\n} else {\n  echo "Aperto";\n}',
        { hides: ["Aperto"], shows: ["Chiuso"] },
        '$giorno = "domenica";'
      ),
      page(
        "Usa switch. Il ruolo admin mostra «Pannello», il ruolo socio mostra «Corsi», ogni altro ruolo mostra «Accesso negato».",
        'switch ($ruolo) {\n  case "admin":\n    echo "Pannello";\n    break;\n  case "socio":\n    echo "Corsi";\n    break;\n  default:\n    echo "Accesso negato";\n}',
        { hides: ["Pannello", "Accesso"], shows: ["Corsi"] },
        '$ruolo = "socio";'
      ),
      prints(
        'switch (1) {\n  case 1:\n    echo "A";\n  case 2:\n    echo "B";\n    break;\n  default:\n    echo "C";\n}',
        "AB",
        ["A B"]
      ),
      page(
        "Uno studente è ammesso se la media è almeno 6 e le assenze sono al massimo 50, oppure se ha una deroga. Mostra «Ammesso» o «Non ammesso».",
        'if (($media >= 6 && $assenze <= 50) || $deroga) {\n  echo "Ammesso";\n} else {\n  echo "Non ammesso";\n}',
        { hides: ["Non"], shows: ["Ammesso"] },
        "$media = 7;\n$assenze = 60;\n$deroga = true;"
      ),
    ],
    id: SWITCH,
    lesson: [
      text("Puoi unire più condizioni."),
      table(
        ["operatore", "significato"],
        [
          ["&&", "e: tutte e due vere"],
          ["||", "oppure: almeno una vera"],
          ["!", "non: il contrario"],
        ]
      ),
      text("switch confronta una variabile con tanti valori."),
      code(
        "php",
        'switch ($ruolo) {\n  case "admin":\n    echo "Pannello";\n    break;\n  default:\n    echo "Home";\n}'
      ),
      text(
        "Dopo ogni caso scrivi break. Senza break PHP continua con il caso dopo."
      ),
      text("default vale quando nessun caso va bene."),
    ],
    needs: [IF],
    title: "Condizioni composte e switch",
    unit: UNIT,
  }),

  skill({
    contains: [[TIPI, 0.5]],
    example: {
      prompt: [text("Mostra un elenco HTML con i numeri da 1 a 4.")],
      steps: [
        [
          text(
            "Il ciclo parte da 1, continua finché $i è al massimo 4, e aumenta di 1."
          ),
          code("php", "for ($i = 1; $i <= 4; $i++) {"),
        ],
        [
          text(
            "Dentro scrivo una voce. I tag ul stanno fuori: servono una volta."
          ),
          code(
            "php",
            '<?php\necho "<ul>";\nfor ($i = 1; $i <= 4; $i++) {\n  echo "<li>$i</li>";\n}\necho "</ul>";'
          ),
        ],
      ],
    },
    exercises: [
      prints('for ($i = 1; $i <= 3; $i++) {\n  echo $i . " ";\n}', "1 2 3", [
        "123",
      ]),
      page(
        "Mostra i numeri da 1 a 5, separati da uno spazio.",
        'for ($i = 1; $i <= 5; $i++) {\n  echo $i . " ";\n}',
        { hides: ["0", "6"], shows: ["1 2 3 4 5"] }
      ),
      {
        prompt: [
          code("php", "<?php\nfor ($i = 0; $i < 10; $i++) {\n  echo 'x';\n}"),
        ],
        steps: [
          askNumber("Quante x mostra?", 10),
          askNumber("Quale valore ha $i nell’ultimo giro?", 9),
        ],
      },
      page(
        "Mostra la tabellina del 7, una riga per volta. La prima riga è «7 x 1 = 7», l’ultima «7 x 10 = 70».",
        'for ($i = 1; $i <= 10; $i++) {\n  echo "7 x $i = " . 7 * $i . "<br>";\n}',
        { shows: ["7 x 1 = 7", "7 x 6 = 42", "7 x 10 = 70"] }
      ),
      page(
        "Calcola la somma dei numeri da 1 a 100. Mostra «Somma: 5050». Usa un ciclo.",
        '$somma = 0;\nfor ($i = 1; $i <= 100; $i++) {\n  $somma = $somma + $i;\n}\necho "Somma: $somma";',
        { shows: ["Somma: 5050"] }
      ),
      page(
        "Mostra il conto alla rovescia da 5 a 1, poi «Via!».",
        'for ($i = 5; $i >= 1; $i--) {\n  echo $i . " ";\n}\necho "Via!";',
        { hides: ["0"], shows: ["5 4 3 2 1 Via!"] }
      ),
      page(
        "Mostra un menu a discesa con name anno e gli anni dal 2020 al 2027.",
        'echo "<select name=\'anno\'>";\nfor ($a = 2020; $a <= 2027; $a++) {\n  echo "<option value=\'$a\'>$a</option>";\n}\necho "</select>";',
        { hides: ["2028"], shows: ["2020 2021 2022", "2026 2027"] }
      ),
    ],
    id: FOR,
    lesson: [
      text("for ripete un blocco un numero di volte che conosci."),
      code("php", 'for ($i = 1; $i <= 5; $i++) {\n  echo $i . " ";\n}'),
      text("Tra le parentesi ci sono tre parti, divise dal punto e virgola."),
      table(
        ["parte", "che cosa dice"],
        [
          ["$i = 1", "da dove parte"],
          ["$i <= 5", "finché è vera, continua"],
          ["$i++", "che cosa fa dopo ogni giro: aggiunge 1"],
        ]
      ),
      text("Con $i-- scendi di 1."),
      text(
        "Per fare una somma, prima del ciclo metti la variabile a 0. Dentro aggiungi ogni volta."
      ),
    ],
    needs: [IF],
    title: "Il ciclo for",
    unit: UNIT,
  }),

  skill({
    contains: [[FOR, 0.5]],
    example: {
      prompt: [
        text(
          "Ho 100 euro e ogni anno raddoppiano. Dopo quanti anni supero 1000?"
        ),
      ],
      steps: [
        [
          text(
            "Non so quanti giri servono. Uso while: finché sono al massimo 1000."
          ),
          code("php", "while ($euro <= 1000) {"),
        ],
        [
          text("A ogni giro raddoppio e conto un anno."),
          code(
            "php",
            '<?php\n$euro = 100;\n$anni = 0;\nwhile ($euro <= 1000) {\n  $euro = $euro * 2;\n  $anni++;\n}\necho "Anni: $anni";'
          ),
          text("I valori sono 200, 400, 800, 1600. Gli anni sono 4."),
        ],
      ],
    },
    exercises: [
      prints(
        '$n = 3;\nwhile ($n > 0) {\n  echo $n . " ";\n  $n--;\n}',
        "3 2 1",
        ["321"]
      ),
      page(
        "Con while mostra i numeri pari da 2 a 10, separati da uno spazio.",
        '$n = 2;\nwhile ($n <= 10) {\n  echo $n . " ";\n  $n = $n + 2;\n}',
        { hides: ["12", "3"], shows: ["2 4 6 8 10"] }
      ),
      {
        prompt: [
          code("php", "<?php\n$n = 1;\nwhile ($n < 5) {\n  echo $n;\n}"),
        ],
        steps: [
          askWord("Il ciclo finisce? Scrivi sì o no.", "no"),
          askWord("Quale istruzione manca dentro il ciclo?", "$n++", [
            "$n++;",
            "$n = $n + 1",
            "$n = $n + 1;",
            "$n += 1",
            "++$n",
          ]),
        ],
      },
      page(
        "Un serbatoio ha 50 litri e ne perde 8 al giorno. Dopo quanti giorni ha meno di 10 litri? Mostra «Giorni: » e il numero.",
        '$litri = 50;\n$giorni = 0;\nwhile ($litri >= 10) {\n  $litri = $litri - 8;\n  $giorni++;\n}\necho "Giorni: $giorni";',
        { shows: ["Giorni: 6"] }
      ),
      page(
        "Dividi il numero per 2 finché diventa dispari. Mostra «Risultato: » e il numero finale.",
        'while ($n % 2 == 0) {\n  $n = $n / 2;\n}\necho "Risultato: $n";',
        { shows: ["Risultato: 5"] },
        "$n = 80;"
      ),
      {
        prompt: [text("Scegli il ciclo: while oppure do while.")],
        steps: [
          askWord("Controlla la condizione prima del primo giro.", "while"),
          askWord("Fa sempre almeno un giro.", "do while", ["do", "do-while"]),
        ],
      },
    ],
    id: WHILE,
    lesson: [
      text("while ripete un blocco finché la condizione è vera."),
      code("php", "$n = 1;\nwhile ($n <= 5) {\n  echo $n;\n  $n++;\n}"),
      text("Usalo quando non sai quanti giri servono."),
      text(
        "Dentro deve cambiare qualcosa. Se la condizione resta vera, il ciclo non finisce mai."
      ),
      text("do while controlla alla fine. Quindi fa almeno un giro."),
      code("php", "do {\n  $n++;\n} while ($n < 10);"),
    ],
    needs: [FOR],
    title: "Il ciclo while",
    unit: UNIT,
  }),

  skill({
    contains: [[FOR, 1]],
    example: {
      prompt: [
        text("Mostra tutti i corsi dell’array, uno per riga."),
        code("php", '<?php\n$corsi = ["Yoga", "Nuoto", "Boxe"];'),
      ],
      steps: [
        [
          text(
            "Le posizioni sono 0, 1 e 2. count dà il numero di elementi: 3."
          ),
          code("php", "for ($i = 0; $i < count($corsi); $i++) {"),
        ],
        [
          text("Prendo l’elemento con le quadre."),
          code(
            "php",
            '<?php\n$corsi = ["Yoga", "Nuoto", "Boxe"];\nfor ($i = 0; $i < count($corsi); $i++) {\n  echo $corsi[$i] . "<br>";\n}'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          code("php", '<?php\n$frutta = ["mela", "pera", "uva", "kiwi"];'),
        ],
        steps: [
          askWord("Che cosa contiene $frutta[1]?", "pera"),
          askNumber("Quanto vale count($frutta)?", 4),
          askNumber("Qual è la posizione di kiwi?", 3),
        ],
      },
      page(
        "Mostra il primo e l’ultimo elemento, separati da uno spazio.",
        'echo $giorni[0] . " " . $giorni[2];',
        { hides: ["martedì"], shows: ["lunedì mercoledì"] },
        '$giorni = ["lunedì", "martedì", "mercoledì"];'
      ),
      page(
        "Aggiungi «Danza» in fondo all’array. Poi mostra quanti corsi ci sono.",
        '$corsi[] = "Danza";\necho count($corsi);',
        { shows: ["3"] },
        '$corsi = ["Yoga", "Nuoto"];'
      ),
      page(
        "Mostra tutti i nomi in un elenco ul, uno per li. Usa un ciclo for.",
        'echo "<ul>";\nfor ($i = 0; $i < count($nomi); $i++) {\n  echo "<li>" . $nomi[$i] . "</li>";\n}\necho "</ul>";',
        { shows: ["Ada", "Leo", "Nina", "Ivan"] },
        '$nomi = ["Ada", "Leo", "Nina", "Ivan"];'
      ),
      page(
        "Calcola la media dei voti e mostra «Media: » e il valore.",
        '$somma = 0;\nfor ($i = 0; $i < count($voti); $i++) {\n  $somma = $somma + $voti[$i];\n}\necho "Media: " . $somma / count($voti);',
        { shows: ["Media: 7"] },
        "$voti = [8, 5, 9, 6];"
      ),
      page(
        "Trova il numero più grande con un ciclo. Mostra «Massimo: » e il numero.",
        '$massimo = $numeri[0];\nfor ($i = 1; $i < count($numeri); $i++) {\n  if ($numeri[$i] > $massimo) {\n    $massimo = $numeri[$i];\n  }\n}\necho "Massimo: $massimo";',
        { shows: ["Massimo: 31"] },
        "$numeri = [12, 7, 31, 25, 9];"
      ),
    ],
    id: ARRAY,
    lesson: [
      text("Un array contiene più valori in una variabile sola."),
      code("php", '$corsi = ["Yoga", "Nuoto", "Boxe"];'),
      text("Ogni valore ha una posizione. Si comincia da 0."),
      table(
        ["scrittura", "che cosa dà"],
        [
          ["$corsi[0]", "Yoga"],
          ["$corsi[2]", "Boxe"],
          ["count($corsi)", "3"],
        ]
      ),
      text("Per aggiungere in fondo scrivi le quadre vuote."),
      code("php", '$corsi[] = "Danza";'),
      text(
        "Con un for vai da 0 a count meno 1. Per questo si scrive < e non <=."
      ),
    ],
    needs: [FOR],
    title: "Gli array",
    unit: UNIT,
  }),

  skill({
    contains: [[ARRAY, 1]],
    example: {
      prompt: [
        text("Mostra ogni prodotto con il suo prezzo."),
        code("php", '<?php\n$prezzi = ["pane" => 3, "latte" => 2];'),
      ],
      steps: [
        [
          text("Ogni valore ha una chiave: pane ha 3. Prendo chiave e valore."),
          code("php", "foreach ($prezzi as $nome => $prezzo) {"),
        ],
        [
          code(
            "php",
            '<?php\n$prezzi = ["pane" => 3, "latte" => 2];\nforeach ($prezzi as $nome => $prezzo) {\n  echo "<p>$nome: $prezzo euro</p>";\n}'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          code(
            "php",
            '<?php\n$libro = ["titolo" => "La gita", "anno" => 1998];'
          ),
        ],
        steps: [
          askWord('Che cosa contiene $libro["anno"]?', "1998"),
          askWord("Quale chiave dà La gita?", "titolo"),
        ],
      },
      page(
        "Mostra «Ada abita a Siena». Usa l’array.",
        'echo $socio["nome"] . " abita a " . $socio["citta"];',
        { shows: ["Ada abita a Siena"] },
        '$socio = ["nome" => "Ada", "citta" => "Siena"];'
      ),
      page(
        "Con foreach mostra ogni sport in un paragrafo.",
        'foreach ($sport as $s) {\n  echo "<p>$s</p>";\n}',
        { shows: ["nuoto", "boxe", "danza"] },
        '$sport = ["nuoto", "boxe", "danza"];'
      ),
      page(
        "Mostra ogni materia con il voto, così: «Storia: 8».",
        'foreach ($voti as $materia => $voto) {\n  echo "<p>$materia: $voto</p>";\n}',
        { shows: ["Storia: 8", "Inglese: 6", "Reti: 9"] },
        '$voti = ["Storia" => 8, "Inglese" => 6, "Reti" => 9];'
      ),
      page(
        "Mostra solo i prodotti che costano meno di 5 euro. Servono i nomi.",
        'foreach ($prezzi as $nome => $prezzo) {\n  if ($prezzo < 5) {\n    echo "<p>$nome</p>";\n  }\n}',
        { hides: ["olio", "vino"], shows: ["pane", "latte"] },
        '$prezzi = ["pane" => 3, "olio" => 9, "latte" => 2, "vino" => 7];'
      ),
      page(
        "Ogni elemento è un libro. Mostra una tabella HTML con titolo e anno, una riga per libro.",
        'echo "<table>";\necho "<tr><th>Titolo</th><th>Anno</th></tr>";\nforeach ($libri as $libro) {\n  echo "<tr>";\n  echo "<td>" . $libro["titolo"] . "</td>";\n  echo "<td>" . $libro["anno"] . "</td>";\n  echo "</tr>";\n}\necho "</table>";',
        { shows: ["La gita 1998", "Il faro 2011"] },
        '$libri = [\n  ["titolo" => "La gita", "anno" => 1998],\n  ["titolo" => "Il faro", "anno" => 2011],\n];'
      ),
    ],
    id: FOREACH,
    lesson: [
      text("In un array associativo ogni valore ha un nome, la chiave."),
      code(
        "php",
        '$socio = ["nome" => "Ada", "citta" => "Siena"];\necho $socio["citta"];'
      ),
      text("foreach passa da tutti gli elementi, uno per giro."),
      code("php", 'foreach ($corsi as $corso) {\n  echo "<li>$corso</li>";\n}'),
      text("Se ti serve anche la chiave, scrivi così."),
      code("php", "foreach ($prezzi as $nome => $prezzo) {"),
      text(
        "È il ciclo più importante per te. Una riga di un database arriva in PHP come array associativo."
      ),
    ],
    needs: [ARRAY],
    title: "Gli array associativi e foreach",
    unit: UNIT,
  }),

  skill({
    contains: [[IF, 0.5]],
    example: {
      prompt: [
        text(
          "Scrivi la funzione sconto, che toglie il 10% a un prezzo. Provala con 50."
        ),
      ],
      steps: [
        [
          text(
            "La funzione riceve il prezzo. return dà indietro il risultato."
          ),
          code("php", "function sconto($prezzo) {\n  return $prezzo * 0.9;\n}"),
        ],
        [
          text("La chiamo con un valore e mostro quello che dà."),
          code(
            "php",
            "<?php\nfunction sconto($prezzo) {\n  return $prezzo * 0.9;\n}\n\necho sconto(50);"
          ),
          text("La pagina mostra 45."),
        ],
      ],
    },
    exercises: [
      prints(
        "function doppio($n) {\n  return $n * 2;\n}\n\necho doppio(4) + 1;",
        "9"
      ),
      page(
        "Scrivi la funzione quadrato, che riceve un numero e dà il suo quadrato. Mostra quadrato(9).",
        "function quadrato($n) {\n  return $n * $n;\n}\n\necho quadrato(9);",
        { shows: ["81"] }
      ),
      page(
        "Scrivi la funzione saluta, che riceve un nome e dà «Ciao» e il nome. Mostra il saluto per Ada e quello per Leo.",
        'function saluta($nome) {\n  return "Ciao $nome";\n}\n\necho saluta("Ada") . "<br>" . saluta("Leo");',
        { shows: ["Ciao Ada", "Ciao Leo"] }
      ),
      {
        prompt: [
          code(
            "php",
            "<?php\nfunction somma($a, $b) {\n  $totale = $a + $b;\n}\n\necho somma(2, 3);"
          ),
        ],
        steps: [
          askWord("La pagina non mostra niente. Quale parola manca?", "return"),
          askNumber("Quanti parametri ha la funzione?", 2),
        ],
      },
      page(
        "Scrivi la funzione esito, che riceve un voto. Da 6 in su dà «sufficiente», altrimenti «insufficiente». Mostra esito(4) e poi esito(8).",
        'function esito($voto) {\n  if ($voto >= 6) {\n    return "sufficiente";\n  }\n  return "insufficiente";\n}\n\necho esito(4) . " " . esito(8);',
        { shows: ["insufficiente sufficiente"] }
      ),
      page(
        "Scrivi la funzione media, che riceve un array di numeri e dà la media. Mostra la media dell’array.",
        "function media($numeri) {\n  $somma = 0;\n  foreach ($numeri as $n) {\n    $somma = $somma + $n;\n  }\n  return $somma / count($numeri);\n}\n\necho media($voti);",
        { shows: ["6.5"] },
        "$voti = [5, 8, 6, 7];"
      ),
    ],
    id: FUNZIONI,
    lesson: [
      text(
        "Una funzione è un pezzo di codice con un nome. Lo scrivi una volta e lo usi quando vuoi."
      ),
      code(
        "php",
        "function area($base, $altezza) {\n  return $base * $altezza;\n}\n\necho area(5, 3);"
      ),
      text("$base e $altezza sono i parametri. Ricevono i valori 5 e 3."),
      text("return dà indietro il risultato e chiude la funzione."),
      text(
        "Le variabili di una funzione vivono solo lì dentro. Fuori non esistono, e quelle di fuori non si vedono dentro."
      ),
      text("Se ti serve un valore di fuori, passalo come parametro."),
    ],
    needs: [FOREACH],
    title: "Le funzioni",
    unit: UNIT,
  }),

  skill({
    contains: [[FUNZIONI, 0.5]],
    example: {
      prompt: [
        text("Simula il lancio di un dado. Mostra «Hai vinto» se esce 6."),
      ],
      steps: [
        [
          text("rand dà un numero intero tra due valori, compresi."),
          code("php", "$dado = rand(1, 6);"),
        ],
        [
          code(
            "php",
            '<?php\n$dado = rand(1, 6);\necho "È uscito $dado. ";\nif ($dado == 6) {\n  echo "Hai vinto";\n} else {\n  echo "Riprova";\n}'
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [code("php", "<?php\n$n = rand(10, 20);")],
        steps: [
          askNumber("Qual è il valore più piccolo?", 10),
          askNumber("Qual è il valore più grande?", 20),
          askNumber("Quanti valori diversi possono uscire?", 11),
        ],
      },
      page(
        "Mostra il nome tutto in maiuscolo. Usa strtoupper.",
        "echo strtoupper($nome);",
        { shows: ["ADA"] },
        '$nome = "Ada";'
      ),
      page(
        "Mostra quante lettere ha la parola, così: «Lettere: 8». Usa strlen.",
        'echo "Lettere: " . strlen($parola);',
        { shows: ["Lettere: 8"] },
        '$parola = "database";'
      ),
      page(
        "Arrotonda il prezzo a due decimali con round e mostralo.",
        "echo round($prezzo, 2);",
        { hides: ["12.456"], shows: ["12.46"] },
        "$prezzo = 12.4567;"
      ),
      page(
        "Estrai un numero da 1 a 3. Mostra «Numero valido» se sta davvero tra 1 e 3.",
        '$n = rand(1, 3);\nif ($n >= 1 && $n <= 3) {\n  echo "Numero valido";\n}',
        { shows: ["Numero valido"] }
      ),
      page(
        "Scrivi la funzione codice, che dà una stringa di 6 cifre casuali. Mostra «Lunghezza: » e la lunghezza del codice.",
        'function codice() {\n  $testo = "";\n  for ($i = 0; $i < 6; $i++) {\n    $testo = $testo . rand(0, 9);\n  }\n  return $testo;\n}\n\necho "Lunghezza: " . strlen(codice());',
        { shows: ["Lunghezza: 6"] }
      ),
    ],
    id: CASUALI,
    lesson: [
      text("PHP ha molte funzioni pronte. Queste servono spesso."),
      table(
        ["funzione", "che cosa dà"],
        [
          ["rand(1, 6)", "un intero casuale da 1 a 6"],
          ["strlen($t)", "la lunghezza di un testo"],
          ["strtoupper($t)", "il testo in maiuscolo"],
          ["trim($t)", "il testo senza spazi ai lati"],
          ["round($n, 2)", "il numero con due decimali"],
          ["count($a)", "quanti elementi ha un array"],
          ['date("Y-m-d")', "la data di oggi"],
        ]
      ),
      text("Con rand i due estremi sono compresi."),
      text(
        "Per password e codici di sicurezza usa random_int. Funziona allo stesso modo, ma non si può prevedere."
      ),
    ],
    needs: [FUNZIONI],
    title: "Numeri casuali e funzioni utili",
    unit: UNIT,
  }),
];
