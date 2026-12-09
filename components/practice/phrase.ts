/** A piece of the phrase: plain text or the index of a gap. */
export type Piece = { text: string } | { gap: number };

/**
 * Splits a phrase template into word-sized units for a wrapping row. Pieces with no space between them stay
 * in one unit, so an adjective and its ending gap ("alt" + "en") never wrap apart.
 */
export const phraseUnits = (template: string[]): Piece[][] => {
  const units: Piece[][] = [];
  let unit: Piece[] = [];
  const flush = () => {
    if (unit.length) units.push(unit);
    unit = [];
  };

  template.forEach((segment, i) => {
    segment.split(' ').forEach((word, j) => {
      if (j > 0) flush();
      if (word) unit.push({ text: word });
    });
    if (i < template.length - 1) unit.push({ gap: i });
  });
  flush();
  return units;
};

/** Ending options are shown as "-en" in the grid but fill the phrase as "en". */
export const slotText = (value: string, inPhrase: boolean) =>
  inPhrase ? value.replace(/^-/, '') : value;

/** The phrase with every gap filled by its answer, e.g. "mit dem alten Mann". */
export const filledPhrase = (template: string[], answers: string[]) =>
  template.map((t, i) => t + (i < answers.length ? slotText(answers[i], true) : '')).join('');
