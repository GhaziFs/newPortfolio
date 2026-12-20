import React, { useEffect, useRef } from 'react';
import { bidi } from '../../lib/bidi';

/** How far the sticker drifts with the mouse, in px, at most. */
const DRIFT = 6;

/** Makes the element drift a few px against the mouse. Only with a mouse, never with reduced motion. */
function useDrift<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (!fine.matches || reduce.matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth - 0.5) * 2;
        const y = (e.clientY / window.innerHeight - 0.5) * 2;
        ref.current?.style.setProperty('translate', `${(-x * DRIFT).toFixed(2)}px ${(-y * DRIFT).toFixed(2)}px`);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);
  return ref;
}

/** Thin ink crop marks at the four corners of the parent, like a print proof. */
function CropMarks({ className, style }: { className: string; style: React.CSSProperties }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute text-ink ${className}`} style={style}>
      <span className="absolute start-0 top-0 size-4 border-s border-t border-current" />
      <span className="absolute end-0 top-0 size-4 border-e border-t border-current" />
      <span className="absolute bottom-0 start-0 size-4 border-b border-s border-current" />
      <span className="absolute bottom-0 end-0 size-4 border-b border-e border-current" />
    </div>
  );
}

type StickerProps = {
  /** The same image at 480, 720 and 960 px wide, all on a 960 x 1048 canvas. */
  images: [string, string, string];
  alt: string;
  caption: string;
  /** Its tilt, as a Tailwind class. */
  tilt: string;
  /** How much of the canvas' height the sticker covers, in percent. Below it the canvas is empty. */
  covers: number;
  /** For the first screen: load the image at once, before others. */
  priority?: boolean;
  className?: string;
  style?: React.CSSProperties;
};

/**
 * A halftone photo as a sticker on the page: tilted, inside straight crop marks, with a small label
 * under it, drifting with the mouse. Its edge is the accent color (recolored from white, only the
 * band that touches the outside), and its top and right edges are cut straight on purpose: on the
 * canvas it covers x 12-100% and y from 0 (physical sides, like the image).
 */
export default function Sticker({ images, alt, caption, tilt, covers, priority, className = '', style }: StickerProps) {
  const drift = useDrift<HTMLDivElement>();
  return (
    <figure className={`mx-auto w-full max-w-[460px] px-3 ${className}`} style={style}>
      <div className="relative">
        <div ref={drift} className="sticker-drift">
          <img
            src={images[1]}
            srcSet={`${images[0]} 480w, ${images[1]} 720w, ${images[2]} 960w`}
            sizes="(min-width: 1024px) 460px, 90vw"
            width={960}
            height={1048}
            alt={alt}
            fetchPriority={priority ? 'high' : undefined}
            loading={priority ? undefined : 'lazy'}
            draggable={false}
            className={`block h-auto w-full select-none ${tilt}`}
          />
        </div>
        {/* Around the sticker itself, not the image's empty margin. */}
        <CropMarks className="right-[-12px] top-[-12px] w-[calc(88%+24px)]" style={{ height: `calc(${covers}% + 24px)` }} />
      </div>
      {/* Pulled up over the image's empty bottom margin to sit just under the crop marks, and
          centered on the sticker, not on the image. Margins in % count from the width. */}
      <figcaption className="pl-[12%]" style={{ marginTop: `calc(${(((covers - 100) * 1048) / 960).toFixed(1)}% + 1.25rem)` }}>
        <p dir="ltr" className="text-center font-mono text-label text-muted">
          {bidi(caption)}
        </p>
      </figcaption>
    </figure>
  );
}
