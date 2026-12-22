import React, { useEffect, useRef, useState } from 'react';
import { content } from '../../src/content';
import { bidi } from '../../src/lib/bidi';
import type { Testimonial } from '../../src/types';
import ayman from '../../src/assets/AyamanAvatar.e721099550b5f9e0e6f4.png';
import knowledgeX from '../../src/assets/logoPrev.7f160c313d700b48045c.jpg';

const { title, items } = content.testimonials;

// The same data as src/components/Testimonials.tsx.
export const testimonials: Testimonial[] = [
  { ...items.ayman, avatar: ayman },
  { ...items.salwa, avatar: knowledgeX },
];

/** The section around each idea: the page's paper, and the heading from ar.ts. */
export const Section = ({ children }: { children: React.ReactNode }) => (
  <section className="overflow-hidden bg-paper py-section text-ink">
    <div className="mx-auto max-w-6xl px-gutter">
      <h2 className="text-h2 font-bold">{bidi(title)}</h2>
      <div className="mt-12">{children}</div>
    </div>
  </section>
);

/** The photo or logo on a small sticker with a white cut edge, like the logos on the folders.
 *  Decorative: the name is always beside it. */
export const Avatar = ({ src, className = '' }: { src: string; className?: string }) => (
  <img
    src={src}
    alt=""
    draggable={false}
    className={`block aspect-square shrink-0 rounded-key border-4 border-sticker bg-sticker object-cover shadow-sm shadow-ink/20 select-none ${className}`}
  />
);

export function useMedia(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    onChange();
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/** Calls back once, the first time the element comes into view. */
export function useOnView<T extends HTMLElement>(onView: (el: T) => void | (() => void)) {
  const ref = useRef<T>(null);
  const callback = useRef(onView);
  useEffect(() => {
    const el = ref.current!;
    let stop: void | (() => void);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        stop = callback.current(el);
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      stop?.();
    };
  }, []);
  return ref;
}
