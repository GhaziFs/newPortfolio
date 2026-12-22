import React, { useRef, useState } from 'react';
import { bidi } from '../../src/lib/bidi';
import { Picture, clients, heading } from './shared';

/** Option 3: one voice at a time. Each client is a key; the pressed key's words are on the page. */
export default function Keys() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    // RTL: the next key is on the left.
    const step = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (active + step + clients.length) % clients.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section className="bg-paper py-section text-ink">
      <div className="mx-auto flex max-w-6xl flex-col items-center px-gutter text-center">
        <h2 className="text-h2 font-bold">{bidi(heading)}</h2>

        <div role="tablist" aria-label={heading} onKeyDown={onKeyDown} className="mt-10 grid w-full max-w-xl grid-cols-2 gap-3 sm:gap-5">
          {clients.map((client, i) => (
            <button
              key={client.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`client-tab-${client.id}`}
              aria-selected={i === active}
              aria-controls={`client-panel-${client.id}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className="client-key key-button flex cursor-pointer flex-col items-center gap-3 rounded-key border-2 border-line bg-surface p-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text sm:flex-row sm:text-start"
            >
              <Picture client={client} className="w-14 shrink-0 rounded-sm" />
              <span>
                <span className="block text-small font-bold">{bidi(client.name)}</span>
                <span className="block text-label text-muted">{bidi(client.title)}</span>
              </span>
            </button>
          ))}
        </div>

        {/* Both panels share one grid cell, so switching never moves the page. */}
        <div className="mt-12 grid">
          {clients.map((client, i) => (
            <div
              key={client.id}
              role="tabpanel"
              id={`client-panel-${client.id}`}
              aria-labelledby={`client-tab-${client.id}`}
              data-active={i === active || undefined}
              className="client-panel col-start-1 row-start-1 flex flex-col items-center"
            >
              <p aria-hidden="true" className="text-balance text-h2 font-bold sm:text-h1">
                «{bidi(client.phrase)}»
              </p>
              <blockquote className="mt-6 max-w-read text-body text-muted">{bidi(client.quote)}</blockquote>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
