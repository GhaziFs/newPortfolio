import React from 'react';
import { bidi } from '../../src/lib/bidi';
import { Picture, Quote, clients, heading, useSeen, type Client } from './shared';

const CORNERS = ['start-0 top-0 border-s border-t', 'end-0 top-0 border-e border-t', 'start-0 bottom-0 border-s border-b', 'end-0 bottom-0 border-e border-b'];

function Row({ client, index }: { client: Client; index: number }) {
  const [ref, seen] = useSeen<HTMLElement>();
  const flip = index % 2 === 1;
  return (
    <figure
      ref={ref}
      data-seen={seen || undefined}
      className={`enter-on-view grid items-center gap-10 lg:gap-16 ${flip ? 'lg:grid-cols-[1fr_auto]' : 'lg:grid-cols-[auto_1fr]'}`}
    >
      <div aria-hidden="true" className={`enter-rise relative w-fit p-3 ${flip ? 'lg:order-last' : ''}`}>
        {CORNERS.map((corner) => (
          <span key={corner} className={`absolute size-4 border-ink ${corner}`} />
        ))}
        <Picture client={client} className={`w-36 rounded-sm border-4 border-sticker sm:w-48 lg:w-60 ${flip ? 'rotate-2' : '-rotate-2'}`} />
      </div>
      <div className="enter-rise" style={{ '--delay': '0.12s' } as React.CSSProperties}>
        <blockquote className="max-w-read text-body sm:text-lead sm:leading-loose">
          <Quote client={client} />
        </blockquote>
        <figcaption className="mt-6">
          <span className="block text-h3 font-bold">{bidi(client.name)}</span>
          <span className="block text-small text-muted">{bidi(client.title)}</span>
        </figcaption>
      </div>
    </figure>
  );
}

/** Option 2: no cards. Large words on the page, mirrored row by row like the hero and Makkah. */
export default function Quotes() {
  return (
    <section className="overflow-hidden bg-paper py-section text-ink">
      <div className="mx-auto max-w-6xl px-gutter">
        <h2 className="text-h2 font-bold">{bidi(heading)}</h2>
        <div className="mt-14 space-y-20 lg:space-y-24">
          {clients.map((client, i) => (
            <Row key={client.id} client={client} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
