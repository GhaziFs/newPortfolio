import React from 'react';
import { content } from '../content';
import { bidi } from '../lib/bidi';
import LedWord from './hero/LedWord';
import Portrait from './hero/Portrait';

const { hero } = content;

// The interactive keyboard that sat beside the headline is parked in
// src/components/parked/KeyboardHero.tsx until it gets an idea and a place of its own.

const Hero: React.FC = () => {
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
    <section
      id="about"
      className="relative isolate overflow-hidden bg-paper pb-20 pt-12 text-ink sm:pb-24 lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:items-center lg:py-16"
    >
      {/* Two columns from 1024px: the text, then the photo. Below that the photo follows the text. */}
      <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-gutter lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        {/* The headline is sized from this column's width, so its longer line (about 11.6em with
            the LED word) always fits: two lines on every screen, never more than 72px. */}
        <div className="@container">
          <h1 className="text-[min(4.5rem,calc(100cqi/11.6))] font-bold leading-[1.25] whitespace-nowrap">
            <span className="enter-line block" style={{ '--delay': '0.08s' } as React.CSSProperties}>
              {bidi(hero.greeting)}
            </span>
            <span className="enter-line block" style={{ '--delay': '0.2s' } as React.CSSProperties}>
              {bidi(before)}
              {after !== null && (
                <>
                  <LedWord word={hero.ledWord} delay={0.55} />
                  {bidi(after)}
                </>
              )}
            </span>
          </h1>

          <p
            className="enter-rise mt-6 max-w-read text-body text-muted sm:text-lead"
            style={{ '--delay': '0.35s' } as React.CSSProperties}
          >
            {bidi(hero.description)}
          </p>

          <div className="enter-rise mt-8" style={{ '--delay': '0.45s' } as React.CSSProperties}>
            <a
              href="#projects"
              onClick={goToProjects}
              className="key-button inline-flex rounded-key border border-accent bg-accent px-6 py-3 text-small font-medium text-on-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              {bidi(hero.cta)}
            </a>
          </div>
        </div>

        <div className="enter-rise max-lg:max-w-[440px] max-lg:justify-self-center max-lg:w-full" style={{ '--delay': '0.5s' } as React.CSSProperties}>
          <Portrait />
        </div>
      </div>
    </section>
  );
};

export default Hero;
