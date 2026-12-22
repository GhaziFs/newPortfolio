/** Letters per second: quick enough that nobody waits to read. */
const SPEED = 85;

/** One typed letter: what is shown of its block once it is there. */
type Step = { el: HTMLElement; clip: string };

/**
 * Types the blocks marked data-type, one after the other. The text itself is never touched or cut
 * into letters, which would break how Arabic joins: it is all on the paper from the start, behind a
 * clip that opens letter by letter along each line, right to left. So the layout never moves, and
 * screen readers get the whole text at once. Returns a function that shows everything and stops.
 */
export function typeOn(paper: HTMLElement): () => void {
  const blocks = [...paper.querySelectorAll<HTMLElement>('[data-type]')];
  let frame = 0;
  let stopped = false;
  const finish = () => {
    stopped = true;
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', finish);
    blocks.forEach((el) => (el.style.clipPath = 'none'));
  };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finish();
    return finish;
  }
  // The lines were measured for this width only.
  window.addEventListener('resize', finish);

  // Measured with the typewriter's own font, or the letters would be somewhere else.
  void document.fonts.ready.then(() => {
    if (stopped) return;
    const steps = blocks.flatMap(measure);
    const start = performance.now();
    let shown = -1;
    const tick = (now: number) => {
      const next = Math.min(steps.length - 1, Math.floor(((now - start) / 1000) * SPEED));
      for (; shown < next; shown++) {
        const { el, clip } = steps[shown + 1];
        // Only the last step of a block, or of this frame, is ever seen.
        if (shown + 1 === next || steps[shown + 2].el !== el) el.style.clipPath = clip;
      }
      if (shown === steps.length - 1) finish();
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  });
  return finish;
}

/** Where each letter ends, in the block's own px. offsetWidth and the unrotated copy of the rects
 *  are used, because the paper is tilted: the tilt is taken off while measuring. */
function measure(el: HTMLElement): Step[] {
  const paper = el.closest<HTMLElement>('[data-paper]')!;
  paper.style.rotate = 'none';
  const box = el.getBoundingClientRect();
  const steps: Step[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let top = 0;
  let bottom = 0;
  let edge = box.width;
  while (walker.nextNode()) {
    const text = walker.currentNode as Text;
    for (let i = 0; i < text.length; i++) {
      range.setStart(text, i);
      range.setEnd(text, i + 1);
      const r = range.getBoundingClientRect();
      if (!r.width) continue;
      const middle = (r.top + r.bottom) / 2 - box.top;
      if (middle > bottom) {
        // A new line. Lines are as tall as the line height, whatever the letters are.
        const line = parseFloat(getComputedStyle(el).lineHeight);
        top = Math.floor(middle / line) * line;
        bottom = top + line;
        edge = box.width;
      }
      edge = Math.min(edge, r.left - box.left);
      // Every line above, and this one from the right edge up to the letter. 9px more outside the
      // block for marks and tails that reach over it.
      const x = edge.toFixed(1);
      steps.push({ el, clip: `polygon(-9px -9px, calc(100% + 9px) -9px, calc(100% + 9px) ${bottom}px, ${x}px ${bottom}px, ${x}px ${top}px, -9px ${top}px)` });
    }
  }
  paper.style.rotate = '';
  return steps;
}
