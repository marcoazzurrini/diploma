const dayFormat = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "long",
  weekday: "long",
});

const shortDayFormat = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "long",
});

const levelFormat = new Intl.NumberFormat("it-IT", {
  maximumFractionDigits: 1,
});

/** "lunedì 12 gennaio" */
export const formatDay = (at: number): string => dayFormat.format(new Date(at));

/** "17 maggio", from a YYYY-MM-DD date. */
export const formatExamDay = (date: string): string =>
  shortDayFormat.format(new Date(`${date}T12:00:00.000Z`));

/** Minutes rounded up to a whole number, so a short task never shows as zero. */
export const formatMinutes = (minutes: number): string =>
  `${Math.max(1, Math.ceil(minutes))} min`;

/** A level from 0 to 10 with one decimal at most and an Italian comma. */
export const formatLevel = (rating: number): string =>
  levelFormat.format(rating);

export const formatPercent = (share: number): string =>
  `${Math.round(share * 100)}%`;
