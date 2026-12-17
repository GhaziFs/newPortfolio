import React from 'react';
import { bidi } from '../../lib/bidi';
import LedWord from './LedWord';

// UNDER REVIEW: ways to set the one highlighted word in the headline. Compare them in development
// with ?word=label|print|underline|plain|led. Keep one once Ghazi picks, and delete the rest.
export type AccentStyle = 'label' | 'print' | 'underline' | 'plain' | 'led';

/** The headline's highlighted word, in one of the styles under review. Always real text. */
export default function AccentWord({ word, style }: { word: string; style: AccentStyle }) {
  switch (style) {
    // On an accent label, tilted like the sticker beside it.
    case 'label':
      return (
        <span className="mx-[0.06em] inline-block -rotate-2 rounded-[0.12em] bg-accent px-[0.2em] leading-[1.15] text-on-accent">
          {bidi(word)}
        </span>
      );
    // Accent letters over an offset copy of themselves in ink halftone, like a misprint.
    case 'print':
      return (
        <span className="word-print text-accent-text" data-text={word}>
          {bidi(word)}
        </span>
      );
    // Ink letters on a thick accent underline.
    case 'underline':
      return (
        <span className="underline decoration-accent decoration-[0.12em] underline-offset-[0.12em] [text-decoration-skip-ink:none]">
          {bidi(word)}
        </span>
      );
    case 'plain':
      return <span className="text-accent-text">{bidi(word)}</span>;
    default:
      return <LedWord word={word} delay={0.55} />;
  }
}
