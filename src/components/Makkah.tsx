import React, { useEffect, useRef, useState } from 'react';
import { content } from '../content';
import { bidi } from '../lib/bidi';
import Sticker from './hero/Sticker';
import evc from '../assets/makkah/evc.webp';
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

/** A logo in its own colors, tilted, on light paper in both modes: it blends into the page in light
 *  mode, and keeps the logo's dark parts readable in dark mode. className sets the padding, the tilt
 *  and any frame, size the logo's own size. */
const LogoSticker = ({ src, alt, size, className }: { src: string; alt: string; size: string; className: string }) => (
  <span data-theme="light" className={`inline-block shrink-0 rounded-key bg-paper ${className}`}>
    <img src={src} alt={alt} loading="lazy" decoding="async" draggable={false} className={`block select-none ${size}`} />
  </span>
);

function Paragraph({ text }: { text: string }) {
  const [before, after] = text.split(makkah.highlight);
  return (
    <p>
      {bidi(before)}
      {after !== undefined && (
        <>
          <strong className="whitespace-nowrap font-bold text-accent-text">{bidi(makkah.highlight)}</strong>
          {bidi(after)}
        </>
      )}
    </p>
  );
}

// The widths differ so that the logos look the same size.
const partners = [
  { src: wadiMakkah, alt: makkah.partners.wadiMakkah, size: 'w-20 sm:w-26', tilt: '-rotate-3' },
  { src: kahatain, alt: makkah.partners.kahatain, size: 'w-22 sm:w-28', tilt: 'rotate-2' },
  { src: evc, alt: makkah.partners.evc, size: 'w-25 sm:w-30', tilt: '-rotate-2' },
];

/** Who Ghazi worked with in Makkah: the logos follow the words, which take two lines to leave them
 *  room. On phones they go under the words. */
const Partners = ({ style }: { style: React.CSSProperties }) => (
  <div className="enter-rise items-center gap-4 sm:flex" style={style}>
    <p className="text-balance">{bidi(makkah.partners.label)}</p>
    <ul className="mt-3 flex shrink-0 flex-wrap items-center gap-2 sm:mt-0 sm:flex-nowrap">
      {partners.map(({ src, alt, size, tilt }) => (
        <li key={src} className="flex">
          <LogoSticker src={src} alt={alt} size={`h-auto ${size}`} className={`p-1.5 ${tilt}`} />
        </li>
      ))}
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
    <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-gutter lg:grid-cols-[1fr_1.5fr] lg:gap-10 xl:grid-cols-[1fr_1.2fr] xl:gap-16">
      <EnterOnView>
        <p dir="ltr" className="enter-line w-fit font-mono text-label text-muted">
          {bidi(makkah.coordinates)}
        </p>
        <div className="mt-5 max-w-read space-y-5 text-body">
          {makkah.paragraphs.map((text, i) => (
            <React.Fragment key={text}>
              {/* The last one is about the app: its logo is beside it, framed like a sticker, and under it on phones. */}
              <div className="enter-rise items-center gap-7 sm:flex" style={delay(0.15 + i * 0.1)}>
                <Paragraph text={text} />
                {i === makkah.paragraphs.length - 1 && (
                  <LogoSticker src={minhaj} alt={makkah.appLogoAlt} size="size-24" className="mt-5 rotate-[4deg] border-4 border-sticker p-3 shadow-md shadow-ink/25 sm:mt-0" />
                )}
              </div>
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
