import React, { useEffect, useRef } from 'react';
import { content } from '../../content';
import { bidi } from '../../lib/bidi';
import s480 from '../../assets/sticker/ghazi-sticker-480.webp';
import s720 from '../../assets/sticker/ghazi-sticker-720.webp';
import s960 from '../../assets/sticker/ghazi-sticker-960.webp';
import a480 from '../../assets/sticker/ghazi-sticker-accent-480.webp';
import a720 from '../../assets/sticker/ghazi-sticker-accent-720.webp';
import a960 from '../../assets/sticker/ghazi-sticker-accent-960.webp';

// Ghazi as a halftone sticker with a white edge, on a transparent background. Its top and right
// edges are cut straight on purpose (the image is 960 x 1048, the sticker reaches x 960 and y 0).

// TRIAL: the same sticker with its white edge recolored to the accent (#FF4F1F). Made from the
// original by recoloring only the white band joined to the outside, so white inside the photo
// stays white. Keep one edge once Ghazi decides, and delete the other files.
const EDGES = {
  white: [s480, s720, s960],
  accent: [a480, a720, a960],
} as const;

export function StickerImage({
  className = '',
  sizes,
  edge = 'white',
}: {
  className?: string;
  sizes: string;
  edge?: keyof typeof EDGES;
}) {
  const [small, medium, large] = EDGES[edge];
  return (
    <img
      src={medium}
      srcSet={`${small} 480w, ${medium} 720w, ${large} 960w`}
      sizes={sizes}
      width={960}
      height={1048}
      alt={content.hero.photoAlt}
      fetchPriority="high"
      draggable={false}
      className={`select-none ${className}`}
    />
  );
}

/** How far the sticker drifts with the mouse, in px, at most. */
const DRIFT = 6;

/** Makes the element drift a few px against the mouse. Only with a mouse, never with reduced motion. */
export function useDrift<T extends HTMLElement>() {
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
export function CropMarks({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute text-ink ${className}`}>
      <span className="absolute start-0 top-0 size-4 border-s border-t border-current" />
      <span className="absolute end-0 top-0 size-4 border-e border-t border-current" />
      <span className="absolute bottom-0 start-0 size-4 border-b border-s border-current" />
      <span className="absolute bottom-0 end-0 size-4 border-b border-e border-current" />
    </div>
  );
}

export function Caption({ className = '' }: { className?: string }) {
  return (
    <p dir="ltr" className={`font-mono text-label ${className}`}>
      {bidi(content.hero.photoCaption)}
    </p>
  );
}
