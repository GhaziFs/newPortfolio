import React, { useEffect, useRef, useState } from 'react';
import { content } from '../content';
import { bidi } from '../lib/bidi';
import Sticker from './hero/Sticker';
import kahatain from '../assets/makkah/kahatain.webp';
import minhaj from '../assets/makkah/minhaj.svg';
import wadiMakkah from '../assets/makkah/wadi-makkah.webp';
import s480 from '../assets/sticker/makkah-sticker-480.webp';
import s720 from '../assets/sticker/makkah-sticker-720.webp';
import s960 from '../assets/sticker/makkah-sticker-960.webp';

const { makkah } = content;

const delay = (s: number) => ({ '--delay': `${s}s` }) as React.CSSProperties;

/** A block whose entrance (the hero's .enter-* classes) plays the first time it comes into view. */
function EnterOnView({ className = '', children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.3 },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} data-seen={seen || undefined} className={`enter-on-view ${className}`}>
      {children}
    </div>
  );
}

/** A logo in the color of the text around it: the file is only a mask. Size it with className. */
const Logo = ({ src, alt, className }: { src: string; alt: string; className: string }) => (
  <span role="img" aria-label={alt} className={`inline-block bg-current ${className}`} style={{ mask: `url("${src}") center / contain no-repeat` }} />
);

/** The app's name with its logo before it. Shorter than the line, so the lines keep their spacing. */
function withApp(text: string) {
  const [before, after] = text.split(makkah.app.word);
  if (after === undefined) return bidi(text);
  return (
    <>
      {bidi(before)}
      <span className="whitespace-nowrap">
        <Logo src={minhaj} alt={makkah.app.logoAlt} className="me-[0.3em] size-[1.3em] align-[-0.3em]" />
        {bidi(makkah.app.word)}
      </span>
      {bidi(after)}
    </>
  );
}

function Paragraph({ text, style }: { text: string; style: React.CSSProperties }) {
  const [before, after] = text.split(makkah.highlight);
  return (
    <p className="enter-rise" style={style}>
      {withApp(before)}
      {after !== undefined && (
        <>
          <strong className="whitespace-nowrap font-bold text-accent-text">{bidi(makkah.highlight)}</strong>
          {bidi(after)}
        </>
      )}
    </p>
  );
}

/** Who Ghazi worked with in Makkah. The heights differ so that the two look the same size. */
const Partners = ({ style }: { style: React.CSSProperties }) => (
  <div className="enter-rise" style={style}>
    <p>{bidi(makkah.partners.label)}</p>
    <ul className="mt-3 flex items-center gap-8">
      <li className="flex">
        <Logo src={wadiMakkah} alt={makkah.partners.wadiMakkah} className="h-10 w-23" />
      </li>
      <li className="flex">
        <Logo src={kahatain} alt={makkah.partners.kahatain} className="h-11 w-23" />
      </li>
    </ul>
  </div>
);

/**
 * Where Ghazi comes from: the hero mirrored, and calmer. The same sticker on the other side, tilted
 * the other way, beside a few short paragraphs. Only as tall as its content.
 */
const Makkah: React.FC = () => (
  <section id="makkah" className="relative isolate overflow-hidden bg-paper pb-20 pt-10 text-ink sm:pb-24 lg:py-20">
    <h2 className="sr-only">{bidi(makkah.title)}</h2>
    <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-gutter lg:grid-cols-[1fr_1.2fr] lg:gap-16">
      <EnterOnView>
        <p dir="ltr" className="enter-line w-fit font-mono text-label text-muted">
          {bidi(makkah.coordinates)}
        </p>
        <div className="mt-5 max-w-read space-y-5 text-body">
          {makkah.paragraphs.map((text, i) => (
            <React.Fragment key={text}>
              <Paragraph text={text} style={delay(0.15 + i * 0.1)} />
              {i === 0 && <Partners style={delay(0.2)} />}
            </React.Fragment>
          ))}
        </div>
      </EnterOnView>

      <EnterOnView className="lg:order-first">
        <Sticker
          images={[s480, s720, s960]}
          alt={makkah.photoAlt}
          caption={makkah.photoCaption}
          tilt="rotate-2"
          covers={82.5}
          className="enter-rise"
          style={delay(0.15)}
        />
      </EnterOnView>
    </div>
  </section>
);

export default Makkah;
