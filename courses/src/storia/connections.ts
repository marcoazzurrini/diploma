import type { Case } from "../cases.ts";

// Keyed by the closing topic so a connection never requires a later unit.
export const connections = new Map<string, Case>([
  [
    "s00.estera",
    {
      prompt:
        "Che cosa lega la questione meridionale al protezionismo del 1887?",
      answer:
        "I dazi favoriscono alcuni settori industriali e i produttori di grano. Il rincaro del pane pesa sui consumatori poveri. Le ritorsioni commerciali danneggiano anche aziende meridionali che esportano prodotti agricoli.",
    },
  ],
  [
    "st.gentiloni",
    {
      prompt: "Perché con la società di massa cambia il modo di governare?",
      answer:
        "Sindacati e partiti organizzano gruppi sempre più numerosi. Giolitti cerca il dialogo con i socialisti riformisti. L’allargamento del voto aumenta anche il peso elettorale dei cattolici.",
    },
  ],
  [
    "s02.cause",
    {
      prompt:
        "Come può il nazionalismo unire l’Italia e indebolire l’Impero asburgico?",
      answer:
        "In Italia alimenta la richiesta di riunire territori nello stesso Stato. Nell’Impero asburgico diverse comunità nazionali chiedono autonomia o indipendenza. L’irredentismo italiano mette in contatto i due processi.",
    },
  ],
  [
    "s03.versailles",
    {
      prompt:
        "Perché l’autodeterminazione promessa da Wilson non risolve tutte le tensioni nazionali?",
      answer:
        "Nell’Europa centrale persone di lingua diversa vivono negli stessi territori. Anche dopo la dissoluzione degli imperi, i nuovi confini lasciano minoranze dentro altri Stati.",
    },
  ],
  [
    "s04.totalitarismo",
    {
      prompt: "Che cosa collega le trincee del 1917 alla rivoluzione russa?",
      answer:
        "La guerra aggrava la scarsità di cibo e logora l’esercito. A febbraio molti soldati rifiutano di reprimere i manifestanti. A ottobre la promessa di pace rafforza i bolscevichi.",
    },
  ],
  [
    "s05.etiopia",
    {
      prompt: "Come cambia il conflitto sul lavoro da Giolitti al fascismo?",
      answer:
        "Giolitti accetta in diversi casi la trattativa fra sindacati e industriali. Le squadre fasciste attaccano le organizzazioni operaie. La dittatura elimina i sindacati liberi e vieta lo sciopero.",
    },
  ],
  [
    "s06.keynes",
    {
      prompt:
        "In che cosa differiscono gli interventi economici di Roosevelt e Stalin?",
      answer:
        "Il New Deal usa spesa e regole pubbliche per sostenere un’economia in gran parte privata. I piani sovietici fissano dall’alto obiettivi produttivi e si accompagnano alla collettivizzazione forzata.",
    },
  ],
  [
    "s07.ebrei",
    {
      prompt:
        "Come arrivano al governo Mussolini e Hitler? Quale passaggio li rende dittatori?",
      answer:
        "Il re incarica Mussolini e Hindenburg nomina Hitler. Entrambi sfruttano violenza e strumenti legali per smantellare le libertà e neutralizzare le opposizioni dopo la nomina.",
    },
  ],
  [
    "s08.giappone",
    {
      prompt:
        "Perché confrontare le leggi di Norimberga e quelle italiane del 1938?",
      answer:
        "Entrambi i regimi usano la legge per escludere gli ebrei dalla vita pubblica. Il fascismo italiano è responsabile delle proprie norme persecutorie, già operative prima dell’occupazione tedesca.",
    },
  ],
  [
    "s09.giappone",
    {
      prompt:
        "Perché la Germania riesce in Francia nel 1940 ma non in Russia nel 1941?",
      answer:
        "In Francia lo sfondamento rapido disorganizza gli avversari. In Unione Sovietica le distanze allungano i rifornimenti e l’avversario conserva risorse per continuare la guerra.",
    },
  ],
  [
    "s10.foibe",
    {
      prompt: "Perché distinguere il 25 luglio dall’8 settembre 1943?",
      answer:
        "Il 25 luglio cade il governo Mussolini ma l’Italia continua la guerra. L’8 settembre viene annunciato l’armistizio. L’occupazione tedesca e la divisione del paese cambiano il quadro della lotta.",
    },
  ],
  [
    "s11.caduta",
    {
      prompt:
        "Perché Berlino racconta sia l’inizio sia la fine della guerra fredda?",
      answer:
        "Il blocco del 1948 mette alla prova la presenza occidentale. Il muro del 1961 rende fisica la divisione. L’apertura del 1989 mostra la crisi del blocco orientale.",
    },
  ],
  [
    "s12.societa",
    {
      prompt:
        "Come possono gli stessi partiti scrivere la Costituzione e poi scontrarsi alle elezioni del 1948?",
      answer:
        "L’esperienza antifascista permette un accordo sulle regole democratiche. La guerra fredda divide invece i partiti sulla politica economica e sulle alleanze internazionali.",
    },
  ],
]);
