import React from 'react';
import { content } from '../content';
import { bidi } from '../lib/bidi';
import LedWord from './hero/LedWord';
import { Caption, CropMarks, StickerImage, useDrift } from './hero/Sticker';

const { hero } = content;

// The interactive keyboard that sat beside the headline is parked in
// src/components/parked/KeyboardHero.tsx until it gets an idea and a place of its own.

// UNDER REVIEW: two designs for the sticker and two treatments for the LED word. In development,
// compare them with ?hero=poster|paper and ?led=dots|settle. Remove the switch once Ghazi picks.
const params = import.meta.env.DEV ? new URLSearchParams(window.location.search) : null;
const DESIGN: 'poster' | 'paper' = params?.get('hero') === 'paper' ? 'paper' : 'poster';
const LED: 'dots' | 'settle' = params?.get('led') === 'settle' ? 'settle' : 'dots';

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
      <h1 className="text-[min(4.5rem,calc(100cqi/12))] font-bold leading-[1.25] whitespace-nowrap">
        <span className="enter-line block" style={delay(0.08)}>
          {bidi(hero.greeting)}
        </span>
        <span className="enter-line block" style={delay(0.2)}>
          {bidi(before)}
          {after !== null && (
            <>
              <LedWord word={hero.ledWord} delay={0.55} mode={LED} />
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

/**
 * A. Poster panel: an accent block runs from under the header to the screen's edge, and the
 * sticker's two cut edges sit exactly on the block's top and inner edges. On phones the block
 * comes first, full width, under the header. The sticker does not drift: that would pull its cut
 * edges off the block's.
 */
function PosterHero() {
  return (
    <section
      id="about"
      className="relative isolate flex flex-col overflow-hidden bg-paper text-ink lg:grid lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-[minmax(0,1fr)_44vw]"
    >
      <div className="px-gutter pb-20 pt-10 lg:self-center sm:pb-24 lg:py-16 lg:ps-[max(var(--spacing-gutter),calc((100vw-72rem)/2+var(--spacing-gutter)))] lg:pe-14">
        <HeroText />
      </div>

      <div className="relative order-first h-[min(100vw,560px)] bg-accent lg:order-none lg:h-auto">
        {/* Physical top and right on purpose: they are the sticker's cut edges in the image. */}
        <StickerImage
          sizes="(min-width: 1024px) 44vw, 92vw"
          className="enter-fade absolute right-0 top-0 h-full w-[92%] object-contain object-right-top lg:w-full"
        />
        <Caption className="absolute bottom-5 end-gutter text-on-accent" />
      </div>
    </section>
  );
}

/** B. Sticker on paper: the sticker sits on the page at a slight tilt, inside straight crop marks. */
function PaperHero() {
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
}

const Hero: React.FC = () => (DESIGN === 'paper' ? <PaperHero /> : <PosterHero />);

export default Hero;
