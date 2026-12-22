import { bidi } from '../../src/lib/bidi';
import type { Testimonial } from '../../src/types';
import { Avatar, Section, testimonials, useOnView } from './shared';
import { typeOn } from './typeOn';
// The typewriter's fonts, and its paper's colors (.tw-paper).
import '../../src/components/typewriter/typewriter.css';

const TILTS = ['-rotate-[1.5deg]', 'rotate-[1.2deg]'];

function Letter({ item, index }: { item: Testimonial; index: number }) {
  const ref = useOnView<HTMLElement>(typeOn);
  return (
    <figure ref={ref} data-paper className={`relative ${TILTS[index % 2]} ${index % 2 ? 'lg:mt-12' : ''}`}>
      <div aria-hidden="true" className="halftone absolute inset-0 translate-x-2 translate-y-2.5 text-muted" />
      <div className="tw-paper typed-paper relative px-6 pt-10 pb-6 sm:px-10 sm:pt-14 sm:pb-8">
        <blockquote data-type className="typed text-body">
          {bidi(item.quote)}
        </blockquote>
        <figcaption className="mt-10 flex items-end justify-between gap-4">
          <span className="min-w-0">
            <span data-type className="typed block text-h3 font-bold">
              {bidi(item.name)}
            </span>
            <span data-type className="typed block text-small">
              {bidi(item.title)}
            </span>
          </span>
          <Avatar src={item.avatar} className="w-20 rotate-3 sm:w-24" />
        </figcaption>
      </div>
    </figure>
  );
}

/** A. Typed letters, on the contact section's typewriter paper. */
export default function TypedLetters() {
  return (
    <Section>
      <div className="grid gap-12 lg:grid-cols-2 lg:items-start lg:gap-14">
        {testimonials.map((item, i) => (
          <Letter key={item.name} item={item} index={i} />
        ))}
      </div>
    </Section>
  );
}
