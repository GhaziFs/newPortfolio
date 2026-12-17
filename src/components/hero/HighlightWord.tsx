import { bidi } from '../../lib/bidi';

/**
 * The headline's one highlighted word, as a sticker: ink letters on an accent label, tilted like
 * Ghazi's sticker beside it. It adds about 0.6em to its line, so the headline is sized for that.
 */
export default function HighlightWord({ word }: { word: string }) {
  return (
    <span className="mx-[0.06em] inline-block -rotate-2 rounded-[0.12em] bg-accent px-[0.2em] leading-[1.15] text-on-accent">
      {bidi(word)}
    </span>
  );
}
