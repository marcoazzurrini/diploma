import { premesse } from "./unit-00-premesse.ts";
import { belleEpoque } from "./unit-01-belle-epoque.ts";
import { ventiDiGuerra } from "./unit-02-venti-di-guerra.ts";
import { primaGuerraMondiale } from "./unit-03-prima-guerra-mondiale.ts";
import { rivoluzioneRussa } from "./unit-04-rivoluzione-russa.ts";
import { fascismo } from "./unit-05-fascismo.ts";
import { crisiDel29 } from "./unit-06-crisi-del-29.ts";
import { nazismo } from "./unit-07-nazismo.ts";
import { preparativiDiGuerra } from "./unit-08-preparativi-di-guerra.ts";
import { secondaGuerraMondiale } from "./unit-09-seconda-guerra-mondiale.ts";
import { italiaResistenza } from "./unit-10-italia-resistenza.ts";
import { dopoguerra } from "./unit-11-dopoguerra.ts";
import { italiaRepubblicana } from "./unit-12-italia-repubblicana.ts";

/**
 * The Storia course of the fifth year. Units 1 to 11 follow the programme of
 * the school, in its order. Unit 0 and unit 12 add what the parallel class
 * lists before and after it. One unit per file.
 */
export const storia = {
  color: "brown",
  exams: [
    { date: "2027-05-17", id: "storia.preliminare", title: "Preliminare" },
  ],
  icon: "landmark",
  id: "storia",
  title: "Storia",
  topics: [
    ...premesse,
    ...belleEpoque,
    ...ventiDiGuerra,
    ...primaGuerraMondiale,
    ...rivoluzioneRussa,
    ...fascismo,
    ...crisiDel29,
    ...nazismo,
    ...preparativiDiGuerra,
    ...secondaGuerraMondiale,
    ...italiaResistenza,
    ...dopoguerra,
    ...italiaRepubblicana,
  ],
  version: 4,
};
