import React, { useEffect, useRef } from 'react';
import { content } from '../../content';
import { bidi } from '../../lib/bidi';
import original560 from '../../assets/portrait/ghazi-original-560.webp';
import original900 from '../../assets/portrait/ghazi-original-900.webp';
import original1400 from '../../assets/portrait/ghazi-original-1400.webp';
import lifted560 from '../../assets/portrait/ghazi-lifted-560.webp';
import lifted900 from '../../assets/portrait/ghazi-lifted-900.webp';
import lifted1400 from '../../assets/portrait/ghazi-lifted-1400.webp';
import fadeMask from '../../assets/portrait/portrait-fade.webp';
import dotsMask from '../../assets/portrait/portrait-dots.webp';

// Ghazi's photo, as it is: the core is never touched. Its edges turn into ink halftone dots and
// dissolve into the page. Both are masks over the photo (made by brand-source/portrait.py), so
// the photo file itself is only resized.

const PHOTOS = {
  original: [original560, original900, original1400],
  lifted: [lifted560, lifted900, lifted1400],
} as const;
const WIDTHS = [560, 900, 1400];

const mask = (url: string): React.CSSProperties => ({
  maskImage: `url(${url})`,
  maskSize: '100% 100%',
  maskRepeat: 'no-repeat',
});

/** How far the photo drifts with the mouse, in px, at most. */
const DRIFT = 6;

type Props = {
  /** Which brightness: the photo as is, or very slightly lifted. Ghazi picks one. */
  light?: keyof typeof PHOTOS;
  /** Thin ink crop marks at the corners, like a print proof. */
  marks?: boolean;
  /** A small mono label under the photo. */
  caption?: boolean;
  /** The photo drifts a few px with the mouse, against the still marks. */
  parallax?: boolean;
};

export default function Portrait({ light = 'original', marks = true, caption = true, parallax = true }: Props) {
  const layer = useRef<HTMLDivElement>(null);

  // Only with a mouse, and never with reduced motion.
  useEffect(() => {
    if (!parallax) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (!fine.matches || reduce.matches || !layer.current) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth - 0.5) * 2;
        const y = (e.clientY / window.innerHeight - 0.5) * 2;
        layer.current?.style.setProperty('translate', `${(-x * DRIFT).toFixed(2)}px ${(-y * DRIFT).toFixed(2)}px`);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, [parallax]);

  const sources = PHOTOS[light];

  return (
    <figure className="mx-auto w-full max-w-[520px]">
      <div className="relative aspect-[1465/1600]">
        <div ref={layer} className="portrait-layer absolute inset-0">
          <img
            src={sources[1]}
            srcSet={sources.map((src, i) => `${src} ${WIDTHS[i]}w`).join(', ')}
            sizes="(min-width: 1024px) 520px, 92vw"
            width={1465}
            height={1600}
            alt={content.hero.photoAlt}
            fetchPriority="high"
            className="absolute inset-0 size-full"
            style={mask(fadeMask)}
          />
          {/* Ink dots over the edges. Softer in dark mode, where ink is light and would frame the photo. */}
          <div aria-hidden="true" className="absolute inset-0 bg-ink dark:opacity-45" style={mask(dotsMask)} />
        </div>

        {marks && (
          <div aria-hidden="true" className="pointer-events-none absolute -inset-2 text-ink">
            <span className="absolute start-0 top-0 size-4 border-s border-t border-current" />
            <span className="absolute end-0 top-0 size-4 border-e border-t border-current" />
            <span className="absolute bottom-0 start-0 size-4 border-b border-s border-current" />
            <span className="absolute bottom-0 end-0 size-4 border-b border-e border-current" />
          </div>
        )}
      </div>

      {caption && (
        <figcaption dir="ltr" className="mt-4 text-center font-mono text-label text-muted">
          {bidi(content.hero.photoCaption)}
        </figcaption>
      )}
    </figure>
  );
}
