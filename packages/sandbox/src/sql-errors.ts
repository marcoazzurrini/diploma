/** SQLite's messages that a learner meets, and how to say each in plain Italian. */
const EXPLAINED: readonly (readonly [
  pattern: RegExp,
  say: (detail: string) => string,
])[] = [
  [
    /^near "(?<detail>[\s\S]*)": syntax error/u,
    (detail) => `Errore di sintassi vicino a «${detail}».`,
  ],
  [
    /^no such table: (?:main\.)?(?<detail>.*)/u,
    (detail) => `La tabella ${detail} non esiste.`,
  ],
  [
    /^no such column: (?<detail>[^\s]*)/u,
    (detail) => `La colonna ${detail} non esiste.`,
  ],
  [
    /^no such function: (?<detail>.*)/u,
    (detail) => `La funzione ${detail} non esiste.`,
  ],
  [
    /^ambiguous column name: (?<detail>.*)/u,
    (detail) =>
      `La colonna ${detail} è in più tabelle. Scrivi tabella.${detail}.`,
  ],
  [
    /^misuse of aggregate(?: function)?:? ?(?<detail>.*)/u,
    () =>
      "Una funzione di aggregazione, come COUNT o SUM, non può stare qui. Per filtrare i gruppi usa HAVING.",
  ],
  [
    /^table "?(?<detail>\S+?)"? already exists/u,
    (detail) => `La tabella ${detail} esiste già.`,
  ],
  [
    /^UNIQUE constraint failed: (?<detail>.*)/u,
    (detail) => `Valore ripetuto in ${detail}, che deve essere unico.`,
  ],
  [
    /^NOT NULL constraint failed: (?<detail>.*)/u,
    (detail) => `Manca un valore obbligatorio: ${detail}.`,
  ],
  [
    /^FOREIGN KEY constraint failed/u,
    () =>
      "Vincolo di chiave esterna violato: il valore non esiste nella tabella collegata, oppure la riga è ancora usata da un’altra tabella.",
  ],
  [
    /^CHECK constraint failed/u,
    () => "Un valore non rispetta il tipo della colonna o un vincolo CHECK.",
  ],
  [
    /^foreign key mismatch/u,
    () =>
      "La chiave esterna deve riferirsi a una chiave primaria o a una colonna UNIQUE.",
  ],
  [
    /^unknown column "(?<detail>[^"]*)" in foreign key definition/u,
    (detail) =>
      `La colonna ${detail} della chiave esterna non è definita nella tabella.`,
  ],
  [
    /^incomplete input/u,
    () => "L’istruzione non è completa. Controlla parentesi e apici.",
  ],
  [
    /^unrecognized token/u,
    () => "C’è un carattere che SQL non riconosce. Controlla gli apici.",
  ],
  [
    /^(?<detail>\d+ values for \d+ columns|table \S+ has \d+ columns but \d+ values were supplied)/u,
    () => "Il numero di valori non corrisponde al numero di colonne.",
  ],
  [
    /^(?:SELECTs to the left and right of|sub-select returns)/u,
    () => "Le due query devono avere lo stesso numero di colonne.",
  ],
];

/** An engine message in plain Italian. One it does not know is passed on as it is. */
export const explainSqlError = (message: string): string => {
  for (const [pattern, say] of EXPLAINED) {
    const found = pattern.exec(message);

    if (found !== null) {
      return say(found.groups?.detail ?? "");
    }
  }

  return message;
};
