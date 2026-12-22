import React, { useEffect, useRef, useState } from 'react';
import { content } from '../../src/content';
import { bidi } from '../../src/lib/bidi';
import ayman from '../../src/assets/AyamanAvatar.e721099550b5f9e0e6f4.png';
import knowledgeX from '../../src/assets/logoPrev.7f160c313d700b48045c.jpg';

const { items } = content.testimonials;

export type Client = {
  id: string;
  quote: string;
  name: string;
  title: string;
  /** Word for word from the quote. */
  phrase: string;
  image: string;
};

export const clients: Client[] = [
  { id: 'ayman', ...items.ayman, phrase: 'أبهرتنا النتائج إلى أبعد حد', image: ayman },
  { id: 'salwa', ...items.salwa, phrase: 'إضافة قيّمة لفريقنا', image: knowledgeX },
];

export const heading = content.testimonials.title;

/** True from the first time the element comes into view. */
export function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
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
  return [ref, seen] as const;
}

/** The client's picture, filling its box. Decorative: the name is always beside it. */
export const Picture = ({ client, className = '' }: { client: Client; className?: string }) => (
  <img
    src={client.image}
    alt=""
    draggable={false}
    className={`block aspect-square bg-sticker object-cover select-none ${className}`}
  />
);

/** The quote with its phrase underlined in the accent color. */
export function Quote({ client }: { client: Client }) {
  const [before, after] = client.quote.split(client.phrase);
  if (after === undefined) return <>{bidi(client.quote)}</>;
  return (
    <>
      {bidi(before)}
      <span className="font-semibold underline decoration-accent decoration-3 underline-offset-8">{bidi(client.phrase)}</span>
      {bidi(after)}
    </>
  );
}
