/** Lower case, no accents, no punctuation, single spaces. Spelling slips of case or accent never fail an answer. */
export const normalizeText = (value: string): string =>
  value
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replaceAll(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim();
