import React, { useState } from 'react';
import { bidi } from '../../src/lib/bidi';
import type { Testimonial } from '../../src/types';
import { Avatar, Section, testimonials, useMedia } from './shared';

const code = (index: number) => `REF-${String(index + 1).padStart(2, '0')}`;

type CardProps = {
  item: Testimonial;
  index: number;
  /** In the stack on small screens: where the card is, and what a tap does. */
  stack?: { front: boolean; moved: boolean; onSwap: () => void };
};

function Card({ item, index, stack }: CardProps) {
  const name = <span className="block text-body font-bold sm:text-h3">{bidi(item.name)}</span>;
  return (
    <article
      data-front={stack ? stack.front : undefined}
      data-moved={stack?.moved || undefined}
      onClick={stack?.onSwap}
      className={stack ? 'index-card-stacked relative cursor-pointer' : `relative ${index % 2 ? 'mt-10 rotate-1' : '-rotate-1'}`}
      style={{ '--side': index % 2 ? -1 : 1 } as React.CSSProperties}
    >
      <div aria-hidden="true" className="halftone absolute inset-0 translate-x-2 translate-y-2.5 rounded-sm text-muted" />
      <div data-theme="light" className="relative flex h-full flex-col rounded-sm border-2 border-ink bg-surface text-ink">
        {/* The head: the file's title and number, over the card's one accent line. */}
        <header className="flex h-[5.5rem] shrink-0 items-center justify-between gap-3 border-b-2 border-accent ps-5 pe-28 sm:ps-7 sm:pe-36">
          <h3>
            {stack ? (
              // The card itself takes the tap; the button is for the keyboard and screen readers.
              <button type="button" aria-expanded={stack.front} className="cursor-pointer text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text">
                {name}
              </button>
            ) : (
              name
            )}
            <span className="block text-label text-muted">{bidi(item.title)}</span>
          </h3>
          <span dir="ltr" className="shrink-0 font-mono text-label font-medium">
            {code(index)}
          </span>
        </header>
        <Avatar src={item.avatar} className={`absolute end-4 top-3 w-20 sm:end-6 sm:w-24 ${index % 2 ? '-rotate-3' : 'rotate-3'}`} />
        <blockquote className="index-lines mt-6 grow px-5 pb-8 text-[1.0625rem] sm:px-7 sm:text-body">{bidi(item.quote)}</blockquote>
      </div>
    </article>
  );
}

/** C. Index cards from the archive: side by side on large screens, a stack of two on small ones. */
export default function IndexCards() {
  const wide = useMedia('(min-width: 64rem)');
  const [front, setFront] = useState(0);
  const [moved, setMoved] = useState(false);

  if (wide) {
    return (
      <Section>
        <div className="grid grid-cols-2 items-start gap-14">
          {testimonials.map((item, i) => (
            <Card key={item.name} item={item} index={i} />
          ))}
        </div>
      </Section>
    );
  }
  const swap = () => {
    setMoved(true);
    setFront((front + 1) % testimonials.length);
  };
  return (
    <Section>
      {/* Both cards share one cell, so they are the same size and a swap never moves the page. */}
      <div className="index-stack mx-auto grid max-w-xl">
        {testimonials.map((item, i) => (
          <Card key={item.name} item={item} index={i} stack={{ front: i === front, moved, onSwap: swap }} />
        ))}
      </div>
    </Section>
  );
}
