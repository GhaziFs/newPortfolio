import { face, ROWS, type CharKey } from '../../src/components/typewriter/layout';
import Paper from '../../src/components/typewriter/Paper';
import { useTypewriter } from '../../src/components/typewriter/useTypewriter';
import '../../src/components/typewriter/typewriter.css';
import { KEY, SIZE, SPACE, SPOTS, WELL } from './composite';
import './photo.css';

// Made by compose.py from the two photos. The folder is outside git, so these are plain addresses:
// without it the page still builds and types, with no picture.
const REF = '/dev/contact-lab/ref';
const photo = (width: number) => `${REF}/typewriter-${width}.webp`;

type Spot = { id: string; at: [number, number]; width?: number; height?: number; letter?: string };

/**
 * The typewriter as one picture (compose.py), with only this over it: the text on its paper, a
 * piece of the picture for each key, to go down when pressed, and the Arabic letters, on the same
 * keys without their print.
 */
export default function PhotoTypewriter() {
  const tw = useTypewriter();

  /** What to write over a key, or nothing where the photo's own print is right. */
  const letter = (k: CharKey) => {
    if (/^d\d$/.test(k.id) || (tw.lang === 'en' && k.id !== 'minus' && k.id !== 'at')) return undefined;
    return face(k, tw.lang, tw.shift);
  };
  const spots: Spot[] = [
    ...ROWS.flat().map((k) => ({ id: k.id, at: SPOTS[k.id], letter: letter(k) })),
    { id: 'lang', at: SPOTS.lang, letter: tw.lang === 'ar' ? 'EN' : 'ع' },
    { id: 'shift', at: SPOTS.shift },
    { id: 'shift', at: SPOTS.shift2 },
    { id: 'enter', at: SPOTS.enter },
    { id: 'back', at: SPOTS.back },
    { id: 'space', at: [SPACE.x, SPACE.y], width: SPACE.width, height: SPACE.height },
  ];

  return (
    <div className="ph" ref={tw.root}>
      <div className="ph-machine" style={{ '--width': SIZE.width, '--height': SIZE.height } as React.CSSProperties}>
        <img
          src={photo(816)}
          srcSet={`${photo(480)} 480w, ${photo(816)} 816w, ${photo(1632)} 1632w`}
          sizes="(min-width: 640px) 560px, 100vw"
          width={SIZE.width}
          height={SIZE.height}
          alt=""
          draggable={false}
        />
        <Paper tw={tw} className="ph-paper" />
        <div
          className="ph-keys"
          dir="ltr"
          aria-hidden="true"
          style={{ '--keys': `url(${REF}/keys.webp)`, '--blank': `url(${REF}/keys-blank.webp)`, '--well-x': WELL.x, '--well-y': WELL.y, '--well-w': WELL.width } as React.CSSProperties}
        >
          {spots.map(({ id, at: [x, y], width = KEY, height = KEY, letter }, i) => (
            <button
              key={i}
              {...tw.key(id)}
              className="ph-key"
              style={{ '--x': x - width / 2, '--y': y - height / 2, '--w': width, '--h': height } as React.CSSProperties}
            >
              <span className="ph-cap" data-blank={letter !== undefined || undefined}>
                {letter}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
