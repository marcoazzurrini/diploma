import { numeriNaturali } from "./unit-01-numeri-naturali.ts";
import { numeriRelativi } from "./unit-02-numeri-relativi.ts";
import { frazioni } from "./unit-03-frazioni.ts";
import { decimaliPercentuali } from "./unit-04-decimali-percentuali.ts";
import { potenzeRadici } from "./unit-05-potenze-radici.ts";
import { calcoloLetterale } from "./unit-06-calcolo-letterale.ts";
import { equazioniPrimoGrado } from "./unit-07-equazioni-primo-grado.ts";
import { rettaSistemi } from "./unit-08-retta-sistemi.ts";
import { scomposizione } from "./unit-09-scomposizione-frazioni-algebriche.ts";
import { radicali } from "./unit-10-radicali.ts";
import { secondoGrado } from "./unit-11-secondo-grado.ts";
import { funzioni } from "./unit-12-funzioni.ts";
import { esponenzialiLogaritmi } from "./unit-13-esponenziali-logaritmi.ts";
import { goniometria } from "./unit-14-goniometria.ts";
import { limiti } from "./unit-15-limiti.ts";
import { derivate } from "./unit-16-derivate.ts";
import { studioDiFunzione } from "./unit-17-studio-di-funzione.ts";
import { integraliIndefiniti } from "./unit-18-integrali-indefiniti.ts";
import { integraliDefiniti } from "./unit-19-integrali-definiti.ts";
import { impropriNumerica } from "./unit-20-impropri-numerica.ts";

/**
 * The Matematica course. It starts right after the four operations on whole
 * numbers and climbs, one small topic at a time, to the fifth-year programme
 * of the school: function study and integrals. One unit per file.
 */
export const matematica = {
  color: "blue",
  exams: [
    { date: "2027-05-18", id: "matematica.preliminare", title: "Preliminare" },
  ],
  icon: "sigma",
  id: "matematica",
  title: "Matematica",
  topics: [
    ...numeriNaturali,
    ...numeriRelativi,
    ...frazioni,
    ...decimaliPercentuali,
    ...potenzeRadici,
    ...calcoloLetterale,
    ...equazioniPrimoGrado,
    ...rettaSistemi,
    ...scomposizione,
    ...radicali,
    ...secondoGrado,
    ...funzioni,
    ...esponenzialiLogaritmi,
    ...goniometria,
    ...limiti,
    ...derivate,
    ...studioDiFunzione,
    ...integraliIndefiniti,
    ...integraliDefiniti,
    ...impropriNumerica,
  ],
  version: 1,
};
