import React from 'react';
import { bidi } from '../../lib/bidi';
import { LED_WORDS } from './ledWords';

// One dot every 0.08em: 14 rows make the word about as tall as the text around it.
const PITCH = 0.08;

/**
 * A word drawn as LED dots in the accent color. Screen readers get the real word.
 * Without a bitmap for the word, it falls back to plain text in the same color.
 * The dots light up from the start of the word (right to left) when the page opens.
 */
export default function LedWord({ word, delay = 0 }: { word: string; delay?: number }) {
  const led = LED_WORDS[word];
  if (!led) return <span className="text-accent-text">{bidi(word)}</span>;

  const dots: React.ReactNode[] = [];
  led.grid.forEach((line, y) => {
    for (let x = 0; x < led.cols; x++) {
      if (line[x] !== '1') continue;
      dots.push(
        <circle
          key={`${x}-${y}`}
          className="led-dot"
          cx={x + 0.5}
          cy={y + 0.5}
          r={0.38}
          style={{ '--delay': `${delay + (led.cols - x) * 0.012}s` } as React.CSSProperties}
        />,
      );
    }
  });

  return (
    <span
      role="img"
      aria-label={word}
      className="inline-block text-accent-text"
      style={{
        width: `${led.cols * PITCH}em`,
        height: `${led.rows * PITCH}em`,
        verticalAlign: `${-(led.rows - led.baselineRow) * PITCH}em`,
      }}
    >
      <svg viewBox={`0 0 ${led.cols} ${led.rows}`} className="block size-full overflow-visible" fill="currentColor" aria-hidden="true">
        {dots}
      </svg>
    </span>
  );
}
