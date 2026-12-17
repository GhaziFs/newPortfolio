import React from 'react';
import { content } from '../content';
import { bidi } from '../lib/bidi';
import AccentWord, { type AccentStyle } from './hero/AccentWord';
import { Caption, CropMarks, StickerImage, useDrift } from './hero/Sticker';

const { hero } = content;

// The interactive keyboard that sat beside the headline is parked in
// src/components/parked/KeyboardHero.tsx until it gets an idea and a place of its own.

// UNDER REVIEW: the style of the highlighted word, switched in development with ?word=...
const WORD_STYLES: AccentStyle[] = ['label', 'print', 'underline', 'plain', 'led'];
const asked = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('word') : null;
const WORD_STYLE = WORD_STYLES.find((s) => s === asked) ?? 'label';
// The headline's longer line, in em, with the word in that style (the label adds its padding).
const LINE_EM = WORD_STYLE === 'label' ? 12.2 : 11.6;

const delay = (s: number) => ({ '--delay': `${s}s` }) as React.CSSProperties;

function HeroText() {
  const goToProjects = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const elem = document.getElementById('projects');
    if (elem) window.scrollTo({ top: elem.offsetTop, behavior: 'smooth' });
  };

  // The LED word sits inside the headline, where it appears in the text.
  const [before, after] = hero.headline.includes(hero.ledWord)
    ? hero.headline.split(hero.ledWord)
    : [hero.headline, null];

  return (
    // The headline is sized from this block's width, so its longer line always fits: two lines on
    // every screen, never more than 72px.
    <div className="@container">
      <h1 className="font-bold leading-[1.25] whitespace-nowrap" style={{ fontSize: `min(4.5rem, calc(100cqi / ${LINE_EM}))` }}>
        <span className="enter-line block" style={delay(0.08)}>
          {bidi(hero.greeting)}
        </span>
        <span className="enter-line block" style={delay(0.2)}>
          {bidi(before)}
          {after !== null && (
            <>
              <AccentWord word={hero.ledWord} style={WORD_STYLE} />
              {bidi(after)}
            </>
          )}
        </span>
      </h1>

      <p className="enter-rise mt-6 max-w-read text-body text-muted sm:text-lead" style={delay(0.35)}>
        {bidi(hero.description)}
      </p>

      <div className="enter-rise mt-8" style={delay(0.45)}>
        <a
          href="#projects"
          onClick={goToProjects}
          className="key-button inline-flex rounded-key border border-accent bg-accent px-6 py-3 text-small font-medium text-on-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          {bidi(hero.cta)}
        </a>
      </div>
    </div>
  );
}

/** The sticker sits on the page at a slight tilt, inside straight crop marks, beside the text. */
const Hero: React.FC = () => {
  const drift = useDrift<HTMLDivElement>();
  return (
    <section
      id="about"
      className="relative isolate overflow-hidden bg-paper pb-20 pt-10 text-ink sm:pb-24 lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:items-center lg:py-16"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-gutter lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <HeroText />

        <figure className="enter-rise mx-auto w-full max-w-[460px] px-3" style={delay(0.5)}>
          <div className="relative">
            <div ref={drift} className="sticker-drift">
              <StickerImage sizes="(min-width: 1024px) 460px, 90vw" className="block h-auto w-full -rotate-2" />
            </div>
            {/* Around the sticker itself, not the image's empty margin: it covers x 12–100% and
                y 0–86% of the image (physical sides, like the image). */}
            <CropMarks className="right-[-12px] top-[-12px] h-[calc(86%+24px)] w-[calc(88%+24px)]" />
          </div>
          {/* Pulled up over the image's empty bottom margin (about 15% of its width) to sit just
              under the crop marks, and centered on the sticker, not on the image. */}
          <figcaption className="pl-[12%]" style={{ marginTop: 'calc(-15% + 1.25rem)' }}>
            <Caption className="text-center text-muted" />
          </figcaption>
        </figure>
      </div>
    </section>
  );
};

export default Hero;
