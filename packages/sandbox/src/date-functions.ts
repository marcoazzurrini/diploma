import type { SqlValue } from "sql.js";

/**
 * The day every exercise takes place: the first written test. A fixed day
 * keeps the result of a query on "last month" the same whenever it is run.
 */
export const TODAY = "2027-06-16";

const NOW = `${TODAY} 09:00:00`;

const DAY = 86_400_000;

/** A MySQL date or datetime as a moment, or undefined when it is not one. */
const moment = (value: SqlValue): Date | undefined => {
  const parsed = new Date(
    `${String(value).replace(" ", "T")}${String(value).length > 10 ? "Z" : "T00:00:00Z"}`
  );

  return value === null || Number.isNaN(parsed.getTime()) ? undefined : parsed;
};

/** Writes a moment back in the form the first argument had. */
const written = (value: Date, like: SqlValue): string => {
  const iso = value.toISOString();

  return String(like).length > 10
    ? iso.slice(0, 19).replace("T", " ")
    : iso.slice(0, 10);
};

const part =
  (read: (value: Date) => number) =>
  (value: SqlValue): SqlValue => {
    const parsed = moment(value);

    return parsed === undefined ? null : read(parsed);
  };

/** Adds whole months and keeps the last day of a shorter month. */
const addMonths = (value: Date, months: number): Date => {
  const moved = new Date(value);
  const day = value.getUTCDate();
  moved.setUTCDate(1);
  moved.setUTCMonth(moved.getUTCMonth() + months);

  const last = new Date(
    Date.UTC(moved.getUTCFullYear(), moved.getUTCMonth() + 1, 0)
  ).getUTCDate();

  moved.setUTCDate(Math.min(day, last));

  return moved;
};

const MONTHS_IN = new Map([
  ["MONTH", 1],
  ["QUARTER", 3],
  ["YEAR", 12],
]);

const MILLISECONDS_IN = new Map([
  ["DAY", DAY],
  ["HOUR", 3_600_000],
  ["MINUTE", 60_000],
  ["SECOND", 1000],
  ["WEEK", 7 * DAY],
]);

const shift =
  (direction: 1 | -1) =>
  (value: SqlValue, amount: SqlValue, unit: SqlValue): SqlValue => {
    const start = moment(value);
    const months = MONTHS_IN.get(String(unit));

    if (start === undefined) {
      return null;
    }

    const steps = direction * Number(amount);

    return written(
      months === undefined
        ? new Date(
            start.getTime() + steps * (MILLISECONDS_IN.get(String(unit)) ?? DAY)
          )
        : addMonths(start, steps * months),
      value
    );
  };

/** Whole months from one moment to a later one. */
const monthsBetween = (from: Date, to: Date): number => {
  const months =
    (to.getUTCFullYear() - from.getUTCFullYear()) * 12 +
    to.getUTCMonth() -
    from.getUTCMonth();

  return addMonths(from, months) > to ? months - 1 : months;
};

/** The MySQL functions on dates and text that SQLite does not have. */
export const dateFunctions = {
  CURDATE: (): SqlValue => TODAY,
  DATEDIFF: (end: SqlValue, start: SqlValue): SqlValue => {
    const last = moment(end);
    const first = moment(start);

    return last === undefined || first === undefined
      ? null
      : Math.floor(last.getTime() / DAY) - Math.floor(first.getTime() / DAY);
  },
  DATE_ADD: shift(1),
  DATE_SUB: shift(-1),
  DAY: part((value) => value.getUTCDate()),
  DAYOFWEEK: part((value) => value.getUTCDay() + 1),
  HOUR: part((value) => value.getUTCHours()),
  MINUTE: part((value) => value.getUTCMinutes()),
  MONTH: part((value) => value.getUTCMonth() + 1),
  NOW: (): SqlValue => NOW,
  TIMESTAMPDIFF: (unit: SqlValue, start: SqlValue, end: SqlValue): SqlValue => {
    const from = moment(start);
    const to = moment(end);
    const months = MONTHS_IN.get(String(unit));

    if (from === undefined || to === undefined) {
      return null;
    }

    if (months !== undefined) {
      return from <= to
        ? Math.trunc(monthsBetween(from, to) / months)
        : -Math.trunc(monthsBetween(to, from) / months);
    }

    return Math.trunc(
      (to.getTime() - from.getTime()) /
        (MILLISECONDS_IN.get(String(unit)) ?? DAY)
    );
  },
  YEAR: part((value) => value.getUTCFullYear()),
};
