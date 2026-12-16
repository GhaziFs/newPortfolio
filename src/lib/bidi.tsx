import React from 'react';

// A run of Latin words, numbers and the symbols inside them ("React", "UI/UX", "To-Do-List",
// "2026", "React Figma"). Words separated by spaces stay in one run, so their order is kept.
const LATIN_RUN = /[A-Za-z0-9](?:[A-Za-z0-9.\-/+@#&_']*[A-Za-z0-9])?(?: +[A-Za-z0-9](?:[A-Za-z0-9.\-/+@#&_']*[A-Za-z0-9])?)*/g;
const ARABIC_LETTER = /[ؠ-يٮ-ۓۺ-ۿ]/;

/**
 * Renders mixed Arabic and Latin text safely in RTL:
 * - each Latin or number run goes in <bdi>, so it cannot reorder the words around it;
 * - when it touches an Arabic letter ("وFigma", "و2026"), a small margin separates them,
 *   because Meral's "و" looks like a "g" when glued to a Latin word. A margin, not a space
 *   character: Meral has no thin space glyph, and a space would let the line break there.
 *   The wrapper span inherits the page direction, so its logical margins face the right side.
 * Use it for every content string rendered as text. Attributes (alt, aria-label) take plain strings.
 */
export function bidi(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(LATIN_RUN)) {
    const start = match.index;
    const end = start + match[0].length;
    if (start > last) parts.push(text.slice(last, start));
    const gap = [
      ARABIC_LETTER.test(text[start - 1] ?? '') && 'ms-[0.2em]',
      ARABIC_LETTER.test(text[end] ?? '') && 'me-[0.2em]',
    ].filter(Boolean).join(' ');
    parts.push(
      gap ? <span key={start} className={gap}><bdi>{match[0]}</bdi></span> : <bdi key={start}>{match[0]}</bdi>,
    );
    last = end;
  }
  if (last === 0) return text;
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}
