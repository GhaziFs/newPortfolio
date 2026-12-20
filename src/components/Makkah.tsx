import React, { useEffect, useRef, useState } from 'react';
import { content } from '../content';
import { bidi } from '../lib/bidi';
import Stamps from './makkah/Stamps';
import WorldMap from './makkah/WorldMap';
import s480 from '../assets/makkah/makkah-sticker-480.webp';
import s720 from '../assets/makkah/makkah-sticker-720.webp';
import s1024 from '../assets/makkah/makkah-sticker-1024.webp';

const { makkah } = content;

/** True from the first time the element comes into view. */
function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return [ref, seen || undefined] as const;
}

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

/**
 * Where Ghazi comes from: a poster panel, the hero's other side. The accent panel is on the right,
 * because the sticker's cut edges are its top and right ones: they meet the panel's top and the
 * edge of the screen. The sky behind the tower is transparent, so it takes the panel's color.
 * Phones: panel, text, map, stamps. Computers: the stamps move to the panel, under the sticker.
 */
const Makkah: React.FC = () => {
  const [map, mapSeen] = useSeen<HTMLDivElement>();
  const [stamps, stampsSeen] = useSeen<HTMLDivElement>();
  return (
    <section
      id="makkah"
      className="relative isolate overflow-hidden bg-paper text-ink lg:grid lg:grid-cols-[44%_minmax(0,1fr)] lg:grid-rows-[auto_1fr]"
    >
      <h2 className="sr-only">{bidi(makkah.title)}</h2>

      {/* Physical right on purpose: the image's cut edge. The image is wider than the panel, as its
          first 16% and its last 14% of height are empty. */}
      <div className="hidden bg-accent lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:block" />
      <div className="bg-accent lg:col-start-1 lg:row-start-1 lg:-mb-[12%]">
        <img
          src={s720}
          srcSet={`${s480} 480w, ${s720} 720w, ${s1024} 1024w`}
          sizes="(min-width: 1024px) min(48vw, 800px), 108vw"
          width={1024}
          height={1024}
          alt={makkah.photoAlt}
          loading="lazy"
          draggable={false}
          className="ml-auto h-auto w-[108%] max-w-[50rem] select-none"
        />
      </div>

      <div className="px-gutter pt-14 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center lg:py-16 lg:ps-14 lg:pe-[max(var(--spacing-gutter),calc((100vw-72rem)/2+var(--spacing-gutter)))]">
        <p dir="ltr" className="w-fit font-mono text-label text-muted">
          {bidi(makkah.coordinates)}
        </p>
        <div className="mt-5 max-w-read space-y-5 text-body">
          {makkah.paragraphs.map((text) => (
            <Paragraph key={text} text={text} />
          ))}
        </div>
        <div ref={map} data-seen={mapSeen} className="mt-10">
          <WorldMap className="h-auto w-full" />
        </div>
      </div>

      <div
        ref={stamps}
        data-seen={stampsSeen}
        className="px-gutter pb-20 pt-8 lg:col-start-1 lg:row-start-2 lg:self-center lg:py-8"
      >
        <Stamps />
      </div>
    </section>
  );
};

export default Makkah;
