/** A short explanation followed by the existing independent items.
 * Item suffixes keep their original meaning, identity and review history. */
export interface Section {
  readonly title: string;
  readonly text: string;
  readonly cards: readonly string[];
}

const lessons = new Map<string, readonly Section[]>([
  [
    "s00.borghesia",
    [
      {
        title: "Chi possiede la fabbrica?",
        text: "Nell’Europa industriale dell’Ottocento il proprietario della fabbrica fa parte della borghesia, come banchieri, commercianti e professionisti. L’operaio vive del salario e appartiene al proletariato.\n\nLa borghesia dà valore al lavoro, al risparmio, alla famiglia e alla proprietà privata. Dove per votare serve ricchezza, il potere economico diventa anche politico.",
        cards: ["proletariato", "societa"],
      },
      {
        title: "Che cosa vuol dire libertà?",
        text: "Poter pubblicare un giornale senza censura è una libertà individuale. La difende il liberalismo. Poter commerciare senza dazi è una libertà economica. La sostiene il liberismo, che vuole limitare l’intervento dello Stato nell’economia.\n\nUn’altra idea si diffonde nell’Ottocento. La fiducia che la scienza possa far progredire la società prende il nome di positivismo.",
        cards: ["liberismo", "positivismo"],
      },
      {
        title: "Che succede se un operaio si ammala?",
        text: "In molte fabbriche i turni superano le dodici ore. Anche donne e bambini lavorano per salari bassi. Chi si ammala rischia di perdere il salario. Queste dure condizioni di vita e di lavoro sono al centro della questione sociale.\n\nGli operai versano piccole quote in una cassa comune. Se qualcuno si ammala o si ferisce, riceve un aiuto. Nascono così le società di mutuo soccorso.",
        cards: ["questione-sociale", "mutuo"],
      },
      {
        title: "Come si cambia l’orario di lavoro?",
        text: "Una cassa comune aiuta chi è in difficoltà. Per ottenere turni più brevi e salari più alti serve qualcuno che tratti con il proprietario per conto di tutti. È il compito del sindacato.\n\nSe la trattativa fallisce, gli operai possono interrompere insieme il lavoro. È lo sciopero. Per cambiare le leggi, il movimento operaio porta le proprie richieste in politica attraverso i partiti socialisti.",
        cards: ["sindacati", "sciopero", "movimento"],
      },
    ],
  ],
  [
    "s00.marx",
    [
      {
        title: "Perché invitare gli operai a unirsi?",
        text: "Nel 1848 Karl Marx e Friedrich Engels pubblicano a Londra il Manifesto del Partito comunista. Invitano i proletari di tutti i paesi a unirsi.\n\nPer Marx la storia è una lotta fra classi. Nella fabbrica la borghesia possiede macchine e capitali. Il proletariato ha solo il proprio lavoro da vendere.",
        cards: ["engels", "manifesto"],
      },
      {
        title: "A chi resta il valore prodotto?",
        text: "Nel 1867 Marx pubblica il primo volume del Capitale. Secondo Marx, durante la giornata l’operaio crea più valore di quanto riceva come salario. La parte che resta al capitalista si chiama plusvalore. È il meccanismo dello sfruttamento.",
        cards: ["plusvalore", "capitale"],
      },
      {
        title: "Quale cambiamento propone Marx?",
        text: "Per Marx gli operai devono unirsi e fare una rivoluzione per abolire la proprietà privata dei mezzi di produzione, come fabbriche e macchinari. L’obiettivo è il comunismo, una società senza classi. L’insieme di queste idee prende il nome di marxismo.",
        cards: ["comunismo", "pensiero"],
      },
      {
        title: "Perché si divide la Prima Internazionale?",
        text: "Nel 1864 le organizzazioni operaie di diversi paesi fondano a Londra la Prima Internazionale. Marx vuole un partito operaio che conquisti il potere. L’anarchico russo Michail Bakunin vuole abolire subito lo Stato. Le divisioni indeboliscono l’associazione, che si scioglie nel 1876.",
        cards: ["internazionale", "bakunin"],
      },
      {
        title: "Come portare le richieste in politica?",
        text: "I partiti socialisti hanno molti iscritti, sedi stabili, giornali e un programma. Sono partiti di massa. Il partito tedesco nasce nel 1875, quello italiano nel 1892. Nel 1889 i partiti socialisti di vari paesi danno vita alla Seconda Internazionale.",
        cards: ["partiti-massa", "internazionali"],
      },
    ],
  ],
  [
    "s00.destra",
    [
      {
        title: "Nasce un regno, chi lo governa?",
        text: "Il 17 marzo 1861 nasce il Regno d’Italia. Vittorio Emanuele II di Savoia ne è il primo re. Torino è la capitale. La costituzione del Regno di Sardegna, lo Statuto albertino, si estende al nuovo Stato. Pochi mesi dopo muore Cavour.",
        cards: ["unita", "re"],
      },
      {
        title: "Che cosa resta da unificare?",
        text: "Gli antichi Stati usavano leggi e monete diverse. Le ferrovie sono poche. L’economia è soprattutto agricola e il divario tra Nord e Sud è profondo. Circa tre persone su quattro non sanno leggere.\n\nLe guerre hanno lasciato debiti. Veneto e Roma sono ancora fuori dal Regno. Solo circa il 2% della popolazione può votare.",
        cards: ["statuto", "problemi"],
      },
    ],
  ],
]);

export const sectionsFor = (id: string) => lessons.get(id);

const gaps = new Map([
  [
    "s00.borghesia.movimento.condizioni",
    "Quali condizioni in fabbrica spinsero gli operai a unirsi?",
  ],
  [
    "s00.borghesia.movimento.sindacati",
    "In quale organizzazione si riunivano per trattare con il proprietario?",
  ],
  [
    "s00.borghesia.movimento.sciopero",
    "Se la trattativa falliva, che cosa potevano fare insieme gli operai?",
  ],
]);

export const gapPrompt = (id: string) => gaps.get(id);

interface Challenge {
  readonly prompt: string;
  readonly answer: string;
}

// Short independent applications for the end of a lesson, outside FSRS.
const challenges = new Map<string, Challenge>([
  [
    "s00.borghesia",
    {
      prompt:
        "In una filanda un’operaia si ammala. Le colleghe vogliono aiutarla e chiedere turni più brevi. Perché serve più di una cassa comune?",
      answer:
        "La cassa di mutuo soccorso può sostituire parte del salario perso. Per cambiare l’orario serve invece una trattativa collettiva, organizzata per esempio da un sindacato.",
    },
  ],
  [
    "s00.marx",
    {
      prompt:
        "Un industriale sostiene che pagando il salario ha restituito tutto il valore creato dagli operai. Come gli risponderebbe Marx?",
      answer:
        "Per Marx il valore prodotto dal lavoro supera il valore della forza lavoro pagata con il salario. Il capitalista si appropria della differenza, il plusvalore.",
    },
  ],
  [
    "s00.destra",
    {
      prompt:
        "Un giornale del 1861 scrive che ormai tutti gli italiani partecipano alla vita politica. Come contesteresti questa affermazione con due dati?",
      answer:
        "Il diritto di voto riguarda solo circa il 2% della popolazione. Inoltre circa tre persone su quattro non sanno leggere, quindi per molti è difficile perfino informarsi sui giornali.",
    },
  ],
  [
    "mat.n.ordine-prodotto",
    {
      prompt:
        "Una consegna costa 3 € più 4 € per ciascuno di 5 pacchi. Scrivi l’espressione e spiega perché non paghi 35 €.",
      answer:
        "3 + 4 × 5 = 23 €. La quota di 3 € si paga una sola volta. (3 + 4) × 5 la conterebbe cinque volte.",
    },
  ],
  [
    "inf.sel.select",
    {
      prompt:
        "La tabella Cliente contiene id, nome, email e telefono. Scrivi la query per un elenco di nomi e indirizzi email. Perché evitare SELECT *?",
      answer:
        "SELECT nome, email FROM Cliente; L’asterisco includerebbe anche id e telefono, che non servono per questo elenco.",
    },
  ],
]);

export const challengeFor = (id: string) => challenges.get(id);
