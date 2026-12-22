import { useLayoutEffect, useRef, useState } from 'react';
import { content } from '../../content';
import { bidi } from '../../lib/bidi';
import { isArabic, isLatin } from './layout';
import { MAX, type Field, type Typewriter } from './useTypewriter';

const { form } = content.contact;

/** The paper is laid out at this width, in px, and scaled to the drawing's. So a line holds the same
 *  words on every screen, and the fields keep 16px text, under which iPhones zoom the page. */
export const PAPER = 320;
export const LINE = 26;
export const MESSAGE_TOP = 112;
export const MESSAGE_LINES = 8;

// Zero-width: it gives the end of the text a position to measure. For Arabic it is a right-to-left
// mark, so an empty line, or one with digits only, starts on the right.
const END = { rtl: '\u200f', ltr: '\u200b' };

/** Where the caret stands in the shown text, in screen px. */
function caretRect(text: Text, at: number, rtl: boolean) {
  const value = text.data;
  const last = at === value.length - 1; // on the end mark
  const range = document.createRange();
  const box = (from: number) => {
    range.setStart(text, from);
    range.setEnd(text, from + 1);
    const rects = range.getClientRects();
    return rects[rects.length - 1];
  };
  // The direction here: that of the last strong letter on this line, or of the keys.
  const line = value.slice(value.lastIndexOf('\n', at - 1) + 1, at);
  const strong = [...line].reverse().find((c) => isArabic(c) || isLatin(c));
  const back = strong ? isArabic(strong) : rtl;
  const before = value[at - 1];
  if (before && before !== '\n') {
    // The end mark shares the last Arabic letter's shape, so the word ends where the mark does.
    const r = box(last ? at : at - 1);
    if (r) return { x: back ? r.left : r.right, y: r.top, h: r.height, rtl: back };
  }
  const r = box(at);
  return r && { x: rtl && value[at] !== '\n' ? r.right : r.left, y: r.top, h: r.height, rtl };
}

type Props = {
  tw: Typewriter;
  className?: string;
  /** How many lines of the message are used, where the caret is across the paper (0 to 1 from the
   *  left), and how far along its line that is (0 to 1 from where the line starts). */
  onType?: (state: { lines: number; x: number; along: number }) => void;
  /** What is wrong, field by field, printed at the bottom of the paper. */
  errors?: Partial<Record<Field | 'failed', string>>;
  /** Printed instead of the form, on a sheet of its own. */
  note?: string;
  /** More on the paper, placed in its 320px. */
  children?: React.ReactNode;
};

/**
 * What is typed, on paper. The text shown is a copy of the real fields, which lie over it line by
 * line, see-through: a touch on the paper lands in the right field, at the right letter, and brings
 * up the phone's keyboard. Screen readers get the fields and their labels only.
 */
export default function Paper({ tw, className = '', onType, errors = {}, note, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const shown = useRef<Partial<Record<Field, HTMLDivElement | null>>>({});
  const [scale, setScale] = useState(1);
  const [mark, setMark] = useState({ x: PAPER / 2, y: 0, h: 0 });
  const [fonts, setFonts] = useState(0);
  const { values, field, caret } = tw;
  const rtl = tw.bind(field).dir === 'rtl';

  useLayoutEffect(() => {
    const fit = () => setScale(box.current!.offsetWidth / PAPER);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box.current!);
    const loaded = () => setFonts((n) => n + 1);
    document.fonts.addEventListener('loadingdone', loaded);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', loaded);
    };
  }, []);

  useLayoutEffect(() => {
    const el = shown.current[field]!;
    const input = tw.fields.current[field];
    if (field !== 'message' && input) el.scrollLeft = input.scrollLeft;
    const page = box.current!.getBoundingClientRect();
    const r = caretRect(el.firstChild as Text, Math.min(caret, values[field].length), rtl);
    if (!r) return;
    const x = (r.x - page.left) / scale;
    setMark({ x, y: (r.y - page.top) / scale, h: r.h / scale });
    const text = shown.current.message!;
    onType?.({ lines: Math.max(1, Math.round(text.scrollHeight / LINE)), x: x / PAPER, along: r.rtl ? 1 - x / PAPER : x / PAPER });
    // The paper's own position moves with the carriage; only what is typed matters here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values, field, caret, rtl, scale, fonts]);

  const line = (f: Field, label: string) => {
    const { ref, ...props } = tw.bind(f);
    const long = f === 'message';
    const direction = props.dir as 'rtl' | 'ltr';
    return (
      <div className={`tw-line ${long ? 'tw-message' : ''}`} data-active={field === f || undefined} data-wrong={!!errors[f] || undefined}>
        <label htmlFor={`tw-${f}`} className={long ? 'sr-only' : 'tw-label'}>
          {bidi(label)}
        </label>
        <div className="tw-slot">
          <div ref={(el) => void (shown.current[f] = el)} aria-hidden="true" dir={direction} className="tw-type">
            {values[f] + END[direction]}
          </div>
          {long ? (
            <textarea id={`tw-${f}`} name={f} ref={ref} {...props} spellCheck={false} aria-invalid={!!errors[f] || undefined} aria-describedby={`tw-count tw-error-${f}`} className="tw-type tw-field" />
          ) : (
            <input
              id={`tw-${f}`}
              name={f}
              type="text"
              inputMode={f === 'email' ? 'email' : undefined}
              autoComplete={f}
              autoCapitalize={f === 'email' ? 'none' : undefined}
              enterKeyHint="next"
              ref={ref}
              {...props}
              spellCheck={false}
              aria-invalid={!!errors[f] || undefined}
              aria-describedby={`tw-error-${f}`}
              className="tw-type tw-field"
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <div ref={box} className={`tw-paper ${className}`}>
      <div className="tw-sheet" data-note={!!note || undefined} style={{ transform: `scale(${scale})`, '--scale': scale } as React.CSSProperties}>
        <p id="tw-count" dir="ltr" className="tw-count">
          <span className="sr-only">{form.count}: </span>
          {bidi(`${values.message.length}/${MAX.message}`)}
        </p>
        {line('name', form.name)}
        {line('email', form.email)}
        {line('message', form.message)}
        <div className="tw-errors" role="alert">
          {(Object.keys(errors) as (keyof typeof errors)[]).map((f) => (
            <p key={f} id={`tw-error-${f}`}>
              {bidi(errors[f]!)}
            </p>
          ))}
        </div>
        <p role="status" className="tw-note">
          {note && bidi(note)}
        </p>
        {children}
        <span aria-hidden="true" className="tw-caret" style={{ transform: `translate(${mark.x}px, ${mark.y}px)`, height: mark.h }} />
      </div>
    </div>
  );
}
