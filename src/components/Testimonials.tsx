import type { Testimonial } from '../types';
import { content } from '../content';
import { bidi } from '../lib/bidi';
// WebP copies of the originals in src/assets/, small enough for a sticker.
import ayman from '../assets/clients/ayman.webp';
import knowledgeX from '../assets/clients/knowledgex.webp';

const { title, items } = content.testimonials;

const testimonials: Testimonial[] = [
  { ...items.ayman, avatar: ayman },
  { ...items.salwa, avatar: knowledgeX },
];

/** A strip of tape: the section's one touch of the accent. */
const Tape = () => <span aria-hidden="true" className="note-tape absolute -top-4 left-1/2 z-10 h-8 w-28 -translate-x-1/2 -rotate-3 bg-accent" />;

/** A drawing pin seen from above. */
const Pin = () => (
  <span aria-hidden="true" className="absolute -top-3 left-1/2 z-10 grid size-7 -translate-x-1/2 place-items-center rounded-full border-2 border-sticker-ink bg-sticker">
    <span className="size-2.5 rounded-full bg-sticker-ink" />
  </span>
);

/** One paper note with tape, then one ink note with a pin, and so on. */
function Note({ item, index }: { item: Testimonial; index: number }) {
  const ink = index % 2 === 1;
  return (
    <figure className={`note relative w-full max-w-[29rem] ${ink ? 'rotate-2 lg:mt-14' : '-rotate-2'}`}>
      <div aria-hidden="true" className="note-shadow halftone absolute inset-0 text-muted" />
      {/* Square, and taller only when the words need it (on phones). The ink note's light edge keeps
          it apart from the board in dark mode. */}
      <div
        data-theme={ink ? 'dark' : 'light'}
        className={`note-paper relative flex aspect-square flex-col justify-between border-2 bg-surface p-6 pt-9 text-ink sm:p-8 sm:pt-10 ${ink ? 'border-ink' : 'border-line'}`}
      >
        {ink ? <Pin /> : <Tape />}
        <blockquote className="text-body">{bidi(item.quote)}</blockquote>
        <figcaption className="mt-5 pe-20">
          <span className="block text-body font-bold">{bidi(item.name)}</span>
          <span className="block text-label text-muted">{bidi(item.title)}</span>
        </figcaption>
        {/* The photo or logo as a sticker on the corner. Decorative: the name is beside it. */}
        <img
          src={item.avatar}
          alt=""
          width={288}
          height={288}
          loading="lazy"
          decoding="async"
          draggable={false}
          className={`absolute -end-3 -bottom-4 size-20 rounded-key border-4 border-sticker bg-sticker object-cover shadow-sm shadow-ink/20 select-none sm:-end-5 sm:size-24 ${ink ? '-rotate-6' : 'rotate-6'}`}
        />
      </div>
    </figure>
  );
}

/** What clients say: notes stuck on a pegboard. */
export default function Testimonials() {
  return (
    <section id="testimonials" className="overflow-hidden bg-paper py-section text-ink">
      <div className="mx-auto max-w-6xl px-gutter">
        <h2 className="text-h2 font-bold">{bidi(title)}</h2>
        <div className="note-board -mx-3 mt-12 grid justify-items-center gap-14 rounded-card border-2 border-ink bg-surface px-5 py-12 sm:mx-0 sm:px-10 sm:py-16 lg:grid-cols-2 lg:items-start lg:gap-10">
          {testimonials.map((item, i) => (
            <Note key={item.name} item={item} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
