import { useState } from 'react';
import { content } from '../../content';
import LogoMark from '../brand/LogoMark';
import { face, ROWS, type CharKey } from './layout';
import Paper, { MESSAGE_LINES } from './Paper';
import { useTypewriter, type Typewriter } from './useTypewriter';
import './typewriter.css';

const { form } = content.contact;

export type Body = 'olive' | 'ink' | 'signal';

// The type bars, fanned out in the basket.
const BARS = Array.from({ length: 35 }, (_, i) => {
  const a = ((i - 17) / 17) * 62 * (Math.PI / 180);
  const at = (r: number) => `${(360 + Math.sin(a) * r * 1.35).toFixed(1)} ${(652 - Math.cos(a) * r).toFixed(1)}`;
  return `M${at(66)}L${at(112)}`;
}).join('');

function Key({ id, tw, className = '', children }: { id: string; tw: Typewriter; className?: string; children?: React.ReactNode }) {
  return (
    <button {...tw.key(id)} className={`tw-key ${className}`}>
      <span className="tw-cap">
        <span className="tw-face">{children}</span>
      </span>
    </button>
  );
}

/**
 * The typewriter, drawn in SVG and CSS. Every color is a --tw-* variable (typewriter.css), and
 * `body` picks one of three sets. The carriage, with the paper in it, slides so that the letter
 * being typed stays near the middle: left for English, right for Arabic. The paper climbs line by line.
 */
export default function CodeTypewriter({ body = 'olive' }: { body?: Body }) {
  const tw = useTypewriter();
  const [{ lines, x }, setTyped] = useState({ lines: 1, x: 0.5 });
  const [r1, r2, r3, r4] = ROWS;
  const chars = (row: CharKey[]) =>
    row.map((k) => (
      <Key key={k.id} id={k.id} tw={tw}>
        {face(k, tw.lang, tw.shift)}
      </Key>
    ));

  return (
    <div className="tw" data-body={body} ref={tw.root}>
      <div className="tw-machine" style={{ '--slide': 0.5 - x, '--lines': Math.min(MESSAGE_LINES, Math.max(5, lines)) } as React.CSSProperties}>
        <div className="tw-carriage">
          <svg viewBox="0 0 720 120" className="tw-platen" aria-hidden="true">
            <defs>
              <linearGradient id="tw-rubber" x2="0" y2="1">
                <stop offset="0" className="tw-rubber-1" />
                <stop offset=".22" className="tw-rubber-2" />
                <stop offset=".55" className="tw-rubber-1" />
                <stop offset="1" className="tw-rubber-3" />
              </linearGradient>
              <linearGradient id="tw-steel" x2="0" y2="1">
                <stop offset="0" className="tw-metal-2" />
                <stop offset=".25" className="tw-metal-1" />
                <stop offset=".6" className="tw-metal-2" />
                <stop offset="1" className="tw-metal-3" />
              </linearGradient>
              <linearGradient id="tw-frame" x2="0" y2="1">
                <stop offset="0" className="tw-body-1" />
                <stop offset=".3" className="tw-body-2" />
                <stop offset="1" className="tw-body-3" />
              </linearGradient>
              <pattern id="tw-ribs" width="6" height="8" patternUnits="userSpaceOnUse">
                <path d="M0 0H6" className="tw-shade" strokeWidth="4" />
              </pattern>
            </defs>
            {/* Return lever, knobs, frame and roller. */}
            <path d="M62 38C40 30 26 14 14 4" fill="none" stroke="url(#tw-steel)" strokeWidth="7" strokeLinecap="round" />
            <circle cx="14" cy="6" r="8" className="tw-metal-fill" />
            {[8, 680].map((kx) => (
              <g key={kx}>
                <rect x={kx + (kx < 99 ? 26 : -26)} y="60" width="32" height="12" fill="url(#tw-steel)" />
                <rect x={kx} y="36" width="32" height="60" rx="7" fill="url(#tw-rubber)" />
                <rect x={kx} y="40" width="32" height="52" fill="url(#tw-ribs)" />
              </g>
            ))}
            <rect x="72" y="32" width="576" height="70" fill="url(#tw-rubber)" />
            {[54, 640].map((fx) => (
              <path key={fx} d={`M${fx} 108V30Q${fx} 16 ${fx + 13} 16Q${fx + 26} 16 ${fx + 26} 30V108Z`} fill="url(#tw-frame)" className="tw-edge" />
            ))}
          </svg>
          <Paper tw={tw} onType={setTyped} className="tw-paper-code" />
          <svg viewBox="0 0 720 30" className="tw-bail" aria-hidden="true">
            <rect x="66" y="12" width="588" height="6" rx="3" fill="url(#tw-steel)" />
            <rect x="188" y="5" width="34" height="20" rx="4" fill="url(#tw-steel)" className="tw-edge" />
            <rect x="498" y="5" width="34" height="20" rx="4" fill="url(#tw-steel)" className="tw-edge" />
          </svg>
        </div>

        <svg viewBox="0 500 720 460" className="tw-body" aria-hidden="true">
          <defs>
            <linearGradient id="tw-deck" x2="0" y2="1">
              <stop offset="0" className="tw-body-1" />
              <stop offset=".12" className="tw-body-2" />
              <stop offset="1" className="tw-body-3" />
            </linearGradient>
            <linearGradient id="tw-front" x2="0" y2="1">
              <stop offset="0" className="tw-body-1" />
              <stop offset=".05" className="tw-body-2" />
              <stop offset=".8" className="tw-body-2" />
              <stop offset="1" className="tw-body-3" />
            </linearGradient>
            <linearGradient id="tw-sides">
              <stop offset="0" stopColor="#000" stopOpacity=".5" />
              <stop offset=".05" stopColor="#fff" stopOpacity=".14" />
              <stop offset=".12" stopColor="#000" stopOpacity="0" />
              <stop offset=".88" stopColor="#000" stopOpacity="0" />
              <stop offset=".95" stopColor="#fff" stopOpacity=".1" />
              <stop offset="1" stopColor="#000" stopOpacity=".55" />
            </linearGradient>
            <radialGradient id="tw-spool" cx=".4" cy=".25" r=".9">
              <stop offset="0" className="tw-metal-1" />
              <stop offset=".6" className="tw-metal-2" />
              <stop offset="1" className="tw-metal-3" />
            </radialGradient>
          </defs>
          {/* The front, then the deck over its top edge. */}
          <path d="M40 632H680L713 915Q716 948 684 948H36Q4 948 7 915Z" fill="url(#tw-front)" className="tw-edge" />
          <path d="M40 632H680L713 915Q716 948 684 948H36Q4 948 7 915Z" fill="url(#tw-sides)" />
          <path d="M50 560Q52 536 80 536H640Q668 536 670 560L684 640Q684 652 670 652H50Q36 652 36 640Z" fill="url(#tw-deck)" className="tw-edge" />
          <path d="M50 560Q52 536 80 536H640Q668 536 670 560L684 640Q684 652 670 652H50Q36 652 36 640Z" fill="url(#tw-sides)" />
          <path d="M46 641H674" className="tw-shine" strokeWidth="2" />
          {/* Type basket. */}
          <path d="M196 536H524Q516 596 470 604H250Q204 596 196 536Z" className="tw-hole" />
          <clipPath id="tw-basket">
            <path d="M196 530H524Q516 596 470 603H250Q204 596 196 530Z" />
          </clipPath>
          <g clipPath="url(#tw-basket)">
            <path d={BARS} className="tw-bars" strokeWidth="4" strokeLinecap="round" />
          </g>
          {/* Ribbon spools. */}
          {[128, 592].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy="574" rx="60" ry="26" className="tw-hole" />
              <ellipse cx={cx} cy="566" rx="50" ry="21" className="tw-metal-dark" />
              <ellipse cx={cx} cy="560" rx="50" ry="21" fill="url(#tw-spool)" />
              <ellipse cx={cx} cy="559" rx="9" ry="4" className="tw-hole" />
            </g>
          ))}
          <rect x="316" y="611" width="88" height="25" rx="5" fill="url(#tw-steel)" className="tw-edge" />
          {/* The well the keys stand in. */}
          <path d="M46 668H674L692 906Q693 930 670 930H50Q27 930 28 906Z" className="tw-hole" />
          <path d="M46 668H674L692 906Q693 930 670 930H50Q27 930 28 906Z" fill="none" className="tw-lip" strokeWidth="3" />
        </svg>
        <span className="tw-badge" aria-hidden="true">
          <LogoMark className="h-full w-auto" />
        </span>
        <span className="tw-bar" aria-hidden="true" />

        {/* The drawn keys are for mouse and touch: screen readers and keyboards use the fields. */}
        <div className="tw-keys" dir="ltr" aria-hidden="true" data-lang={tw.lang}>
          <div>{chars(r1)}</div>
          <div>{chars(r2)}</div>
          <div>
            {chars(r3)}
            <Key id="enter" tw={tw} className="tw-action">↵</Key>
          </div>
          <div>
            <Key id="shift" tw={tw} className="tw-action">⇧</Key>
            {chars(r4)}
            <Key id="back" tw={tw} className="tw-action">⌫</Key>
          </div>
          <div>
            <Key id="lang" tw={tw} className="tw-action tw-lang">{tw.lang === 'ar' ? 'EN' : 'ع'}</Key>
            <Key id="space" tw={tw} className="tw-space">{form.space}</Key>
          </div>
        </div>
      </div>
    </div>
  );
}
