import { useEffect, useRef, useState } from 'react';
import { face, ROWS, type CharKey } from './layout';
import Paper from './Paper';
import { KEY, SIZE, SPACE, SPOTS, WELL } from './picture';
import { useTypewriter } from './useTypewriter';
import carriage480 from '../../assets/contact/carriage-480.webp';
import carriage816 from '../../assets/contact/carriage-816.webp';
import carriage1224 from '../../assets/contact/carriage-1224.webp';
import carriage1632 from '../../assets/contact/carriage-1632.webp';
import body480 from '../../assets/contact/body-480.webp';
import body816 from '../../assets/contact/body-816.webp';
import body1224 from '../../assets/contact/body-1224.webp';
import body1632 from '../../assets/contact/body-1632.webp';
import keys from '../../assets/contact/keys.webp';
import blankKeys from '../../assets/contact/keys-blank.webp';
import './typewriter.css';
import './photo.css';

const CARRIAGE = [carriage480, carriage816, carriage1224, carriage1632];
const BODY = [body480, body816, body1224, body1632];

function Layer({ files: [w480, w816, w1224, w1632], className, onReady }: { files: string[]; className?: string; onReady: () => void }) {
  return (
    <img
      src={w816}
      srcSet={`${w480} 480w, ${w816} 816w, ${w1224} 1224w, ${w1632} 1632w`}
      sizes="(min-width: 640px) 560px, 100vw"
      width={SIZE.width}
      height={SIZE.height}
      alt=""
      loading="lazy"
      draggable={false}
      onLoad={onReady}
      onError={onReady}
      className={className}
    />
  );
}

type Spot = { id: string; at: [number, number]; width?: number; height?: number; letter?: string };

/**
 * The typewriter, from two photos (brand-source/typewriter.py), in two layers that together are the
 * picture: the carriage with its paper, and the body in front of it. The carriage slides with the
 * line being typed, left for English and right for Arabic, and comes back on a new line. Over the
 * body, a piece of the picture for each key goes down when pressed, and carries the Arabic letters.
 */
export default function PhotoTypewriter() {
  const tw = useTypewriter();
  const [x, setX] = useState(0.5);
  const slide = tw.active ? 0.5 - x : 0;
  const was = useRef(slide);
  const back = Math.abs(slide - was.current) > 0.15;
  useEffect(() => {
    was.current = slide;
  }, [slide]);

  // Nothing shows before both layers are there: no letters floating without their keys.
  const [layers, setLayers] = useState(0);
  const onReady = () => setLayers((n) => n + 1);

  // The keys' pictures are backgrounds, which load early whatever is on the screen: wait for it.
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: '800px' });
    observer.observe(tw.root.current!);
    return () => observer.disconnect();
  }, [tw.root]);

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
      <div className="ph-machine" data-ready={layers >= 2 || undefined} style={{ '--width': SIZE.width, '--height': SIZE.height } as React.CSSProperties}>
        <div className="ph-carriage" data-return={back || undefined} style={{ '--slide': slide } as React.CSSProperties}>
          <Layer files={CARRIAGE} onReady={onReady} />
          <Paper tw={tw} onType={(t) => setX(t.x)} className="ph-paper" />
        </div>
        <Layer files={BODY} className="ph-body" onReady={onReady} />
        <div
          className="ph-keys"
          dir="ltr"
          aria-hidden="true"
          style={
            {
              '--keys': near ? `url(${keys})` : 'none',
              '--blank': near ? `url(${blankKeys})` : 'none',
              '--well-x': WELL.x,
              '--well-y': WELL.y,
              '--well-w': WELL.width,
            } as React.CSSProperties
          }
        >
          {spots.map(({ id, at: [cx, cy], width = KEY, height = KEY, letter }, i) => (
            <button
              key={i}
              {...tw.key(id)}
              className="ph-key"
              style={{ '--x': cx - width / 2, '--y': cy - height / 2, '--w': width, '--h': height } as React.CSSProperties}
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
