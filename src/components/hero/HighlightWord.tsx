import { bidi } from '../../lib/bidi';

/**
 * The page's one highlighted phrase, as a sticker: ink letters on an accent label, tilted like
 * Ghazi's sticker beside it. Shorter than its line, so the lines around it keep their spacing.
 */
export default function HighlightWord({ word }: { word: string }) {
  return (
    <span className="mx-[0.06em] inline-block whitespace-nowrap -rotate-2 rounded-[0.12em] bg-accent px-[0.2em] leading-[1.15] font-medium text-on-accent">
      {bidi(word)}
    </span>
  );
}
