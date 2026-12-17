import { archiviDatabase } from "./unit-01-archivi-database.ts";
import { primeQuery } from "./unit-02-prime-query.ts";
import { schemaEr } from "./unit-03-schema-er.ts";
import { modelloRelazionale } from "./unit-04-modello-relazionale.ts";
import { ddl } from "./unit-05-ddl.ts";
import { dml } from "./unit-06-dml.ts";
import { join } from "./unit-07-join.ts";
import { raggruppamenti } from "./unit-08-raggruppamenti.ts";
import { subquery } from "./unit-09-subquery.ts";
import { normalizzazione } from "./unit-10-normalizzazione.ts";
import { sqlAvanzato } from "./unit-11-sql-avanzato.ts";
import { htmlCss } from "./unit-12-html-css.ts";
import { phpBase } from "./unit-13-php-base.ts";
import { phpWeb } from "./unit-14-php-web.ts";
import { phpDatabase } from "./unit-15-php-database.ts";
import { architetturaSicurezza } from "./unit-16-architettura-sicurezza.ts";
import { secondaProva } from "./unit-17-seconda-prova.ts";

/**
 * The Informatica course. It starts from zero: what a table is and how to ask
 * it questions. From there it climbs to the fifth-year programme and to the
 * second written paper. One unit per file.
 */
export const informatica = {
  color: "purple",
  exams: [
    { date: "2027-05-19", id: "informatica.preliminare", title: "Preliminare" },
  ],
  icon: "database",
  id: "informatica",
  title: "Informatica",
  topics: [
    ...archiviDatabase,
    ...primeQuery,
    ...schemaEr,
    ...modelloRelazionale,
    ...ddl,
    ...dml,
    ...join,
    ...raggruppamenti,
    ...subquery,
    ...normalizzazione,
    ...sqlAvanzato,
    ...htmlCss,
    ...phpBase,
    ...phpWeb,
    ...phpDatabase,
    ...architetturaSicurezza,
    ...secondaProva,
  ],
  version: 1,
};
