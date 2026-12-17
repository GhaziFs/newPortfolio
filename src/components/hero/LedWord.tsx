import React from 'react';
import { bidi } from '../../lib/bidi';
import { LED_WORDS } from './ledWords';

// One dot every 0.13em: the 9-row bitmap stands about as tall as the text around it. The dots
// nearly touch, so the strokes weigh about as much as the bold text beside them.
const PITCH = 0.13;
const RADIUS = 0.46;

type Props = {
  word: string;
  /** When the dots start lighting up, in seconds. */
  delay?: number;
  /**
   * 'dots': the word stays in LED dots.
   * 'settle': the dots light up as an entrance, then give way to the word as plain text.
   */
  mode?: 'dots' | 'settle';
};

function Dots({ grid, delay }: { grid: string[]; delay: number }) {
  const cols = grid[0].length;
  return (
    <svg viewBox={`0 0 ${cols} ${grid.length}`} className="block size-full overflow-visible" fill="currentColor" aria-hidden="true">
      {grid.flatMap((line, y) =>
        [...line].map((cell, x) =>
          cell === '#' ? (
            <circle
              key={`${x}-${y}`}
              className="led-dot"
              cx={x + 0.5}
              cy={y + 0.5}
              r={RADIUS}
              // Lights up from the start of the word: right to left.
              style={{ '--delay': `${delay + (cols - x) * 0.018}s` } as React.CSSProperties}
            />
          ) : null,
        ),
      )}
    </svg>
  );
}

/**
 * A word in the accent color, drawn as LED dots. Screen readers always get the real word.
 * Without a bitmap for the word, it is plain text in the same color.
 */
export default function LedWord({ word, delay = 0, mode = 'dots' }: Props) {
  const led = LED_WORDS[word];
  if (!led) return <span className="text-accent-text">{bidi(word)}</span>;
  const rows = led.grid.length;
  const cols = led.grid[0].length;

  if (mode === 'settle') {
    // The text sets the size; the dots cover it, scaled to its width, and fade once lit.
    const settle = delay + cols * 0.018 + 0.5;
    return (
      <span className="relative inline-block text-accent-text" style={{ '--settle': `${settle}s` } as React.CSSProperties}>
        <span className="led-settle-text">{bidi(word)}</span>
        <span
          aria-hidden="true"
          className="led-settle-dots absolute inset-x-0 top-1/2 -translate-y-[45%]"
          style={{ aspectRatio: `${cols} / ${rows}` }}
        >
          <Dots grid={led.grid} delay={delay} />
        </span>
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label={word}
      className="inline-block text-accent-text"
      style={{
        width: `${cols * PITCH}em`,
        height: `${rows * PITCH}em`,
        verticalAlign: `${-(rows - led.baselineRow) * PITCH}em`,
      }}
    >
      <Dots grid={led.grid} delay={delay} />
    </span>
  );
}
