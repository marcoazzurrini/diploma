import { explain, recall, table, text, theory } from "./build.ts";

/** Unit 1: what data is, why files were not enough, and what a DBMS does. */

const UNIT = "Archivi e database";

const DATI = "inf.db.dati";
const SISTEMA = "inf.db.sistema";
const ARCHIVI = "inf.db.archivi";
const LIMITI = "inf.db.limiti";
const DBMS = "inf.db.dbms";
const FUNZIONI = "inf.db.funzioni";

export const archiviDatabase = [
  theory({
    id: DATI,
    items: [
      recall(
        `${DATI}.dato`,
        "Come si chiama un valore grezzo, senza il suo significato?",
        "dato",
        ["il dato", "un dato", "dati"]
      ),
      recall(
        `${DATI}.informazione`,
        "Come si chiama un dato a cui è stato dato un significato?",
        "informazione",
        ["l’informazione", "un’informazione", "informazioni"]
      ),
      explain(
        `${DATI}.differenza`,
        "Che differenza c’è tra dato e informazione? Fai un esempio.",
        "Il dato è un valore grezzo, per esempio 38. Da solo non dice niente. L’informazione è il dato interpretato: la temperatura di Anna è 38 gradi.",
        [
          ["dato", "Il dato è un valore grezzo, senza significato da solo"],
          ["informazione", "L’informazione è il dato con un significato"],
        ],
        [["esempio", "Fa un esempio adatto"]]
      ),
    ],
    lesson: [
      text(
        "In un archivio trovi 38 senza etichetta. Hai un dato, ma non sai ancora a cosa si riferisce."
      ),
      text(
        "Aggiungi il nome della persona, la grandezza misurata e l’unità. Ora puoi dire «Anna ha una temperatura di 38 °C»."
      ),
      text(
        "Il valore grezzo è il dato. Quello che capisci interpretandolo nel suo contesto è l’informazione."
      ),
      text(
        "Nel database ogni riga collega una persona alla sua misura. Leggi la seconda riga da sinistra a destra."
      ),
      table(
        ["nome", "temperatura"],
        [
          ["Anna", 38],
          ["Luca", 36.5],
        ]
      ),
    ],
    title: "Dati e informazioni",
    unit: UNIT,
  }),

  theory({
    after: [DATI],
    id: SISTEMA,
    items: [
      recall(
        `${SISTEMA}.informatico`,
        "Come si chiama la parte del sistema informativo che usa i computer?",
        "sistema informatico",
        ["il sistema informatico"]
      ),
      recall(
        `${SISTEMA}.esiste`,
        "Può esistere un sistema informativo senza computer? Rispondi sì o no.",
        "sì",
        ["si può", "può esistere"]
      ),
      explain(
        `${SISTEMA}.differenza`,
        "Che differenza c’è tra sistema informativo e sistema informatico?",
        "Il sistema informativo è l’insieme di persone, procedure e strumenti che raccolgono e usano le informazioni di un’organizzazione. Il sistema informatico è la sua parte automatica, fatta di hardware, software e reti.",
        [
          [
            "informativo",
            "Il sistema informativo comprende persone, regole e strumenti che gestiscono le informazioni di un’organizzazione",
          ],
          [
            "informatico",
            "Il sistema informatico è la parte del sistema informativo che usa i computer",
          ],
        ],
        [
          [
            "senza",
            "Un sistema informativo può esistere anche senza computer, per esempio con la carta",
          ],
        ]
      ),
    ],
    lesson: [
      text(
        "Ogni organizzazione deve raccogliere, conservare e usare informazioni."
      ),
      text(
        "Il sistema informativo è tutto ciò che serve a farlo: persone, regole e strumenti."
      ),
      text(
        "Il sistema informatico è la sua parte automatica: computer, programmi e reti."
      ),
      text(
        "Esempio: una biblioteca con le schede di carta ha un sistema informativo. Non ha un sistema informatico."
      ),
      text("Il sistema informatico sta dentro il sistema informativo."),
    ],
    title: "Sistema informativo e sistema informatico",
    unit: UNIT,
  }),

  theory({
    after: [SISTEMA],
    id: ARCHIVI,
    items: [
      recall(
        `${ARCHIVI}.record`,
        "Come si chiama l’insieme dei dati che descrivono una sola cosa, come un libro?",
        "record",
        ["il record", "un record"]
      ),
      recall(
        `${ARCHIVI}.campo`,
        "Come si chiama ogni singolo dato di un record, come il titolo?",
        "campo",
        ["il campo", "un campo"]
      ),
      recall(
        `${ARCHIVI}.diretto`,
        "Quale accesso legge subito il record che serve, senza leggere quelli prima?",
        "diretto",
        ["accesso diretto", "casuale", "accesso casuale", "random"]
      ),
      explain(
        `${ARCHIVI}.archivio`,
        "Che cos’è un archivio di dati? Spiega archivio, record e campo con un esempio.",
        "Un archivio è un insieme di record che descrivono cose dello stesso tipo, per esempio i libri. Ogni record descrive un libro. Ogni record è diviso in campi, come titolo e autore.",
        [
          [
            "archivio",
            "L’archivio è un insieme di record dello stesso tipo, conservato su una memoria di massa",
          ],
          ["record", "Il record contiene i dati di una sola cosa"],
          ["campo", "Il campo è un singolo dato del record"],
        ],
        [["esempio", "Fa un esempio concreto"]]
      ),
    ],
    lesson: [
      text(
        "Un archivio è un insieme di dati sullo stesso tema. Per esempio: i libri di una biblioteca."
      ),
      text("È fatto di record. Ogni record descrive una cosa: un libro."),
      text("Ogni record è fatto di campi: titolo, autore, anno."),
      text(
        "Sul computer l’archivio è un file. Sta su una memoria di massa, come un disco. Così i dati restano anche a computer spento."
      ),
      text(
        "L’accesso può essere sequenziale: leggi i record uno dopo l’altro. Oppure diretto: vai subito al record che ti serve."
      ),
    ],
    title: "Archivi, record e campi",
    unit: UNIT,
  }),

  theory({
    after: [ARCHIVI],
    id: LIMITI,
    items: [
      recall(
        `${LIMITI}.ridondanza`,
        "Come si chiama la ripetizione inutile degli stessi dati?",
        "ridondanza",
        ["la ridondanza", "ridondanza dei dati"]
      ),
      recall(
        `${LIMITI}.inconsistenza`,
        "Due copie dello stesso dato hanno valori diversi. Come si chiama questo problema?",
        "inconsistenza",
        [
          "l’inconsistenza",
          "incoerenza",
          "inconsistenza dei dati",
          "incongruenza",
        ]
      ),
      explain(
        `${LIMITI}.elenco`,
        "Quali sono i limiti degli archivi tradizionali basati sui file?",
        "Ogni programma ha i suoi file, quindi gli stessi dati si ripetono: è la ridondanza. Se aggiorno una copia sola, i dati diventano inconsistenti. Inoltre il programma dipende da come è fatto il file, e più utenti non possono lavorare insieme in sicurezza.",
        [
          ["ridondanza", "Gli stessi dati sono ripetuti in più file"],
          [
            "inconsistenza",
            "Le copie possono avere valori diversi, cioè i dati sono inconsistenti",
          ],
          [
            "dipendenza",
            "I programmi dipendono dalla struttura dei file: se cambia il file, va cambiato il programma",
          ],
        ],
        [
          [
            "concorrenza",
            "È difficile far lavorare più utenti insieme o proteggere i dati",
          ],
        ]
      ),
    ],
    lesson: [
      text("Prima dei database ogni programma aveva i suoi file."),
      text(
        "Esempio: la segreteria e la biblioteca di una scuola tengono ognuna l’indirizzo degli studenti."
      ),
      text("Primo limite: la ridondanza. L’indirizzo è scritto due volte."),
      text(
        "Secondo limite: l’inconsistenza. Anna cambia casa e solo la segreteria corregge. Ora ci sono due indirizzi diversi."
      ),
      text(
        "Terzo limite: la dipendenza. Se cambia la struttura del file, bisogna riscrivere il programma."
      ),
      text(
        "Quarto limite: la concorrenza. Due persone non possono modificare lo stesso file insieme senza danni."
      ),
    ],
    title: "I limiti degli archivi tradizionali",
    unit: UNIT,
  }),

  theory({
    after: [LIMITI],
    id: DBMS,
    items: [
      recall(
        `${DBMS}.sigla`,
        "Quale sigla indica il programma che gestisce un database?",
        "DBMS",
        ["RDBMS", "il DBMS", "Database Management System"]
      ),
      recall(`${DBMS}.esempio`, "Scrivi il nome di un DBMS.", "MySQL", [
        "MariaDB",
        "Oracle",
        "PostgreSQL",
        "Postgres",
        "SQL Server",
        "Microsoft SQL Server",
        "Access",
        "Microsoft Access",
        "SQLite",
        "MongoDB",
        "Oracle Database",
      ]),
      explain(
        `${DBMS}.definizione`,
        "Che cos’è un database e che cos’è un DBMS?",
        "Un database è un insieme di dati collegati tra loro, organizzati e condivisi da più programmi e utenti. Il DBMS è il software che crea il database e lo gestisce. I programmi chiedono i dati al DBMS e non toccano i file.",
        [
          [
            "database",
            "Il database è un insieme organizzato di dati collegati tra loro",
          ],
          ["dbms", "Il DBMS è il software che gestisce il database"],
        ],
        [
          ["condivisi", "I dati sono condivisi da più utenti o programmi"],
          [
            "tramite",
            "I programmi accedono ai dati solo attraverso il DBMS, non direttamente ai file",
          ],
        ]
      ),
    ],
    lesson: [
      text(
        "Un database è un insieme di dati collegati tra loro. È organizzato, e lo usano più programmi insieme."
      ),
      text(
        "Il DBMS è il programma che lo gestisce. La sigla vuol dire Database Management System. Un esempio è MySQL."
      ),
      text(
        "I programmi non leggono i file. Chiedono i dati al DBMS, e il DBMS risponde."
      ),
      text(
        "Così ogni dato sta in un posto solo. Se Anna cambia casa, l’indirizzo si corregge una volta per tutti."
      ),
      text("Con un DBMS relazionale si parla in SQL."),
    ],
    title: "Database e DBMS",
    unit: UNIT,
  }),

  theory({
    after: [DBMS],
    id: FUNZIONI,
    items: [
      recall(
        `${FUNZIONI}.integrita`,
        "Come si chiama la proprietà per cui i dati rispettano le regole e sono corretti?",
        "integrità",
        ["l’integrità", "integrità dei dati"]
      ),
      recall(
        `${FUNZIONI}.backup`,
        "Come si chiama la copia di sicurezza dei dati?",
        "backup",
        ["il backup", "copia di backup"]
      ),
      explain(
        `${FUNZIONI}.elenco`,
        "Quali sono le funzioni principali di un DBMS?",
        "Il DBMS permette di definire la struttura dei dati, di inserirli, modificarli e interrogarli. Controlla che rispettino le regole, cioè l’integrità. Protegge i dati con utenti e permessi. Fa lavorare più utenti insieme. Recupera i dati dopo un guasto.",
        [
          ["definire", "Permette di definire e interrogare i dati"],
          ["integrita", "Controlla l’integrità dei dati"],
          ["sicurezza", "Protegge i dati con utenti e permessi"],
        ],
        [
          ["concorrenza", "Gestisce più utenti che lavorano insieme"],
          ["recupero", "Permette di recuperare i dati dopo un guasto"],
        ]
      ),
    ],
    lesson: [
      text("Il DBMS ha cinque compiti."),
      table(
        ["compito", "che cosa vuol dire"],
        [
          ["dati", "crea le tabelle, inserisce e cerca i dati"],
          ["integrità", "rifiuta i dati che violano le regole"],
          ["sicurezza", "ogni utente fa solo ciò che gli è permesso"],
          ["concorrenza", "più utenti lavorano insieme senza danni"],
          ["recupero", "dopo un guasto i dati tornano a posto"],
        ]
      ),
      text(
        "Esempio di integrità: la regola dice che un voto va da 1 a 10. Se scrivi 11, il DBMS rifiuta."
      ),
      text("Il recupero usa il backup, cioè una copia di sicurezza dei dati."),
    ],
    title: "Che cosa fa un DBMS",
    unit: UNIT,
  }),
];
