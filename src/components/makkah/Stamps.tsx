import type { CSSProperties, ReactNode } from 'react';
import { content } from '../../content';
import { bidi } from '../../lib/bidi';

const { stamps } = content.makkah;

function Stamp({ children, className, tilt, delay, wear }: { children: ReactNode; className: string; tilt: string; delay: string; wear: string }) {
  return (
    <li
      className={`makkah-stamp flex shrink-0 flex-col items-center justify-center border-[3px] border-current text-center font-bold outline-1 -outline-offset-8 outline-current ${className}`}
      style={{ '--tilt': tilt, '--delay': delay, '--wear': wear } as CSSProperties}
    >
      {children}
    </li>
  );
}

/** Three worn passport stamps, words only. On the accent panel (computers) all are in ink. */
export default function Stamps({ className = '' }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-ink lg:text-on-accent ${className}`}>
      <Stamp className="size-28 rounded-full text-h3" tilt="-11deg" delay="1s" wear="0 0">
        {bidi(stamps.hajj)}
      </Stamp>
      <Stamp className="h-20 rounded-sm px-5 text-small text-accent-text lg:text-on-accent" tilt="6deg" delay="1.2s" wear="-7rem -4rem">
        {bidi(stamps.makkah)}
      </Stamp>
      <Stamp className="h-28 rounded-[50%] px-8" tilt="-5deg" delay="1.4s" wear="-1rem -11rem">
        <span className="text-h3 leading-tight">{bidi(stamps.minhaj)}</span>
        {/* The dot sits between two rules: alone, it would read as a letter's dot. */}
        <span className="my-1 flex items-center gap-2 leading-none before:h-px before:w-8 before:bg-current after:h-px after:w-8 after:bg-current">
          ·
        </span>
        <span className="text-label">{bidi(stamps.league)}</span>
      </Stamp>
    </ul>
  );
}
