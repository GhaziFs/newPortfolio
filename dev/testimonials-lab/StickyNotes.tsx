import { bidi } from '../../src/lib/bidi';
import type { Testimonial } from '../../src/types';
import { Avatar, Section, testimonials } from './shared';

/** A strip of tape: the board's one touch of the accent. */
const Tape = () => <span aria-hidden="true" className="note-tape absolute -top-4 left-1/2 z-10 h-8 w-28 -translate-x-1/2 -rotate-3 bg-accent" />;

/** A drawing pin seen from above. */
const Pin = () => (
  <span aria-hidden="true" className="absolute -top-3 left-1/2 z-10 grid size-7 -translate-x-1/2 place-items-center rounded-full border-2 border-sticker-ink bg-sticker">
    <span className="size-2.5 rounded-full bg-sticker-ink" />
  </span>
);

function Note({ item, index }: { item: Testimonial; index: number }) {
  const dark = index % 2 === 1;
  return (
    <figure className={`note relative w-full max-w-[27.5rem] ${dark ? 'rotate-2 lg:mt-14' : '-rotate-2'}`}>
      <div aria-hidden="true" className="note-shadow halftone absolute inset-0 text-muted" />
      {/* Square, and taller only when the words need it. One paper note and one ink note,
          with a light edge that keeps it apart from the board in dark mode. */}
      <div data-theme={dark ? 'dark' : 'light'} className={`note-paper relative flex aspect-square flex-col justify-between border-2 bg-surface p-6 pt-9 text-ink sm:p-8 sm:pt-10 ${dark ? 'border-ink' : 'border-line'}`}>
        {dark ? <Pin /> : <Tape />}
        <blockquote className="text-small sm:text-[1.0625rem]">{bidi(item.quote)}</blockquote>
        <figcaption className="mt-5 pe-20">
          <span className="block text-body font-bold">{bidi(item.name)}</span>
          <span className="block text-label text-muted">{bidi(item.title)}</span>
        </figcaption>
        <Avatar src={item.avatar} className={`absolute -end-3 -bottom-4 w-20 sm:-end-5 sm:w-24 ${dark ? '-rotate-6' : 'rotate-6'}`} />
      </div>
    </figure>
  );
}

/** B. Notes stuck on a pegboard. */
export default function StickyNotes() {
  return (
    <Section>
      <div className="note-board -mx-3 grid justify-items-center gap-14 rounded-card border-2 border-ink bg-surface px-5 py-12 sm:mx-0 sm:px-10 sm:py-16 lg:grid-cols-2 lg:items-start lg:gap-10">
        {testimonials.map((item, i) => (
          <Note key={item.name} item={item} index={i} />
        ))}
      </div>
    </Section>
  );
}
