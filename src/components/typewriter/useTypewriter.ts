import { useCallback, useEffect, useRef, useState } from 'react';
import { isArabic, isLatin, keyOf, ROWS, type Lang } from './layout';

export type Field = 'name' | 'email' | 'message';
type FieldElement = HTMLInputElement | HTMLTextAreaElement;

export const FIELDS: Field[] = ['name', 'email', 'message'];
/** Longest text per field. The message also stops when the lines on the paper are full. */
export const MAX: Record<Field, number> = { name: 40, email: 80, message: 240 };

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The typing itself, shared by every drawing of the typewriter. The real form fields hold the text:
 * the drawn keys edit them, a device or phone keyboard types in them directly, and the paper shows
 * what they hold. A drawing puts `root` on its outer element, data-key on its keys, and may have a
 * .tw-bar, which strikes with every letter. `onStrike` hears every key, for the sounds.
 */
export function useTypewriter<Root extends HTMLElement = HTMLDivElement>(onStrike?: (id: string) => void) {
  const root = useRef<Root>(null);
  const fields = useRef<Partial<Record<Field, FieldElement>>>({});
  const [values, setValues] = useState<Record<Field, string>>({ name: '', email: '', message: '' });
  const [field, setField] = useState<Field>('name');
  const [caret, setCaret] = useState(0);
  const [lang, setLang] = useState<Lang>('ar');
  const [shift, setShift] = useState(false);
  const [prose, setProse] = useState<Lang>('ar'); // the language outside the address, which is Latin
  const [active, setActive] = useState(false); // in use: before that, and after leaving, the machine rests
  const composing = useRef(false);
  const struck = useRef(false); // this input event's key was already shown, from keydown
  const heard = useRef(onStrike);
  heard.current = onStrike;
  const timers = useRef(new Map<string, number>());

  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), []);

  /** Shows a key going down and up. */
  const strike = useCallback((id: string | undefined) => {
    if (!id || !root.current) return;
    heard.current?.(id);
    const key = root.current.querySelector<HTMLElement>(`[data-key="${id}"]`);
    if (key) {
      key.dataset.down = '';
      clearTimeout(timers.current.get(id));
      timers.current.set(id, window.setTimeout(() => delete key.dataset.down, 110));
    }
    if (id === 'back' || id === 'shift' || id === 'lang' || id === 'enter' || id === 'space' || reduceMotion()) return;
    root.current
      .querySelector('.tw-bar')
      ?.animate([{ transform: 'rotate(0deg)', opacity: 1 }, { transform: 'rotate(var(--strike, 60deg))', opacity: 1, offset: 0.4 }, { transform: 'rotate(0deg)', opacity: 1 }], 130);
  }, []);

  const speak = useCallback((l: Lang, active: Field) => {
    setLang(l);
    if (active !== 'email') setProse(l);
  }, []);

  const activate = (f: Field) => {
    setField(f);
    setLang(f === 'email' ? 'en' : prose);
    setCaret(fields.current[f]?.selectionStart ?? 0);
  };

  /** Reads a field after an edit, dropping what was just added where it does not fit the paper. */
  const read = useCallback((f: Field, before: string) => {
    const el = fields.current[f]!;
    if (f === 'message' && !composing.current) {
      let at = el.selectionStart ?? el.value.length;
      // What was added runs from where the text first differs to the caret, also over a selection.
      let same = 0;
      while (same < at && el.value[same] === before[same]) same += 1;
      let room = at - same;
      while (room > 0 && at > 0 && el.scrollHeight > el.clientHeight + 2) {
        el.value = el.value.slice(0, at - 1) + el.value.slice(at);
        at -= 1;
        room -= 1;
        el.setSelectionRange(at, at);
      }
    }
    setValues((v) => (v[f] === el.value ? v : { ...v, [f]: el.value }));
    setCaret(el.selectionStart ?? el.value.length);
  }, []);

  const onChange = (f: Field) => () => {
    const el = fields.current[f]!;
    const typed = el.value.length > values[f].length ? el.value[(el.selectionStart ?? 1) - 1] : undefined;
    if (typed) {
      if (isArabic(typed)) speak('ar', f);
      else if (isLatin(typed)) speak('en', f);
    }
    // Phone keyboards and pasting send no usable keydown: show the last letter's key instead.
    if (!struck.current) strike(typed ? keyOf(typed) : el.value.length < values[f].length ? 'back' : undefined);
    struck.current = false;
    read(f, values[f]);
  };

  const next = (f: Field) => fields.current[FIELDS[FIELDS.indexOf(f) + 1]];

  const onKeyDown = (f: Field) => (e: React.KeyboardEvent) => {
    if (e.key === 'Shift') return setShift(true);
    if (e.ctrlKey || e.metaKey || e.nativeEvent.isComposing) return;
    if (e.key === 'Enter' && f !== 'message') {
      e.preventDefault();
      strike('enter');
      next(f)?.focus();
      return;
    }
    const id = e.key === 'Backspace' ? 'back' : e.key === 'Enter' ? 'enter' : e.key.length === 1 || e.key === 'لا' ? keyOf(e.key) : undefined;
    struck.current = !!id;
    strike(id);
  };

  /** Edits the active field from a drawn key, as if it was typed there. */
  const edit = (text: string | null) => {
    const el = fields.current[field]!;
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? start;
    if (text === null) {
      if (end === 0) return;
      const pair = start === end && /[\udc00-\udfff]/.test(el.value[start - 1] ?? '') ? 2 : 1;
      el.setRangeText('', start === end ? start - pair : start, end, 'end');
    } else {
      if (el.value.length - (end - start) + text.length > MAX[field]) return;
      el.setRangeText(text, start, end, 'end');
    }
    struck.current = true;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  };

  /** A click or tap on a drawn key. */
  const tap = (id: string) => {
    setActive(true);
    strike(id);
    const el = fields.current[field];
    // With a mouse the device keyboard can go on from here. On a touch screen, focusing would bring
    // up the phone's keyboard over the drawn one.
    if (el && document.activeElement !== el && matchMedia('(hover: hover) and (pointer: fine)').matches) el.focus({ preventScroll: true });
    switch (id) {
      case 'shift':
        return setShift((s) => !s);
      case 'lang':
        return speak(lang === 'ar' ? 'en' : 'ar', field);
      case 'back':
        return edit(null);
      case 'space':
        return edit(' ');
      case 'enter':
        if (field === 'message') return edit('\n');
        if (document.activeElement === el) next(field)?.focus();
        else activate(FIELDS[FIELDS.indexOf(field) + 1]);
        return;
    }
    const typed = ROWS.flat().find((k) => k.id === id);
    if (typed) edit(typed[lang][shift ? 1 : 0]);
    setShift(false);
  };

  /** A clean sheet, from the first line. */
  const clear = () => {
    setValues({ name: '', email: '', message: '' });
    setField('name');
    setLang(prose);
    setCaret(0);
    setShift(false);
    setActive(false);
  };

  /** Everything a real field needs. */
  const bind = (f: Field) => ({
    ref: (el: FieldElement | null) => void (fields.current[f] = el ?? undefined),
    value: values[f],
    maxLength: MAX[f],
    // Each line follows its own first letter (unicode-bidi: plaintext); this is for empty ones.
    dir: f !== 'email' && prose === 'ar' ? 'rtl' : 'ltr',
    onChange: onChange(f),
    onKeyDown: onKeyDown(f),
    onKeyUp: (e: React.KeyboardEvent) => e.key === 'Shift' && setShift(false),
    onFocus: () => {
      setActive(true);
      activate(f);
    },
    onBlur: () => {
      setActive(false);
      setShift(false);
    },
    onSelect: () => field === f && setCaret(fields.current[f]?.selectionStart ?? 0),
    onCompositionStart: () => void (composing.current = true),
    onCompositionEnd: () => {
      composing.current = false;
      read(f, values[f]);
    },
  });

  /** Everything a drawn key needs. Not a tab stop: a keyboard user types in the fields. */
  const key = (id: string) => ({
    type: 'button' as const,
    tabIndex: -1,
    'data-key': id,
    'data-on': (id === 'shift' && shift) || undefined,
    // Keeps the focus, and the phone's keyboard, as they are.
    onMouseDown: (e: React.MouseEvent) => e.preventDefault(),
    onClick: () => tap(id),
  });

  return { root, fields, values, field, caret, lang, shift, active, bind, key, clear };
}

export type Typewriter = Omit<ReturnType<typeof useTypewriter>, 'root'>;
