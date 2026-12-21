import { SIZE } from './picture';

// The sheet in the picture, in the photo's px: its left edge, top, width and bottom.
const SHEET = { x: 158, y: 74, width: 494, bottom: 866 };
const PULL = 170; // up, until its bottom is clear of the roller
const THIRD = (SHEET.bottom - SHEET.y) / 3;

const DOWN = 'cubic-bezier(0.45, 0, 0.25, 1)';

/** A third of the sheet, with its plain back, for folding. */
function panel(sheet: HTMLElement, i: number, u: number) {
  const el = document.createElement('div');
  el.className = 'ph-fold-panel';
  const front = document.createElement('div');
  front.className = 'ph-fold-front';
  const copy = sheet.cloneNode(true) as HTMLElement;
  copy.style.cssText = `position:absolute;inset:auto;opacity:1;width:${SIZE.width * u}px;height:${SIZE.height * u}px;left:${-SHEET.x * u}px;top:${-(SHEET.y + i * THIRD) * u}px`;
  // Only its look: no second form on the page.
  copy.querySelectorAll('input, textarea, .tw-caret').forEach((e) => e.remove());
  copy.querySelectorAll('button').forEach((e) => (e.tabIndex = -1));
  copy.querySelectorAll('[id], [role], label').forEach((e) => ['id', 'role', 'for'].forEach((a) => e.removeAttribute(a)));
  front.append(copy);
  const back = document.createElement('div');
  back.className = 'ph-fold-back';
  el.append(front, back);
  el.style.cssText = `top:${i * THIRD * u}px;height:${THIRD * u}px;transform-origin:${i === 0 ? 'bottom' : 'top'}`;
  return el;
}

/** Pulls the sheet out of the machine, folds it in three like a letter, and sends it off upward.
 *  `stage` is an empty layer over the machine; the sheet itself is left hidden. */
export async function takeOut(sheet: HTMLElement, stage: HTMLElement) {
  const u = stage.offsetWidth / SIZE.width;
  await sheet.animate([{ transform: 'none' }, { transform: `translateY(${-PULL * u}px)` }], { duration: 700, easing: DOWN, fill: 'forwards' }).finished;

  const letter = document.createElement('div');
  letter.className = 'ph-fold';
  letter.style.cssText = `left:${SHEET.x * u}px;top:${(SHEET.y - PULL) * u}px;width:${SHEET.width * u}px;height:${THIRD * 3 * u}px`;
  const [top, middle, bottom] = [0, 1, 2].map((i) => panel(sheet, i, u));
  letter.append(middle, bottom, top);
  stage.append(letter);
  sheet.style.opacity = '0';
  try {
    const fold = { duration: 420, easing: DOWN, fill: 'forwards' as const };
    await bottom.animate([{ transform: 'rotateX(0deg)' }, { transform: 'translateZ(1px) rotateX(179.9deg)' }], fold).finished;
    await top.animate([{ transform: 'rotateX(0deg)' }, { transform: 'translateZ(2px) rotateX(-179.9deg)' }], fold).finished;
    await letter.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: `translateY(${-60 * u}px) scale(0.9)`, opacity: 1, offset: 0.45 },
        { transform: `translateY(${-300 * u}px) scale(0.75)`, opacity: 0 },
      ],
      { duration: 620, delay: 120, easing: 'ease-in', fill: 'forwards' },
    ).finished;
  } finally {
    letter.remove();
  }
}

/** Rolls a new sheet in, from under the roller up to its place. */
export async function feedIn(sheet: HTMLElement, stage: HTMLElement) {
  const u = stage.offsetWidth / SIZE.width;
  sheet.getAnimations().forEach((a) => a.cancel());
  sheet.style.opacity = '';
  await sheet.animate([{ transform: `translateY(${(SHEET.bottom - SHEET.y) * u}px)` }, { transform: 'none' }], { duration: 850, easing: 'cubic-bezier(0.3, 0.1, 0.3, 1)' }).finished;
}
