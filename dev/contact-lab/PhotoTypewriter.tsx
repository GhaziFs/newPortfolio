import { useState } from 'react';
import { face, ROWS, type CharKey } from '../../src/components/typewriter/layout';
import Paper from '../../src/components/typewriter/Paper';
import { useTypewriter } from '../../src/components/typewriter/useTypewriter';
import '../../src/components/typewriter/typewriter.css';
import './photo.css';

// The photos live in ref/, which git ignores, so they are plain addresses: without the folder this
// page still builds and types, with empty pictures. Run prepare_ref.py to make them.
const TYPEWRITER = '/dev/contact-lab/ref/typewriter.png'; // 736 x 1110
const KEYBOARD = '/dev/contact-lab/ref/keyboard.png'; // 736 x 414

/** What CSS filters can do to the photo's colors. A filter shifts everything in it, brass included. */
export const TINTS = {
  original: { name: 'الأصلي', filter: 'none' },
  ink: { name: 'أسود', filter: 'grayscale(0.92) brightness(0.62) contrast(1.15)' },
  signal: { name: 'برتقالي', filter: 'hue-rotate(-62deg) saturate(3.4) brightness(1.12)' },
  blue: { name: 'أزرق', filter: 'hue-rotate(120deg) saturate(1.5)' },
};
export type Tint = keyof typeof TINTS;

// Where each key is in the keyboard photo: the row's middle, then each key's.
const PLACES: { y: number; x: number[] }[] = [
  { y: 91, x: [24, 83, 141, 199, 258, 317, 378, 437, 497, 556, 613, 667, 718] },
  { y: 160, x: [58, 117, 176, 235, 293, 352, 411, 470, 528, 583, 637, 690] },
  { y: 228, x: [62, 121, 182, 243, 305, 366, 424, 484, 543, 602, 657] },
  { y: 297, x: [96, 157, 217, 279, 339, 400, 461, 521, 580, 640] },
];

/** `from` is the key it copies, for a key the photo does not have in that place. */
type Spot = { id: string; x: number; y: number; w?: number; h?: number; from?: [number, number]; cover?: React.ReactNode; small?: boolean };

/** One key of the photo: a piece of the same photo that can go down, with a cover for other letters. */
function PhotoKey({ spot, press }: { spot: Spot; press: ReturnType<ReturnType<typeof useTypewriter>['key']> }) {
  const { x, y, w = 58, h = 58, from = [x, y], cover, small } = spot;
  return (
    <button
      {...press}
      className="ph-key"
      style={{ '--x': x - w / 2, '--y': y - h / 2, '--w': w, '--h': h, '--from-x': from[0] - w / 2, '--from-y': from[1] - h / 2 } as React.CSSProperties}
    >
      <span className="ph-cap" style={{ backgroundImage: `url(${KEYBOARD})` }}>
        {cover !== undefined && <span className={`ph-cover ${small ? 'ph-cover-small' : ''}`}>{cover}</span>}
      </span>
    </button>
  );
}

/**
 * The typewriter from the two reference photos. The first is split in two layers, the carriage with
 * its paper and the body, so the carriage can slide behind the body. The second stands in for its
 * keys, which the photo cuts off.
 */
export default function PhotoTypewriter({ tint }: { tint: Tint }) {
  const tw = useTypewriter();
  const [x, setX] = useState(0.5);
  const arabic = tw.lang === 'ar';

  const cover = (k: CharKey): React.ReactNode => {
    // The photo's own print is right for English and for the digits.
    if (/^d\d$/.test(k.id) || (!arabic && k.id !== 'minus' && k.id !== 'at')) return undefined;
    return face(k, tw.lang, tw.shift);
  };
  const spots: Spot[] = [
    ...ROWS.flatMap((row, r) => row.map((k, i) => ({ id: k.id, x: PLACES[r].x[i], y: PLACES[r].y, cover: cover(k) }))),
    // The photo cuts Tab, Caps and Backspace at its edges, so the two we need stand by the space bar.
    { id: 'lang', x: 46, y: 372, from: [96, 297], cover: arabic ? 'EN' : 'ع', small: true },
    { id: 'back', x: 692, y: 372, from: [96, 297], cover: '⌫', small: true },
    { id: 'back', x: 742, y: 160 },
    { id: 'enter', x: 726, y: 228, w: 68, h: 64, cover: '↵' },
    { id: 'shift', x: 10, y: 298, w: 68, h: 66, cover: '⇧' },
    { id: 'shift', x: 727, y: 298, w: 68, h: 66 },
    { id: 'space', x: 370, y: 357, w: 516, h: 46 },
  ];
  const photo = { backgroundImage: `url(${TYPEWRITER})` };

  return (
    <div className="ph" ref={tw.root} style={{ '--tint': TINTS[tint].filter } as React.CSSProperties}>
      <div className="ph-machine" style={{ '--slide': 0.5 - x } as React.CSSProperties}>
        <div className="ph-well" />
        <div className="ph-back" />
        <div className="ph-carriage">
          <div className="ph-photo ph-carriage-photo" style={photo} />
          <div className="ph-photo ph-paper-photo" style={photo} />
          <Paper tw={tw} onType={(t) => setX(t.x)} className="ph-paper" />
        </div>
        <div className="ph-photo ph-body-photo" style={photo} />
        <div className="ph-board" dir="ltr" aria-hidden="true">
          <div className="ph-keys" style={{ backgroundImage: `url(${KEYBOARD})` }}>
            {spots.map((spot, i) => (
              <PhotoKey key={i} spot={spot} press={tw.key(spot.id)} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
