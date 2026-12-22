import React from 'react';
import { bidi } from '../../src/lib/bidi';
import { Picture, clients, heading, useSeen, type Client } from './shared';

/** A postmark over the stamp's corner: the letter's number, like PRJ-01 on the folders. */
const Postmark = ({ code }: { code: string }) => (
  <svg viewBox="0 0 150 72" aria-hidden="true" className="w-32 text-ink sm:w-36" fill="none" stroke="currentColor" strokeWidth={1.5}>
    <circle cx="36" cy="36" r="33" />
    <circle cx="36" cy="36" r="25" />
    <text x="36" y="40" textAnchor="middle" className="fill-current font-mono" stroke="none" fontSize="12" fontWeight="500">
      {code}
    </text>
    {[16, 27, 38, 49].map((y) => (
      <path key={y} d={`M72 ${y}q9.5 -7 19 0t19 0t19 0t19 0`} />
    ))}
  </svg>
);

function Letter({ client, index }: { client: Client; index: number }) {
  const [ref, seen] = useSeen<HTMLElement>();
  const code = `LTR-${String(index + 1).padStart(2, '0')}`;
  const side = 'border-x-2 border-ink bg-surface px-6 sm:px-8';
  return (
    <figure
      ref={ref}
      data-seen={seen || undefined}
      className={`letter relative flex flex-col ${index % 2 ? 'lg:mt-14 lg:rotate-1' : 'lg:-rotate-1'}`}
      style={{ '--delay': `${index * 0.15}s` } as React.CSSProperties}
    >
      <div aria-hidden="true" className="letter-shadow halftone absolute inset-0 translate-x-2 translate-y-2.5 rounded-sm text-muted" />
      {/* Three panels, folded where a letter folds: the stamp, the words, the signature. */}
      <div data-theme="light" className="relative flex grow flex-col text-ink">
        <div aria-hidden="true" className={`flex items-start justify-between rounded-t-sm border-t-2 pt-6 pb-6 ${side}`}>
          <div className="stamp-edge relative z-10 rotate-2">
            <div className="stamp bg-accent">
              <Picture client={client} className="w-20 sm:w-24" />
            </div>
          </div>
          <div dir="ltr" className="mt-3 -rotate-6">
            <Postmark code={code} />
          </div>
        </div>
        <blockquote className={`letter-fold grow border-t border-t-line pt-6 pb-7 text-body ${side}`}>{bidi(client.quote)}</blockquote>
        <figcaption className={`letter-fold letter-fold-last rounded-b-sm border-t border-b-2 border-t-line pt-4 pb-5 ${side}`}>
          <span className="block text-h3 font-bold">{bidi(client.name)}</span>
          <span className="block text-small text-muted">{bidi(client.title)}</span>
        </figcaption>
      </div>
    </figure>
  );
}

/** Option 1: the letters that came back. The next section is where the visitor writes theirs. */
export default function Letters() {
  return (
    <section className="overflow-hidden bg-paper py-section text-ink">
      <div className="mx-auto max-w-6xl px-gutter">
        <h2 className="text-h2 font-bold">{bidi(heading)}</h2>
        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:items-start lg:gap-14">
          {clients.map((client, i) => (
            <Letter key={client.id} client={client} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
