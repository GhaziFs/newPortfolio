// LED dot bitmaps for words in the headline, drawn by hand like a dot-matrix sign: strokes one dot
// thick, joined on the baseline, each letter keeping what tells it apart (the three dots of ش, the
// V and single dot of medial غ). Made by hand because a word sampled from the font at this few
// rows breaks its letters apart, and more rows make the dots too small to read on a phone.
// The dev page dev/led/ can still sample a word from the font as a starting point.
// Rows run top to bottom, columns left to right as seen on screen. '#' is a dot.
export type LedBitmap = {
  grid: string[];
  /** Rows from the top to the text baseline (the bottom edge of the baseline row of dots). */
  baselineRow: number;
};

export const LED_WORDS: Record<string, LedBitmap> = {
  // ف · و · غ · ش, left to right. Baseline on row 7; و's tail drops below it.
  شغوف: {
    grid: [
      '........................#..',
      '.....#...........#.........',
      '.......................#.#.',
      '.....##....##..#...#.......',
      '....#..#..#..#..#.#...#.#.#',
      '#...#..#..#..#...#....#.#.#',
      '.#######...################',
      '............#..............',
      '..........##...............',
    ],
    baselineRow: 7,
  },
};
