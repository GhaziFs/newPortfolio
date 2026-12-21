import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { content } from '../../content';
import { bidi } from '../../lib/bidi';
import { sendMessage } from '../../lib/sendMessage';
import { face, ROWS, type CharKey } from './layout';
import Paper from './Paper';
import { KEY, SIZE, SPACE, SPOTS, WELL } from './picture';
import { play, playKey, setSound, soundIsOn } from './sound';
import { feedIn, takeOut } from './takeOut';
import { FIELDS, useTypewriter, type Field } from './useTypewriter';
import frame480 from '../../assets/contact/frame-480.webp';
import frame816 from '../../assets/contact/frame-816.webp';
import frame1224 from '../../assets/contact/frame-1224.webp';
import frame1632 from '../../assets/contact/frame-1632.webp';
import sheet480 from '../../assets/contact/sheet-480.webp';
import sheet816 from '../../assets/contact/sheet-816.webp';
import sheet1224 from '../../assets/contact/sheet-1224.webp';
import sheet1632 from '../../assets/contact/sheet-1632.webp';
import bail480 from '../../assets/contact/bail-480.webp';
import bail816 from '../../assets/contact/bail-816.webp';
import bail1224 from '../../assets/contact/bail-1224.webp';
import bail1632 from '../../assets/contact/bail-1632.webp';
import body480 from '../../assets/contact/body-480.webp';
import body816 from '../../assets/contact/body-816.webp';
import body1224 from '../../assets/contact/body-1224.webp';
import body1632 from '../../assets/contact/body-1632.webp';
import keys from '../../assets/contact/keys.webp';
import blankKeys from '../../assets/contact/keys-blank.webp';
import './typewriter.css';
import './photo.css';

const FRAME = [frame480, frame816, frame1224, frame1632];
const SHEET = [sheet480, sheet816, sheet1224, sheet1632];
const BAIL = [bail480, bail816, bail1224, bail1632];
const BODY = [body480, body816, body1224, body1632];

const { form } = content.contact;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** How far along a line the bell rings, as on a machine: a few letters before its end. */
const BELL = 0.8;

type Errors = Partial<Record<Field | 'failed', string>>;

function check(values: Record<Field, string>): Errors {
  const errors: Errors = {};
  const email = values.email.trim();
  if (!values.name.trim()) errors.name = form.errors.name;
  if (!email) errors.email = form.errors.email;
  else if (!EMAIL.test(email)) errors.email = form.errors.emailFormat;
  if (!values.message.trim()) errors.message = form.errors.message;
  return errors;
}

function Layer({ files: [w480, w816, w1224, w1632], onReady }: { files: string[]; onReady: () => void }) {
  return (
    <img
      src={w816}
      srcSet={`${w480} 480w, ${w816} 816w, ${w1224} 1224w, ${w1632} 1632w`}
      sizes="(min-width: 540px) 500px, 100vw"
      width={SIZE.width}
      height={SIZE.height}
      alt=""
      loading="lazy"
      draggable={false}
      onLoad={onReady}
      onError={onReady}
    />
  );
}

const SoundIcon = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" />
    <path d={on ? 'M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11' : 'm16 9.5 5 5m0-5-5 5'} />
  </svg>
);

type Spot = { id: string; at: [number, number]; width?: number; height?: number; letter?: string };

/**
 * The typewriter, from two photos (brand-source/typewriter.py), in layers that together are the
 * picture. The carriage (its frame, the sheet and the bail over it) slides behind the body with the
 * line being typed, left for English and right for Arabic, and comes back on a new line. Over the
 * body, a piece of the picture for each key goes down when pressed, and carries the Arabic letters.
 *
 * It is a form: what is wrong is printed on the paper, and once sent the sheet comes out, folds, and
 * a new one brings the answer. The sending itself is lib/sendMessage.ts.
 */
export default function PhotoTypewriter() {
  const struckAt = useRef(0);
  const tw = useTypewriter<HTMLFormElement>((id) => {
    struckAt.current = performance.now();
    playKey(id);
  });
  const [x, setX] = useState(0.5);
  const along = useRef(0);
  const onType = (t: { x: number; along: number }) => {
    // The bell: only for a letter typed just now, not for the caret moving there.
    if (tw.field === 'message' && along.current < BELL && t.along >= BELL && performance.now() - struckAt.current < 200) play('bell');
    along.current = t.along;
    setX(t.x);
  };

  const [sound, setSoundState] = useState(soundIsOn);
  const [status, setStatus] = useState<'writing' | 'sending' | 'sent'>('writing');
  const [tried, setTried] = useState(false);
  const [failed, setFailed] = useState(false);
  const errors: Errors = status === 'sent' || !tried ? {} : check(tw.values);
  if (failed && status === 'writing') errors.failed = form.errors.failed;
  const sheet = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const trap = useRef<HTMLInputElement>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    if (status === 'sent') {
      flushSync(() => setStatus('writing'));
      tw.fields.current.name?.focus({ preventScroll: true });
      return;
    }
    setTried(true);
    setFailed(false);
    const wrong = FIELDS.find((f) => check(tw.values)[f]);
    if (wrong) {
      play('lever');
      tw.fields.current[wrong]?.focus({ preventScroll: true });
      return;
    }
    setStatus('sending');
    try {
      const { name, email, message } = tw.values;
      await sendMessage({ name: name.trim(), email: email.trim(), message: message.trim(), trap: trap.current?.value ?? '' });
    } catch {
      setFailed(true);
      setStatus('writing');
      return;
    }
    play('bell');
    const moves = !matchMedia('(prefers-reduced-motion: reduce)').matches && sheet.current && stage.current;
    if (moves) {
      play('paper');
      // If the browser stops the motion (the tab closes, say), the message is off all the same.
      await takeOut(sheet.current!, stage.current!).catch(() => {});
    }
    flushSync(() => {
      tw.clear();
      setTried(false);
      setStatus('sent');
    });
    // The field in use is gone with the sheet: go on from the button.
    button.current?.focus({ preventScroll: true });
    if (moves && sheet.current && stage.current) {
      play('paper');
      await feedIn(sheet.current, stage.current).catch(() => {});
    }
  };

  const slide = tw.active ? 0.5 - x : 0;
  const was = useRef(slide);
  const back = Math.abs(slide - was.current) > 0.15;
  useEffect(() => {
    was.current = slide;
  }, [slide]);

  // Nothing shows before all the layers are there: no letters floating without their keys.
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
    <form className="ph" ref={tw.root} onSubmit={submit} noValidate>
      <div className="ph-machine" inert={status !== 'writing'} data-ready={layers >= 4 || undefined} style={{ '--width': SIZE.width, '--height': SIZE.height } as React.CSSProperties}>
        <div className="ph-carriage" data-return={back || undefined} style={{ '--slide': slide } as React.CSSProperties}>
          <Layer files={FRAME} onReady={onReady} />
          {/* Cut at the body's edge, for the new sheet, which comes from below. */}
          <div className="ph-slot">
            <div ref={sheet} className="ph-sheet">
              <Layer files={SHEET} onReady={onReady} />
              <Paper tw={tw} onType={onType} errors={errors} note={status === 'sent' ? form.sent : undefined} className="ph-paper">
                <button
                  type="button"
                  aria-label={sound ? form.mute : form.unmute}
                  title={sound ? form.mute : form.unmute}
                  // Typing goes on where it was.
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setSound(!sound);
                    setSoundState(!sound);
                    if (!sound) play('letter');
                  }}
                  className="ph-sound"
                >
                  <SoundIcon on={sound} />
                </button>
              </Paper>
            </div>
          </div>
          <Layer files={BAIL} onReady={onReady} />
        </div>
        <Layer files={BODY} onReady={onReady} />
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
        <div ref={stage} className="ph-stage" aria-hidden="true" />
      </div>

      <div className="absolute -start-[9999px]" aria-hidden="true">
        <label htmlFor="tw-website">{form.trap}</label>
        <input ref={trap} id="tw-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-6 flex justify-center">
        <button
          ref={button}
          type="submit"
          aria-disabled={status === 'sending' || undefined}
          className="key-button rounded-key border border-accent bg-accent px-10 py-3 text-body font-medium text-on-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          {bidi(status === 'sent' ? form.again : status === 'sending' ? form.sending : form.send)}
        </button>
      </div>
    </form>
  );
}
