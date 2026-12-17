import {
  askNumber,
  askRelation,
  askWord,
  code,
  explain,
  recall,
  skill,
  table,
  text,
  theory,
} from "./build.ts";

/**
 * Unit 10: normal forms. Each form is one question to ask of a table, and a
 * split that answers it. A dependency is written "A determina B", in words.
 */

const UNIT = "La normalizzazione";

const ANOMALIE = "inf.nor.anomalie";
const DIPENDENZA = "inf.nor.dipendenza";
const UNO = "inf.nor.uno";
const DUE = "inf.nor.due";
const TRE = "inf.nor.tre";
const CASO = "inf.nor.caso";
const BCNF = "inf.nor.bcnf";
const TEORIA = "inf.nor.teoria";

const yesNo = (question: string, answer: "no" | "sì") =>
  askWord(`${question} Scrivi sì o no.`, answer);

const form = (question: string, answer: "1" | "2" | "3" | "0") =>
  askWord(`${question} Scrivi 0, 1, 2 o 3.`, answer, [
    `${answer}FN`,
    `${answer}NF`,
  ]);

const ordini = table(
  ["ordine", "cliente", "citta", "prodotto"],
  [
    [1, "Ada", "Siena", "Mouse"],
    [2, "Leo", "Pisa", "Cuffie"],
    [3, "Ada", "Siena", "Cassa"],
    [4, "Nina", "Lucca", "Mouse"],
  ],
  "Ordine"
);

const visite = table(
  ["id", "data", "medico", "stanza_medico"],
  [
    [1, "2027-03-01", "Riva", 12],
    [2, "2027-03-01", "Sala", 7],
    [3, "2027-03-02", "Riva", 12],
    [4, "2027-03-03", "Riva", 12],
  ],
  "Visita"
);

const studenti = table(
  ["matricola", "nome", "corso", "aula"],
  [
    [1, "Ada", "Rete", 5],
    [2, "Leo", "Web", 8],
    [3, "Nina", "Rete", 5],
    [4, "Ada", "Web", 8],
  ],
  "Studente"
);

export const normalizzazione = [
  skill({
    after: ["inf.sub.teoria"],
    example: {
      prompt: [
        ordini,
        text("Ada si trasferisce a Pisa. Che cosa può andare storto?"),
      ],
      steps: [
        [
          text(
            "La città di Ada è scritta due volte, nelle righe 1 e 3. È una ridondanza."
          ),
        ],
        [
          text(
            "Se cambio solo la riga 1, Ada risulta a Pisa e a Siena. È un’anomalia di modifica."
          ),
        ],
        [
          text(
            "La cura: una tabella Cliente con la città, scritta una volta sola."
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [visite],
        steps: [
          askNumber("Quante volte è scritta la stanza di Riva?", 3),
          askNumber("Riva cambia stanza. Quante righe devo modificare?", 3),
        ],
      },
      {
        prompt: [
          visite,
          text(
            "Quale anomalia è? Scrivi inserimento, modifica o cancellazione."
          ),
        ],
        steps: [
          askWord(
            "Cancello la visita 2. Non so più in quale stanza sta Sala.",
            "cancellazione",
            ["di cancellazione", "anomalia di cancellazione"]
          ),
          askWord(
            "Arriva il medico Neri, stanza 3. Non ha visite, quindi non posso scriverlo.",
            "inserimento",
            ["di inserimento", "anomalia di inserimento"]
          ),
        ],
      },
      {
        prompt: [
          ordini,
          text(
            "Quale anomalia è? Scrivi inserimento, modifica o cancellazione."
          ),
        ],
        steps: [
          askWord("Ivan si registra, ma non ha ancora ordini.", "inserimento", [
            "di inserimento",
            "anomalia di inserimento",
          ]),
          askWord(
            "Annullo l’ordine 2 e perdo la città di Leo.",
            "cancellazione",
            ["di cancellazione", "anomalia di cancellazione"]
          ),
          askWord("Aggiorno la città di Ada in una riga sola.", "modifica", [
            "di modifica",
            "anomalia di modifica",
            "aggiornamento",
            "di aggiornamento",
          ]),
        ],
      },
      {
        prompt: [studenti],
        steps: [
          askWord("Quale colonna si ripete perché dipende dal corso?", "aula"),
          yesNo("Le due righe con nome Ada sono una ridondanza?", "no"),
        ],
      },
      {
        prompt: [ordini, text("Divido la tabella in due: Cliente e Ordine.")],
        steps: [
          askWord("In quale tabella va la città?", "Cliente"),
          askNumber("Quante righe ha la tabella Cliente?", 3),
          yesNo("Ora posso registrare un cliente senza ordini?", "sì"),
        ],
      },
      {
        prompt: [
          table(
            ["matricola", "data_nascita", "eta"],
            [
              [1, "2008-05-02", 19],
              [2, "2009-01-20", 18],
            ],
            "Studente"
          ),
        ],
        steps: [
          askWord("Quale colonna si può calcolare da un’altra?", "eta", [
            "età",
            "l’età",
          ]),
          yesNo("Conviene tenerla nella tabella?", "no"),
        ],
      },
    ],
    id: ANOMALIE,
    lesson: [
      visite,
      text(
        "La stanza di Riva è scritta tre volte. È una ridondanza, e porta tre problemi. Si chiamano anomalie."
      ),
      table(
        ["anomalia", "esempio"],
        [
          ["di modifica", "Riva cambia stanza: devo correggere tre righe"],
          ["di inserimento", "un medico senza visite non si può scrivere"],
          ["di cancellazione", "se tolgo la visita 2, perdo la stanza di Sala"],
        ]
      ),
      text(
        "La causa è una sola: la tabella parla di due cose, le visite e i medici."
      ),
      text(
        "Normalizzare vuol dire dividerla, finché ogni tabella parla di una cosa."
      ),
    ],
    needs: ["inf.rel.esterna"],
    title: "Ridondanza e anomalie",
    unit: UNIT,
  }),

  skill({
    example: {
      prompt: [studenti, text("Il corso determina l’aula?")],
      steps: [
        [
          text(
            "Guardo le righe con lo stesso corso. Rete ha sempre 5. Web ha sempre 8."
          ),
        ],
        [
          text(
            "A ogni corso corrisponde una sola aula. Quindi sì: il corso determina l’aula."
          ),
        ],
        [
          text(
            "Il nome invece non determina il corso: Ada compare con Rete e con Web."
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [visite],
        steps: [
          yesNo("Il medico determina la stanza?", "sì"),
          yesNo("La data determina il medico?", "no"),
        ],
      },
      {
        prompt: [text("Pensa alla realtà, non a una tabella particolare.")],
        steps: [
          yesNo("Il codice fiscale determina il cognome?", "sì"),
          yesNo("Il cognome determina il codice fiscale?", "no"),
          yesNo("La targa determina il modello dell’auto?", "sì"),
        ],
      },
      {
        prompt: [
          table(
            ["cap", "citta", "via"],
            [
              ["53100", "Siena", "Roma"],
              ["52100", "Arezzo", "Roma"],
              ["53100", "Siena", "Verdi"],
            ],
            "Indirizzo"
          ),
        ],
        steps: [
          askWord("Quale colonna determina citta?", "cap"),
          yesNo("La via determina la città?", "no"),
        ],
      },
      {
        prompt: [
          code("sql", "Prestito(id, data, isbn, titolo, tessera)"),
          text(
            "Ogni prestito riguarda un libro e un lettore. L’isbn identifica il libro."
          ),
        ],
        steps: [
          askWord("Quale colonna determina tutte le altre?", "id"),
          askWord("Quale altra colonna determina il titolo?", "isbn"),
        ],
      },
      {
        prompt: [
          code("sql", "Esame(matricola, id_materia, voto, nome_materia)"),
          text("La chiave è la coppia matricola e id_materia."),
        ],
        steps: [
          yesNo("id_materia da sola determina nome_materia?", "sì"),
          yesNo("id_materia da sola determina il voto?", "no"),
          yesNo("La coppia matricola e id_materia determina il voto?", "sì"),
        ],
      },
      {
        prompt: [
          table(
            ["a", "b", "c"],
            [
              [1, "x", 10],
              [2, "x", 10],
              [3, "y", 10],
              [4, "x", 20],
            ]
          ),
        ],
        steps: [
          yesNo("a determina b?", "sì"),
          yesNo("b determina c?", "no"),
          yesNo("La coppia b e c determina a?", "no"),
        ],
      },
    ],
    id: DIPENDENZA,
    lesson: [
      text(
        "A determina B se, conoscendo A, il valore di B è uno solo. È una dipendenza funzionale."
      ),
      text(
        "Esempio: la targa determina il modello. Se so la targa, il modello è quello."
      ),
      text("Al contrario non vale. Tante auto hanno lo stesso modello."),
      text(
        "Sui libri si scrive con una freccia da A verso B. Qui scriviamo «determina»."
      ),
      text("La chiave primaria determina tutte le altre colonne."),
      text(
        "Il problema nasce quando una colonna è determinata da qualcosa che non è la chiave. Lì ci sono le ridondanze."
      ),
      text(
        "Una dipendenza è una regola della realtà. I dati di una tabella la possono smentire, ma non provare."
      ),
    ],
    needs: [ANOMALIE],
    title: "La dipendenza funzionale",
    unit: UNIT,
  }),

  skill({
    example: {
      prompt: [
        table(
          ["id", "nome", "telefoni"],
          [
            [1, "Ada", "055 111, 333 222"],
            [2, "Leo", "055 444"],
          ],
          "Cliente"
        ),
        text("Porta la tabella in prima forma normale."),
      ],
      steps: [
        [
          text(
            "La cella dei telefoni di Ada ha due valori. La tabella non è in 1FN."
          ),
        ],
        [
          text(
            "I telefoni di un cliente sono molti. Faccio una tabella a parte, con una riga per telefono."
          ),
          code("sql", "Cliente(id, nome)\nTelefono(numero, id_cliente)"),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          table(
            ["isbn", "titolo", "autori"],
            [
              ["A1", "Reti", "Riva, Sala"],
              ["A2", "Web", "Neri"],
            ],
            "Libro"
          ),
        ],
        steps: [
          yesNo("La tabella è in 1FN?", "no"),
          askWord("Quale colonna dà il problema?", "autori"),
        ],
      },
      {
        prompt: [
          table(
            ["id", "nome", "tel1", "tel2", "tel3"],
            [
              [1, "Ada", "055 111", "333 222", null],
              [2, "Leo", "055 444", null, null],
            ],
            "Cliente"
          ),
        ],
        steps: [
          yesNo("È una buona soluzione per i telefoni?", "no"),
          askNumber("Con la tabella Telefono, quante righe ci sarebbero?", 3),
        ],
      },
      {
        prompt: [
          code("sql", "Persona(id, nome, indirizzo)"),
          text("L’indirizzo è scritto così: «via Roma 5, 53100 Siena»."),
        ],
        steps: [
          yesNo("L’indirizzo è un valore semplice, non divisibile?", "no"),
          askWord(
            "Dividi l’indirizzo in quattro colonne: via, civico, cap e…",
            "citta",
            ["città", "la città"]
          ),
        ],
      },
      {
        prompt: [
          table(
            ["id", "nome", "sport"],
            [
              [1, "Ada", "nuoto, boxe"],
              [2, "Leo", "nuoto"],
              [3, "Nina", "danza, boxe, yoga"],
            ],
            "Socio"
          ),
          text(
            "Porta in 1FN. Chiama la seconda tabella Pratica, con id_socio e sport. La chiave è la coppia."
          ),
        ],
        steps: [
          askRelation("Socio", ["id"], ["nome"]),
          askRelation("Pratica", ["id_socio", "sport"]),
          askNumber("Quante righe ha Pratica?", 6),
        ],
      },
      {
        prompt: [
          table(
            ["nome", "citta"],
            [
              ["Ada", "Siena"],
              ["Ada", "Siena"],
              ["Leo", "Pisa"],
            ],
            "Cliente"
          ),
        ],
        steps: [
          yesNo("C’è una chiave primaria possibile?", "no"),
          yesNo("La tabella è in 1FN?", "no"),
        ],
      },
      {
        prompt: [
          code("sql", "Film(id, titolo, attori)"),
          text(
            "La colonna attori contiene più nomi. Un attore recita in molti film. Fai tre tabelle: Film, Attore con id e nome, Recita con id_film e id_attore."
          ),
        ],
        steps: [
          askRelation("Film", ["id"], ["titolo"]),
          askRelation("Attore", ["id"], ["nome"]),
          askRelation("Recita", ["id_film", "id_attore"]),
        ],
      },
    ],
    id: UNO,
    lesson: [
      text(
        "Una tabella è in prima forma normale, 1FN, se rispetta due regole."
      ),
      text("1. Ogni cella contiene un valore solo."),
      text("2. C’è una chiave primaria."),
      text("Un elenco in una cella, come «nuoto, boxe», viola la regola."),
      text(
        "Non va bene nemmeno fare sport1, sport2, sport3. Quante colonne servono? E come cerchi chi fa nuoto?"
      ),
      text(
        "La cura: una tabella nuova, con una riga per ogni valore e la chiave esterna."
      ),
    ],
    needs: [DIPENDENZA, "inf.rel.deriva-entita"],
    title: "La prima forma normale",
    unit: UNIT,
  }),

  skill({
    contains: [[DIPENDENZA, 1]],
    example: {
      prompt: [
        code("sql", "Esame(matricola, id_materia, voto, nome_materia)"),
        text(
          "La chiave è la coppia matricola e id_materia. Porta la tabella in 2FN."
        ),
      ],
      steps: [
        [
          text(
            "La chiave ha due colonne. Controllo se qualcosa dipende da una sola."
          ),
        ],
        [
          text(
            "Il voto dipende da tutta la coppia: va bene. Il nome della materia dipende solo da id_materia: non va bene."
          ),
        ],
        [
          text("Porto nome_materia in una tabella con la sua chiave."),
          code(
            "sql",
            "Materia(id_materia, nome_materia)\nEsame(matricola, id_materia, voto)"
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          code("sql", "Riga(id_ordine, codice, pezzi, nome_prodotto)"),
          text("La chiave è la coppia id_ordine e codice."),
        ],
        steps: [
          askWord(
            "Quale colonna dipende solo da una parte della chiave?",
            "nome_prodotto"
          ),
          askWord("Da quale parte della chiave dipende?", "codice"),
        ],
      },
      {
        prompt: [
          code("sql", "Libro(isbn, titolo, editore, citta_editore)"),
          text("La chiave è isbn. Ogni cella ha un valore solo."),
        ],
        steps: [
          askNumber("Quante colonne ha la chiave?", 1),
          yesNo("La tabella è in 2FN?", "sì"),
        ],
      },
      {
        prompt: [
          code("sql", "Riga(id_ordine, codice, pezzi, nome_prodotto)"),
          text(
            "La chiave è la coppia id_ordine e codice. Porta in 2FN: scrivi Prodotto e la nuova Riga."
          ),
        ],
        steps: [
          askRelation("Prodotto", ["codice"], ["nome_prodotto"]),
          askRelation("Riga", ["id_ordine", "codice"], ["pezzi"]),
        ],
      },
      {
        prompt: [
          code(
            "sql",
            "Lavora(id_impiegato, id_progetto, ore, nome_impiegato, titolo_progetto)"
          ),
          text(
            "La chiave è la coppia id_impiegato e id_progetto. Porta in 2FN."
          ),
        ],
        steps: [
          askRelation("Impiegato", ["id_impiegato"], ["nome_impiegato"]),
          askRelation("Progetto", ["id_progetto"], ["titolo_progetto"]),
          askRelation("Lavora", ["id_impiegato", "id_progetto"], ["ore"]),
        ],
      },
      {
        prompt: [
          code("sql", "Iscrizione(id_socio, id_corso, data, quota)"),
          text(
            "La chiave è la coppia. La data e la quota cambiano per ogni iscrizione."
          ),
        ],
        steps: [
          yesNo(
            "Qualche colonna dipende da una sola parte della chiave?",
            "no"
          ),
          yesNo("La tabella è in 2FN?", "sì"),
        ],
      },
      {
        prompt: [
          code("sql", "Presenza(matricola, data, entrata, cognome, classe)"),
          text(
            "La chiave è la coppia matricola e data. La matricola determina cognome e classe. Porta in 2FN: scrivi Studente e la nuova Presenza."
          ),
        ],
        steps: [
          askRelation("Studente", ["matricola"], ["cognome", "classe"]),
          askRelation("Presenza", ["matricola", "data"], ["entrata"]),
        ],
      },
    ],
    id: DUE,
    lesson: [
      text("La seconda forma normale, 2FN, riguarda le chiavi composte."),
      text(
        "La domanda è: c’è una colonna che dipende solo da una parte della chiave?"
      ),
      text("Se sì, la tabella non è in 2FN."),
      code("sql", "Riga(id_ordine, codice, pezzi, nome_prodotto)"),
      text(
        "La chiave è id_ordine e codice. Il nome del prodotto dipende solo dal codice. Si ripete a ogni ordine."
      ),
      text(
        "La cura: sposta quella colonna in una tabella nuova, con la parte di chiave da cui dipende."
      ),
      text("Se la chiave ha una colonna sola, la 1FN basta: sei già in 2FN."),
    ],
    needs: [UNO, "inf.rel.deriva-nn"],
    title: "La seconda forma normale",
    unit: UNIT,
  }),

  skill({
    contains: [[DIPENDENZA, 1]],
    example: {
      prompt: [
        code("sql", "Visita(id, data, medico, stanza_medico)"),
        text("La chiave è id. Porta la tabella in 3FN."),
      ],
      steps: [
        [
          text(
            "La chiave ha una colonna sola, quindi è già in 2FN. Cerco dipendenze tra colonne che non sono chiave."
          ),
        ],
        [
          text(
            "Il medico determina la stanza. Ma il medico non è la chiave: la tabella non è in 3FN."
          ),
        ],
        [
          text(
            "Faccio una tabella Medico. In Visita resta il medico, come chiave esterna."
          ),
          code(
            "sql",
            "Medico(medico, stanza_medico)\nVisita(id, data, medico)"
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          code("sql", "Ordine(id, data, id_cliente, nome_cliente)"),
          text("La chiave è id."),
        ],
        steps: [
          askWord(
            "Quale colonna non chiave determina nome_cliente?",
            "id_cliente"
          ),
          yesNo("La tabella è in 3FN?", "no"),
        ],
      },
      {
        prompt: [
          code("sql", "Ordine(id, data, id_cliente, nome_cliente)"),
          text("Porta in 3FN: scrivi Cliente e il nuovo Ordine."),
        ],
        steps: [
          askRelation("Cliente", ["id_cliente"], ["nome_cliente"]),
          askRelation("Ordine", ["id"], ["data", "id_cliente"]),
        ],
      },
      {
        prompt: [
          code("sql", "Prodotto(codice, nome, prezzo, peso)"),
          text("La chiave è codice."),
        ],
        steps: [
          yesNo(
            "Il nome determina sempre il prezzo? I nomi si ripetono.",
            "no"
          ),
          yesNo("La tabella è in 3FN?", "sì"),
        ],
      },
      {
        prompt: [
          code("sql", "Persona(id, nome, via, cap, citta)"),
          text(
            "La chiave è id. Qui il cap determina la città. Porta in 3FN: scrivi Comune, con cap e citta, e la nuova Persona."
          ),
        ],
        steps: [
          askRelation("Comune", ["cap"], ["citta"]),
          askRelation("Persona", ["id"], ["nome", "via", "cap"]),
        ],
      },
      {
        prompt: [
          code("sql", "Auto(targa, colore, id_modello, nome_modello, marca)"),
          text(
            "La chiave è targa. Il modello determina il suo nome e la marca. Porta in 3FN: scrivi Modello e la nuova Auto."
          ),
        ],
        steps: [
          askRelation("Modello", ["id_modello"], ["nome_modello", "marca"]),
          askRelation("Auto", ["targa"], ["colore", "id_modello"]),
        ],
      },
      {
        prompt: [
          code(
            "sql",
            "Libro(isbn, titolo, id_collana, nome_collana, id_editore, nome_editore)"
          ),
          text(
            "La chiave è isbn. La collana determina il suo nome. L’editore determina il suo nome. Un editore non dipende dalla collana."
          ),
        ],
        steps: [
          askRelation("Collana", ["id_collana"], ["nome_collana"]),
          askRelation("Editore", ["id_editore"], ["nome_editore"]),
          askRelation(
            "Libro",
            ["isbn"],
            ["titolo", "id_collana", "id_editore"]
          ),
        ],
      },
    ],
    id: TRE,
    lesson: [
      text(
        "La terza forma normale, 3FN, riguarda le colonne che non sono chiave."
      ),
      text(
        "La domanda è: c’è una colonna che dipende da un’altra colonna non chiave?"
      ),
      code("sql", "Ordine(id, data, id_cliente, nome_cliente)"),
      text(
        "L’ordine determina il cliente, e il cliente determina il nome. È una dipendenza transitiva: passa da una colonna in mezzo."
      ),
      text(
        "La cura: una tabella nuova per la colonna in mezzo e ciò che determina. Nella prima resta solo la chiave esterna."
      ),
      code(
        "sql",
        "Cliente(id_cliente, nome_cliente)\nOrdine(id, data, id_cliente)"
      ),
      text("Per essere in 3FN la tabella deve essere anche in 2FN."),
    ],
    needs: [DUE],
    title: "La terza forma normale",
    unit: UNIT,
  }),

  skill({
    contains: [
      [DUE, 1],
      [TRE, 1],
    ],
    example: {
      prompt: [
        code(
          "sql",
          "Riga(id_ordine, codice, pezzi, nome_prodotto,\n  data, id_cliente, nome_cliente)"
        ),
        text("La chiave è la coppia id_ordine e codice. Arriva fino alla 3FN."),
      ],
      steps: [
        [text("1FN: ogni cella ha un valore e c’è una chiave. Va bene.")],
        [
          text(
            "2FN: nome_prodotto dipende solo da codice. Data e cliente dipendono solo da id_ordine. Divido."
          ),
          code(
            "sql",
            "Prodotto(codice, nome_prodotto)\nOrdine(id_ordine, data, id_cliente, nome_cliente)\nRiga(id_ordine, codice, pezzi)"
          ),
        ],
        [
          text(
            "3FN: in Ordine, id_cliente determina nome_cliente. Divido ancora."
          ),
          code(
            "sql",
            "Cliente(id_cliente, nome_cliente)\nOrdine(id_ordine, data, id_cliente)"
          ),
        ],
      ],
    },
    exercises: [
      {
        prompt: [
          text("In quale forma normale più alta è la tabella?"),
          code("sql", "Voto(matricola, id_materia, voto, docente_materia)"),
          text(
            "La chiave è la coppia matricola e id_materia. Ogni materia ha un solo docente."
          ),
        ],
        steps: [
          form("Qual è la forma normale più alta?", "1"),
          askWord("Quale colonna va spostata?", "docente_materia"),
        ],
      },
      {
        prompt: [
          code("sql", "Socio(id, nome, id_piano, prezzo_piano)"),
          text("La chiave è id. Il piano determina il suo prezzo."),
        ],
        steps: [
          form("Qual è la forma normale più alta?", "2"),
          askRelation("Piano", ["id_piano"], ["prezzo_piano"]),
          askRelation("Socio", ["id"], ["nome", "id_piano"]),
        ],
      },
      {
        prompt: [
          table(
            ["id", "nome", "hobby"],
            [
              [1, "Ada", "scacchi, corsa"],
              [2, "Leo", "corsa"],
            ],
            "Utente"
          ),
        ],
        steps: [
          form("Qual è la forma normale più alta? 0 vuol dire nessuna.", "0"),
          askWord("Quale colonna va portata in un’altra tabella?", "hobby"),
        ],
      },
      {
        prompt: [
          code(
            "sql",
            "Iscrizione(id_socio, id_corso, data, titolo,\n  id_istruttore, nome_istruttore)"
          ),
          text(
            "La chiave è la coppia id_socio e id_corso. Il corso determina titolo e istruttore. L’istruttore determina il suo nome. Arriva alla 3FN."
          ),
        ],
        steps: [
          askRelation("Iscrizione", ["id_socio", "id_corso"], ["data"]),
          askRelation("Corso", ["id_corso"], ["titolo", "id_istruttore"]),
          askRelation("Istruttore", ["id_istruttore"], ["nome_istruttore"]),
        ],
      },
      {
        prompt: [
          code("sql", "Noleggio(id, data, targa, modello, id_cliente, nome)"),
          text(
            "La chiave è id. La targa determina il modello. Il cliente determina il nome. Arriva alla 3FN."
          ),
        ],
        steps: [
          askRelation("Auto", ["targa"], ["modello"]),
          askRelation("Cliente", ["id_cliente"], ["nome"]),
          askRelation("Noleggio", ["id"], ["data", "targa", "id_cliente"]),
        ],
      },
      {
        prompt: [
          code(
            "sql",
            "Esame(matricola, id_corso, data, voto, cognome,\n  titolo, id_docente, nome_docente)"
          ),
          text(
            "La chiave è matricola, id_corso e data insieme. La matricola determina il cognome. Il corso determina titolo e docente. Il docente determina il suo nome. Arriva alla 3FN."
          ),
        ],
        steps: [
          askNumber("Quante tabelle ottieni?", 4),
          askRelation("Esame", ["matricola", "id_corso", "data"], ["voto"]),
          askRelation("Corso", ["id_corso"], ["titolo", "id_docente"]),
        ],
      },
    ],
    id: CASO,
    lesson: [
      text("Per normalizzare, fai tre domande in ordine."),
      table(
        ["forma", "domanda", "se sì"],
        [
          ["1FN", "ci sono più valori in una cella?", "nuova tabella"],
          ["2FN", "qualcosa dipende da una parte della chiave?", "dividi"],
          ["3FN", "qualcosa dipende da una colonna non chiave?", "dividi"],
        ]
      ),
      text("Prima di cominciare scrivi la chiave e tutte le dipendenze."),
      text(
        "A ogni divisione lascia nella tabella di partenza la chiave esterna."
      ),
      text(
        "Alla fine controlla: unendo le tabelle con un JOIN ritrovi i dati di prima."
      ),
    ],
    needs: [TRE],
    title: "Normalizzare una tabella passo per passo",
    unit: UNIT,
  }),

  theory({
    after: [CASO],
    id: BCNF,
    items: [
      recall(
        `${BCNF}.sigla`,
        "Con quale sigla si indica la forma normale di Boyce-Codd?",
        "BCNF",
        ["FNBC"]
      ),
      recall(
        `${BCNF}.rapporto`,
        "Una tabella in BCNF è sempre anche in 3FN? Rispondi sì o no.",
        "sì"
      ),
      explain(
        `${BCNF}.definizione`,
        "Che cosa dice la forma normale di Boyce-Codd? Che rapporto ha con la terza?",
        "Una tabella è in BCNF se ogni insieme di colonne che determina qualcosa è una superchiave. È più severa della terza: una tabella in BCNF è sempre in 3FN, ma non sempre il contrario.",
        [
          [
            "definizione",
            "Ogni dipendenza deve partire da una chiave o da una superchiave",
          ],
          ["rapporto", "La BCNF è più severa della 3FN e la include"],
        ],
        [
          [
            "limite",
            "Arrivare alla BCNF può far perdere qualche dipendenza, quindi di solito ci si ferma alla 3FN",
          ],
        ]
      ),
    ],
    lesson: [
      text(
        "La forma di Boyce-Codd, BCNF, ha una regola sola: solo una chiave può determinare qualcosa."
      ),
      text("È un po’ più severa della terza. Quasi sempre coincidono."),
      text("Ecco un caso in cui sono diverse."),
      table(
        ["studente", "materia", "tutor"],
        [
          ["Ada", "Reti", "Riva"],
          ["Leo", "Reti", "Sala"],
          ["Nina", "Web", "Neri"],
        ]
      ),
      text(
        "La chiave è studente e materia. Ogni tutor segue una sola materia, quindi il tutor determina la materia."
      ),
      text(
        "Il tutor da solo non è una chiave: la tabella non è in BCNF. È in 3FN, perché la materia fa parte della chiave."
      ),
      text(
        "La 3FN si raggiunge sempre senza perdere dipendenze. La BCNF no. Per questo di solito ci si ferma alla terza."
      ),
    ],
    title: "La forma normale di Boyce-Codd",
    unit: UNIT,
  }),

  theory({
    after: [BCNF],
    id: TEORIA,
    items: [
      recall(
        `${TEORIA}.transitiva`,
        "La chiave determina A, e A determina B. Come si chiama la dipendenza tra la chiave e B?",
        "transitiva",
        ["dipendenza transitiva", "dipendenza funzionale transitiva"]
      ),
      recall(
        `${TEORIA}.parziale`,
        "Una colonna dipende solo da una parte della chiave. Come si chiama questa dipendenza?",
        "parziale",
        ["dipendenza parziale", "dipendenza funzionale parziale"]
      ),
      explain(
        `${TEORIA}.scopo`,
        "Che cos’è la normalizzazione e perché si fa?",
        "È un procedimento che divide una tabella in tabelle più piccole senza perdere dati. Serve a togliere le ridondanze, che portano anomalie di inserimento, modifica e cancellazione.",
        [
          ["procedimento", "Divide una tabella in tabelle più piccole"],
          ["ridondanze", "Serve a togliere le ridondanze"],
          [
            "anomalie",
            "Evita le anomalie di inserimento, modifica e cancellazione",
          ],
        ],
        [["perdita", "I dati non si perdono: si ritrovano con un JOIN"]]
      ),
      explain(
        `${TEORIA}.forme`,
        "Definisci le prime tre forme normali.",
        "Prima forma: ogni cella ha un valore solo e c’è una chiave primaria. Seconda forma: è in prima, e nessuna colonna non chiave dipende da una parte della chiave. Terza forma: è in seconda, e nessuna colonna non chiave dipende da un’altra colonna non chiave.",
        [
          ["prima", "Prima forma: valori singoli in ogni cella e una chiave"],
          [
            "seconda",
            "Seconda forma: nessuna dipendenza da una sola parte della chiave",
          ],
          [
            "terza",
            "Terza forma: nessuna dipendenza transitiva, cioè da colonne non chiave",
          ],
        ],
        [["ordine", "Ogni forma richiede quella precedente"]]
      ),
    ],
    lesson: [
      text("All’orale parti dal perché: le ridondanze portano anomalie."),
      text(
        "Poi definisci le forme, una dopo l’altra. Ognuna richiede quella prima."
      ),
      table(
        ["forma", "che cosa vieta"],
        [
          ["1FN", "più valori in una cella"],
          ["2FN", "dipendenze parziali, da un pezzo della chiave"],
          ["3FN", "dipendenze transitive, da una colonna non chiave"],
        ]
      ),
      text("Fai sempre un esempio breve: ordine, cliente, nome del cliente."),
      text(
        "Uno schema E/R fatto bene porta quasi sempre a tabelle già in 3FN."
      ),
      text(
        "A volte si torna indietro apposta, per velocizzare le letture. Si chiama denormalizzazione."
      ),
    ],
    title: "La normalizzazione all’orale",
    unit: UNIT,
  }),
];
