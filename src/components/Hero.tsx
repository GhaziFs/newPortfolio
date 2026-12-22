import React from 'react';
import { content } from '../content';
import { bidi } from '../lib/bidi';
import HighlightWord from './hero/HighlightWord';
import Sticker from './hero/Sticker';
import s480 from '../assets/sticker/ghazi-sticker-480.webp';
import s720 from '../assets/sticker/ghazi-sticker-720.webp';
import s960 from '../assets/sticker/ghazi-sticker-960.webp';

const { hero } = content;

// The interactive keyboard that sat beside the headline is parked in
// src/components/parked/KeyboardHero.tsx until it gets an idea and a place of its own.

const delay = (s: number) => ({ '--delay': `${s}s` }) as React.CSSProperties;

function HeroText() {
  const goToProjects = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const elem = document.getElementById('projects');
    if (elem) window.scrollTo({ top: elem.offsetTop, behavior: 'smooth' });
  };

  // The highlighted words sit inside the description, where they appear in the text.
  // What touches them (the «و» before, the comma after) stays with them at the end of a line.
  const [before, after] = hero.description.split(hero.highlight);
  const joinedBefore = before.match(/\S*$/)![0];
  const joinedAfter = after?.match(/^\S*/)![0] ?? '';

  return (
    // One line on every screen: the title is sized from this block's width, up to 88px.
    <div className="@container">
      <h1 className="text-[min(var(--text-display),calc(100cqi/6.6))] font-bold leading-[1.25] whitespace-nowrap">
        <span className="enter-line block" style={delay(0.08)}>
          {bidi(hero.title)}
        </span>
      </h1>

      <p className="enter-rise mt-5 max-w-read text-h3 leading-[1.8] sm:text-statement lg:mt-6" style={delay(0.25)}>
        {bidi(after === undefined ? before : before.slice(0, before.length - joinedBefore.length))}
        {after !== undefined && (
          <>
            <span className="whitespace-nowrap">
              {bidi(joinedBefore)}
              <HighlightWord word={hero.highlight} />
              {bidi(joinedAfter)}
            </span>
            {bidi(after.slice(joinedAfter.length))}
          </>
        )}
      </p>

      <div className="enter-rise mt-9 lg:mt-10" style={delay(0.4)}>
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
  return (
    <section
      id="about"
      className="relative isolate overflow-hidden bg-paper pb-20 pt-10 text-ink sm:pb-24 lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:items-center lg:py-16"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-gutter lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <HeroText />

        <Sticker
          images={[s480, s720, s960]}
          alt={hero.photoAlt}
          caption={hero.photoCaption}
          tilt="-rotate-2"
          covers={86}
          priority
          className="enter-rise"
          style={delay(0.5)}
        />
      </div>
    </section>
  );
};

export default Hero;
