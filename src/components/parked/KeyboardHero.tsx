import React, { useCallback, useEffect, useRef, useState } from 'react';
import { content } from '../../content';
import { bidi } from '../../lib/bidi';
import { KeyLayers } from '../brand/Keycap';
import HighlightWord from '../hero/HighlightWord';

// PARKED: not used on the page. The interactive keyboard hero from phase 4, part 1, kept whole
// until Ghazi picks an idea and a place for it (see CLAUDE.md). Its styles stay in
// src/index.css (`.hero-key`, `.enter-key`), and its texts in content.hero.keys.

const { hero } = content;

type KeyId = keyof typeof hero.keys;
const KEY_ORDER: KeyId[] = ['home', 'design', 'develop', 'experience'];

const sentenceOf = (id: KeyId) => {
  const key = hero.keys[id];
  return 'sentence' in key ? key.sentence : hero.description;
};

// Real keyboard: 1, 2 and 3 (Latin or Arabic-Indic digits) press the word keys; 0 presses G/S.
const DIGITS: Record<string, KeyId> = {
  '0': 'home', '٠': 'home',
  '1': 'design', '١': 'design',
  '2': 'develop', '٢': 'develop',
  '3': 'experience', '٣': 'experience',
};

// Where each key sits on the desk from 640px up, as a share of the desk: inline start, top, width,
// tilt. The desk scales as one block, so the arrangement never changes. Below 640px: a 2x2 grid.
const DESK: Record<KeyId, { start: number; top: number; width: number; tilt: number }> = {
  home: { start: 4, top: 10, width: 46, tilt: -4 },
  design: { start: 58, top: 3, width: 29, tilt: 5 },
  develop: { start: 55, top: 41, width: 29, tilt: -3 },
  experience: { start: 21, top: 62, width: 29, tilt: 4 },
};

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Splits text into what a reader sees as letters, so a shadda or a vowel mark is never cut off. */
const graphemes = (text: string) =>
  'Segmenter' in Intl
    ? [...new Intl.Segmenter('ar', { granularity: 'grapheme' }).segment(text)].map((s) => s.segment)
    : [...text];

/**
 * Types `text` out one letter at a time. The text stays one string, so Arabic letters keep
 * joining as they appear. With reduced motion, or when the text has not changed, it shows the whole text.
 */
function useTypewriter(text: string) {
  const [shown, setShown] = useState(text);
  // Compared with the previous text, not "first run": React may run an effect twice in development.
  const previous = useRef(text);
  useEffect(() => {
    if (text === previous.current || prefersReducedMotion()) {
      setShown(text);
      return;
    }
    previous.current = text;
    const letters = graphemes(text);
    let i = 0;
    setShown('');
    const timer = window.setInterval(() => {
      i++;
      setShown(letters.slice(0, i).join(''));
      if (i >= letters.length) window.clearInterval(timer);
    }, 22);
    return () => window.clearInterval(timer);
  }, [text]);
  return { shown, typing: shown !== text };
}

const KeyboardHero: React.FC = () => {
  const [active, setActive] = useState<KeyId>('home');
  const [flash, setFlash] = useState<KeyId | null>(null);
  const keyRefs = useRef<Partial<Record<KeyId, HTMLButtonElement | null>>>({});
  const section = useRef<HTMLElement>(null);
  const inView = useRef(true);

  const sentence = sentenceOf(active);
  const { shown, typing } = useTypewriter(sentence);

  /** Presses a key: it goes down for a moment, and its sentence is typed out. */
  const press = useCallback((id: KeyId) => {
    setActive(id);
    setFlash(id);
    window.setTimeout(() => setFlash((current) => (current === id ? null : current)), 160);
  }, []);

  // Number keys work while the hero is on screen and the visitor is not typing somewhere.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => (inView.current = entry.isIntersecting));
    if (section.current) observer.observe(section.current);
    const onKey = (e: KeyboardEvent) => {
      if (!inView.current || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      const id = DIGITS[e.key];
      if (id) press(id);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      observer.disconnect();
      window.removeEventListener('keydown', onKey);
    };
  }, [press]);

  // Arrow keys move between the keys (and press them), like a toolbar. Next follows the
  // reading direction: left in Arabic.
  const onArrow = (e: React.KeyboardEvent, id: KeyId) => {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const step =
      e.key === 'ArrowDown' || e.key === (rtl ? 'ArrowLeft' : 'ArrowRight') ? 1
      : e.key === 'ArrowUp' || e.key === (rtl ? 'ArrowRight' : 'ArrowLeft') ? -1
      : 0;
    if (!step) return;
    e.preventDefault();
    const next = KEY_ORDER[(KEY_ORDER.indexOf(id) + step + KEY_ORDER.length) % KEY_ORDER.length];
    keyRefs.current[next]?.focus();
    press(next);
  };

  const goToProjects = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const elem = document.getElementById('projects');
    if (elem) window.scrollTo({ top: elem.offsetTop, behavior: 'smooth' });
  };

  // The highlighted word sits inside the headline, where it appears in the text.
  const [before, after] = hero.headline.includes(hero.highlight)
    ? hero.headline.split(hero.highlight)
    : [hero.headline, null];

  return (
    <section
      ref={section}
      className="relative isolate overflow-hidden bg-paper pb-20 pt-12 text-ink sm:pb-24 lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:items-center lg:py-16"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-gutter lg:grid-cols-[1.45fr_1fr] lg:gap-12">
        {/* The headline is sized from this column's width, so its longer line (about 11.6em with
            the highlighted word) always fits: two lines on every screen, never more than 72px. */}
        <div className="@container">
          <h1 className="text-[min(4.5rem,calc(100cqi/11.6))] font-bold leading-[1.25] whitespace-nowrap">
            <span className="enter-line block" style={{ '--delay': '0.08s' } as React.CSSProperties}>
              {bidi(hero.greeting)}
            </span>
            <span className="enter-line block" style={{ '--delay': '0.2s' } as React.CSSProperties}>
              {bidi(before)}
              {after !== null && (
                <>
                  <HighlightWord word={hero.highlight} />
                  {bidi(after)}
                </>
              )}
            </span>
          </h1>

          <div className="enter-rise mt-6 grid max-w-read text-body text-muted sm:text-lead" style={{ '--delay': '0.35s' } as React.CSSProperties}>
            {/* Every sentence sits invisibly in the same cell, so the block keeps the height of the
                longest one and nothing below it jumps while a sentence is typed. */}
            {KEY_ORDER.map((id) => (
              <p key={id} aria-hidden="true" className="invisible [grid-area:1/1]">
                {bidi(sentenceOf(id))}
              </p>
            ))}
            <p aria-hidden="true" className="[grid-area:1/1]">
              {bidi(shown)}
              {typing && <span className="ms-0.5 inline-block h-[1.1em] w-0.5 translate-y-[0.2em] bg-accent" />}
            </p>
            <p className="sr-only" aria-live="polite">
              {sentence}
            </p>
          </div>

          <div className="enter-rise mt-8 flex flex-wrap items-center gap-x-6 gap-y-4" style={{ '--delay': '0.45s' } as React.CSSProperties}>
            <a
              href="#projects"
              onClick={goToProjects}
              className="key-button inline-flex rounded-key border border-accent bg-accent px-6 py-3 text-small font-medium text-on-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              {bidi(hero.cta)}
            </a>
            {/* Number keys only make sense with a physical keyboard. */}
            <p className="hidden text-small text-muted pointer-fine:block">{bidi(hero.keysHint)}</p>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[520px]">
          {/* The desk mat: halftone dots behind the keys. */}
          <div aria-hidden="true" className="halftone absolute -inset-4 -z-10 rounded-card text-line opacity-70 max-sm:hidden" />
          <div
            role="group"
            aria-label={hero.keysLabel}
            className="grid grid-cols-2 gap-4 sm:relative sm:block sm:aspect-square"
          >
            {KEY_ORDER.map((id, i) => {
              const key = hero.keys[id];
              const spot = DESK[id];
              const isHome = id === 'home';
              return (
                <button
                  key={id}
                  ref={(el) => {
                    keyRefs.current[id] = el;
                  }}
                  type="button"
                  aria-pressed={active === id}
                  aria-label={isHome ? `${key.label}: ${'name' in key ? key.name : ''}` : undefined}
                  data-pressed={flash === id ? '' : undefined}
                  onClick={() => press(id)}
                  onKeyDown={(e) => onArrow(e, id)}
                  className="keycap hero-key enter-key relative block aspect-square w-full max-w-[300px] rounded-[14%] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text sm:absolute sm:start-(--x) sm:top-(--y) sm:w-(--w)"
                  style={
                    {
                      '--delay': `${0.6 + i * 0.1}s`,
                      '--w': `${spot.width}%`,
                      '--x': `${spot.start}%`,
                      '--y': `${spot.top}%`,
                      rotate: `${spot.tilt}deg`,
                    } as React.CSSProperties
                  }
                >
                  <KeyLayers face={isHome ? 'logo' : 'blank'}>
                    {!isHome && <span className="hero-key-label font-medium">{bidi(key.label)}</span>}
                  </KeyLayers>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default KeyboardHero;
