// LED dot bitmaps for words set in Readex Pro Bold, made with the dev page dev/led/
// (http://localhost:3000/dev/led/?word=...&rows=14). The browser shapes the Arabic, so the letters
// stay joined; each grid cell becomes a dot when enough of it is covered by ink.
// Rows run top to bottom, columns left to right as seen on screen.
export type LedBitmap = {
  rows: number;
  cols: number;
  grid: string[];
  /** Row where the text baseline falls, to line the dots up with the words around them. */
  baselineRow: number;
};

export const LED_WORDS: Record<string, LedBitmap> = {
  شغوف: {
    rows: 14,
    cols: 40,
    baselineRow: 11.14,
    grid: [
      '0000000001100000000000000000000000000000',
      '0000000001100000000000000000000000000000',
      '0000000000000000000000001100000000110000',
      '0000000000000000000000001100000000110000',
      '0000000011110000000000000000000001111000',
      '0000000111111000000000011110000001011000',
      '1100000110011001111000111111000000000110',
      '1100000111111001111100110111001101110111',
      '1100000011111011101100110111001101100011',
      '1111111111111001111111111111111111111111',
      '0111111111111001111111111111111111111110',
      '0000000000000000011100000000000000000000',
      '0000000000000011111000000000000000000000',
      '0000000000000011110000000000000000000000',
    ],
  },
};
