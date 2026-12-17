/**
 * Turns the MySQL a learner writes into the SQL that SQLite runs. It covers
 * what the fifth-year programme uses, not all of MySQL. The learner never sees
 * the translated text.
 */

interface Token {
  readonly kind: "word" | "name" | "string" | "number" | "symbol";
  readonly text: string;
}

const PIECES =
  /(?<space>\s+|--(?=\s|$)[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)|(?<string>'(?:[^'\\]|\\[\s\S]|'')*'|"(?:[^"\\]|\\[\s\S]|"")*")|(?<name>`[^`]*`)|(?<word>[\p{Letter}_][\p{Letter}\p{Number}_$]*)|(?<number>\d+(?:\.\d+)?(?:e[+-]?\d+)?)|(?<symbol><=|>=|<>|!=|[\s\S])/gu;

/** A MySQL string in either kind of quote, as a standard one. */
const standardString = (text: string): string => {
  const quote = text.slice(0, 1);

  const value = text
    .slice(1, -1)
    .replaceAll(quote + quote, quote)
    .replaceAll(/\\(?<escaped>[\s\S])/gu, "$<escaped>");

  return `'${value.replaceAll("'", "''")}'`;
};

const tokensOf = (sql: string): readonly Token[] => {
  const tokens: Token[] = [];

  for (const { groups } of sql.matchAll(PIECES)) {
    if (groups?.string !== undefined) {
      tokens.push({ kind: "string", text: standardString(groups.string) });
    } else if (groups?.name !== undefined) {
      tokens.push({ kind: "name", text: groups.name });
    } else if (groups?.word !== undefined) {
      tokens.push({ kind: "word", text: groups.word });
    } else if (groups?.number !== undefined) {
      tokens.push({ kind: "number", text: groups.number });
    } else if (groups?.symbol !== undefined) {
      tokens.push({ kind: "symbol", text: groups.symbol });
    }
  }

  return tokens;
};

/** The token as a keyword. Empty for anything that cannot be one. */
const key = (token: Token | undefined): string =>
  token?.kind === "word" ? token.text.toUpperCase() : "";

const is = (token: Token | undefined, text: string): boolean =>
  token?.kind === "symbol" && token.text === text;

const symbol = (text: string): Token => ({ kind: "symbol", text });

const literal = (text: string): Token => ({
  kind: "string",
  text: `'${text}'`,
});

/** SQL text as tokens of their own, for the pieces a translation adds. */
const raw = (text: string): readonly Token[] => tokensOf(text);

const CLOSE_BEFORE = new Set(["(", ")", ",", "."]);
const CLOSE_AFTER = new Set(["(", "."]);

/**
 * The tokens as text again. Brackets stay close to their word, because SQLite
 * names a column such as `COUNT(*)` after the text it was given.
 */
const textOf = (tokens: readonly Token[]): string => {
  let text = "";
  let last: Token | undefined;

  for (const token of tokens) {
    const close =
      last === undefined ||
      (token.kind === "symbol" && CLOSE_BEFORE.has(token.text)) ||
      (last.kind === "symbol" && CLOSE_AFTER.has(last.text));

    text += close ? token.text : ` ${token.text}`;
    last = token;
  }

  return text;
};

/** Index of the bracket that closes the one at `open`, or the last token. */
const closing = (tokens: readonly Token[], open: number): number => {
  let depth = 0;

  for (let at = open; at < tokens.length; at += 1) {
    if (is(tokens[at], "(")) {
      depth += 1;
    } else if (is(tokens[at], ")")) {
      depth -= 1;

      if (depth === 0) {
        return at;
      }
    }
  }

  return tokens.length - 1;
};

/** Splits on the commas that are not inside brackets. */
const byCommas = (tokens: readonly Token[]): readonly (readonly Token[])[] => {
  const parts: Token[][] = [[]];
  let depth = 0;

  for (const token of tokens) {
    if (is(token, "(")) {
      depth += 1;
    } else if (is(token, ")")) {
      depth -= 1;
    }

    if (depth === 0 && is(token, ",")) {
      parts.push([]);
    } else {
      parts.at(-1)?.push(token);
    }
  }

  return parts;
};

const QUANTIFIERS = new Set(["ALL", "ANY", "SOME"]);
const COMPARISONS = new Set(["<", "<=", "<>", "!=", "=", ">", ">="]);

const UNITS = new Set([
  "DAY",
  "HOUR",
  "MINUTE",
  "MONTH",
  "QUARTER",
  "SECOND",
  "WEEK",
  "YEAR",
]);

/**
 * `x >= ALL (query)` as a comparison with the largest value of the query, and
 * the like. An empty query makes ALL true and ANY false, as in MySQL.
 */
const quantified = (
  operator: string,
  quantifier: string,
  query: readonly Token[]
): readonly Token[] => {
  const all = quantifier === "ALL";

  if (operator === "=" && !all) {
    return [...raw("IN ("), ...query, symbol(")")];
  }

  if ((operator === "<>" || operator === "!=") && all) {
    return [...raw("NOT IN ("), ...query, symbol(")")];
  }

  const upward = operator.startsWith(">");
  const pick = upward === all ? "MAX" : "MIN";
  const chosen = raw(`) SELECT ${pick}(v) FROM quantified)`);

  const value = [
    ...raw("(WITH quantified(v) AS ("),
    ...query,
    ...chosen,
  ] satisfies readonly Token[];

  return all
    ? [
        symbol(operator),
        ...raw("COALESCE("),
        ...value,
        ...raw(`, ${upward ? "-" : ""}9e999)`),
      ]
    : [symbol(operator), ...value];
};

interface Raised {
  readonly end: number;
  readonly tokens: readonly Token[];
}

/** `SIGNAL` as SQLite writes it, and the place of the `;` that ends it. */
const signalled = (tokens: readonly Token[], at: number): Raised => {
  const rest = tokens.slice(at);
  const message = rest.findIndex((entry) => key(entry) === "MESSAGE_TEXT");
  const text = message === -1 ? undefined : rest[message + 2];
  const end = rest.findIndex((entry) => is(entry, ";"));

  return {
    end: end === -1 ? tokens.length : at + end,
    tokens: [
      ...raw("SELECT RAISE(ABORT,"),
      text ?? literal("Errore"),
      symbol(")"),
    ],
  };
};

/**
 * `IF condition THEN SIGNAL ...; END IF` in a trigger, as SQLite writes it: a
 * SELECT that raises the error WHERE the condition holds. Any other IF is
 * undefined, and SQLite will refuse it.
 */
const guarded = (tokens: readonly Token[], at: number): Raised | undefined => {
  const rest = tokens.slice(at);
  const then = rest.findIndex((entry) => key(entry) === "THEN");

  const end = rest.findIndex(
    (entry, index) => key(entry) === "END" && key(rest[index + 1]) === "IF"
  );

  if (then === -1 || end < then || key(rest[then + 1]) !== "SIGNAL") {
    return undefined;
  }

  return {
    end: at + end + 2,
    tokens: [
      ...signalled(rest, then + 1).tokens,
      ...raw("WHERE"),
      ...rest.slice(1, then),
    ],
  };
};

/** Whether a comparison such as `>= ALL (` starts at this place. */
const startsQuantified = (tokens: readonly Token[], at: number): boolean =>
  tokens[at]?.kind === "symbol" &&
  COMPARISONS.has(tokens[at].text) &&
  QUANTIFIERS.has(key(tokens[at + 1])) &&
  is(tokens[at + 2], "(");

/** Rewrites the parts of an expression or query that SQLite writes differently. */
const expressions = (tokens: readonly Token[]): readonly Token[] => {
  const done: Token[] = [];
  let at = 0;

  while (at < tokens.length) {
    const token = tokens[at];
    const next = tokens[at + 1];

    if (token === undefined) {
      break;
    }

    const guard = key(token) === "IF" ? guarded(tokens, at) : undefined;

    if (guard !== undefined) {
      done.push(...expressions(guard.tokens));
      at = guard.end;
    } else if (startsQuantified(tokens, at)) {
      const end = closing(tokens, at + 2);
      const query = expressions(tokens.slice(at + 3, end));
      done.push(...quantified(token.text, key(next), query));
      at = end + 1;
    } else if (key(token) === "INTERVAL" && UNITS.has(key(tokens[at + 2]))) {
      if (next !== undefined) {
        done.push(next, symbol(","), literal(key(tokens[at + 2])));
      }

      at += 3;
    } else if (
      key(token) === "TIMESTAMPDIFF" &&
      is(next, "(") &&
      UNITS.has(key(tokens[at + 2]))
    ) {
      done.push(token, symbol("("), literal(key(tokens[at + 2])));
      at += 3;
    } else if (
      (key(token) === "CURRENT_DATE" || key(token) === "CURRENT_TIMESTAMP") &&
      key(done.at(-1)) !== "DEFAULT"
    ) {
      const name = key(token) === "CURRENT_DATE" ? "CURDATE" : "NOW";
      done.push(...raw(`${name}()`));
      at += is(next, "(") ? 3 : 1;
    } else if (is(token, "/")) {
      // MySQL divides whole numbers into decimals; SQLite would truncate.
      done.push(...raw("* 1.0 /"));
      at += 1;
    } else if (key(token) === "SIGNAL") {
      const raised = signalled(tokens, at);
      done.push(...raised.tokens);
      at = raised.end;
    } else {
      done.push(token);
      at += 1;
    }
  }

  return done;
};

const WHOLE = new Set([
  "BIGINT",
  "INT",
  "INTEGER",
  "MEDIUMINT",
  "SMALLINT",
  "TINYINT",
]);

const CHARACTERS = new Set(["CHAR", "VARCHAR"]);
const LONG_TEXT = new Set(["LONGTEXT", "MEDIUMTEXT", "TEXT", "TINYTEXT"]);

/** Words that start a table constraint, where a column would start with its name. */
const CONSTRAINTS = new Set([
  "CHECK",
  "CONSTRAINT",
  "FOREIGN",
  "PRIMARY",
  "UNIQUE",
]);

/** Index lists inside CREATE TABLE. They change speed, not results. */
const INDEXES = new Set(["FULLTEXT", "INDEX", "KEY"]);

/**
 * The type of a column with the limits MySQL enforces and SQLite does not:
 * length, kind of value, listed values and real dates.
 */
const columnType = (
  name: string,
  type: string,
  size: readonly Token[],
  serial: boolean
): readonly Token[] => {
  if (WHOLE.has(type)) {
    return raw(
      serial ? "INTEGER" : `INT CHECK (typeof(${name}) IN ('integer', 'null'))`
    );
  }

  if (CHARACTERS.has(type)) {
    const length = size.length === 0 ? "1" : textOf(size);

    return raw(
      `${type}(${length}) COLLATE NOCASE CHECK (length(${name}) <= ${length})`
    );
  }

  if (LONG_TEXT.has(type)) {
    return raw("TEXT COLLATE NOCASE");
  }

  if (type === "ENUM") {
    return raw(`TEXT COLLATE NOCASE CHECK (${name} IN (${textOf(size)}))`);
  }

  if (type === "DATE") {
    return raw(`DATE CHECK (date(${name}) IS ${name})`);
  }

  if (type === "DECIMAL" || type === "NUMERIC" || type === "FLOAT") {
    return raw(
      `${type}${size.length === 0 ? "" : `(${textOf(size)})`} CHECK (typeof(${name}) <> 'text')`
    );
  }

  return raw(`${type}${size.length === 0 ? "" : `(${textOf(size)})`}`);
};

/** A column definition, with `keyed` when the table lists it in its primary key. */
const column = (tokens: readonly Token[], keyed: boolean): readonly Token[] => {
  const [name, type] = tokens;

  if (name === undefined || type === undefined || key(type) === "") {
    return tokens;
  }

  const sized = is(tokens[2], "(");
  const end = sized ? closing(tokens, 2) : 1;
  const size = sized ? tokens.slice(3, end) : [];
  const rest = tokens.slice(end + 1);
  const serial = rest.some((token) => key(token) === "AUTO_INCREMENT");

  const primary =
    keyed ||
    rest.some(
      (token, at) => key(token) === "PRIMARY" && key(rest[at + 1]) === "KEY"
    );

  const kept = rest.filter(
    (token) => key(token) !== "AUTO_INCREMENT" && key(token) !== "UNSIGNED"
  );

  return [
    name,
    ...columnType(name.text, key(type), size, serial),
    // SQLite lets a primary key be empty unless it is told otherwise.
    ...(primary && !serial ? raw("NOT NULL") : []),
    ...expressions(kept),
  ];
};

const plainName = (token: Token | undefined): string =>
  (token?.text ?? "").replaceAll("`", "").toLowerCase();

/** The columns a table constraint names as primary key. */
const primaryColumns = (
  parts: readonly (readonly Token[])[]
): ReadonlySet<string> => {
  const names = new Set<string>();

  for (const part of parts) {
    const at = part.findIndex((token) => key(token) === "PRIMARY");

    if (CONSTRAINTS.has(key(part[0])) && at !== -1 && is(part[at + 2], "(")) {
      for (const token of part.slice(at + 3, closing(part, at + 2))) {
        names.add(plainName(token));
      }
    }
  }

  return names;
};

const createTable = (tokens: readonly Token[]): readonly Token[] => {
  const open = tokens.findIndex((token) => is(token, "("));

  if (open === -1 || tokens.some((token) => key(token) === "SELECT")) {
    return expressions(tokens);
  }

  const end = closing(tokens, open);
  const parts = byCommas(tokens.slice(open + 1, end));
  const keyed = primaryColumns(parts);
  const body: Token[] = [];

  for (const part of parts) {
    const first = key(part[0]);

    // `key` may also name a column, so an index must look like one.
    const index = INDEXES.has(first) && (is(part[1], "(") || is(part[2], "("));

    if (!index || WHOLE.has(key(part[1])) || CHARACTERS.has(key(part[1]))) {
      if (body.length > 0) {
        body.push(symbol(","));
      }

      body.push(
        ...(CONSTRAINTS.has(first)
          ? expressions(part)
          : column(part, keyed.has(plainName(part[0]))))
      );
    }
  }

  // What follows the bracket, such as ENGINE=InnoDB, means nothing here.
  return [...tokens.slice(0, open + 1), ...body, symbol(")")];
};

const alterTable = (tokens: readonly Token[]): readonly Token[] => {
  const at = tokens.findIndex((token) => key(token) === "ADD");
  const first = at + (key(tokens[at + 1]) === "COLUMN" ? 2 : 1);

  if (at === -1 || CONSTRAINTS.has(key(tokens[first]))) {
    return tokens;
  }

  return [...tokens.slice(0, first), ...column(tokens.slice(first), false)];
};

/** Statements about users and the server. There is neither here, so they do nothing. */
const ADMINISTRATION = new Set(["FLUSH", "GRANT", "REVOKE", "SET", "USE"]);

const ADMINISTERED = new Set(["DATABASE", "SCHEMA", "USER"]);

/** One statement for SQLite, or undefined when there is nothing to run. */
const statement = (tokens: readonly Token[]): string | undefined => {
  const first = key(tokens[0]);
  const second = key(tokens[1]);

  if (
    tokens.length === 0 ||
    ADMINISTRATION.has(first) ||
    ((first === "CREATE" || first === "DROP") && ADMINISTERED.has(second))
  ) {
    return undefined;
  }

  if (first === "CREATE" && second === "TABLE") {
    return textOf(createTable(tokens));
  }

  if (first === "ALTER") {
    return textOf(alterTable(tokens));
  }

  if (first === "START") {
    return "BEGIN";
  }

  if (first === "TRUNCATE") {
    const table = tokens.slice(second === "TABLE" ? 2 : 1);

    return textOf([...raw("DELETE FROM"), ...table]);
  }

  return textOf(expressions(tokens));
};

/** Replaces a `DELIMITER //` block with plain semicolons. */
const withoutDelimiter = (sql: string): string => {
  const marker = /^[ \t]*DELIMITER[ \t]+(?<mark>\S+)[ \t]*$/imu.exec(sql)
    ?.groups?.mark;

  const lines = sql.replaceAll(/^[ \t]*DELIMITER[ \t]+\S+[ \t]*$/gimu, "");

  return marker === undefined || marker === ";"
    ? lines
    : lines.replaceAll(marker, ";");
};

/**
 * A MySQL script as the list of statements SQLite should run. The body of a
 * trigger holds semicolons of its own, so it ends at its END.
 */
export const toStatements = (sql: string): readonly string[] => {
  const statements: string[] = [];
  let current: Token[] = [];

  const close = () => {
    const translated = statement(current);

    if (translated !== undefined) {
      statements.push(translated);
    }

    current = [];
  };

  for (const token of tokensOf(withoutDelimiter(sql))) {
    const inTrigger =
      key(current[0]) === "CREATE" &&
      current.some((entry) => key(entry) === "TRIGGER") &&
      current.some((entry) => key(entry) === "BEGIN") &&
      key(current.at(-1)) !== "END";

    if (is(token, ";") && !inTrigger) {
      close();
    } else {
      current.push(token);
    }
  }

  close();

  return statements;
};
