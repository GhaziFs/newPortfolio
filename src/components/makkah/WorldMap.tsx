import type { CSSProperties } from 'react';
import { LAT0, LON0, STEP, WORLD } from './worldDots';

const CELL = 10; // px between dots, in the drawing's own units
const x = (lon: number) => ((lon - LON0) / STEP) * CELL;
const y = (lat: number) => ((LAT0 - lat) / STEP) * CELL;

// One path for the whole map: every dot is a zero-length line with round ends.
const DOTS = WORLD.flatMap((row, r) =>
  [...row].flatMap((c, i) => (c === '#' ? [`M${i * CELL} ${r * CELL}h0`] : [])),
).join('');

const MAKKAH = { x: x(39.8262), y: y(21.4225) };

// Longitude and latitude of where each line ends, spread over every continent.
const ENDS: [number, number][] = [
  [106.8, -6.2], // Jakarta
  [-0.1, 51.5], // London
  [3.4, 6.5], // Lagos
  [116.4, 39.9], // Beijing
  [18.4, -33.9], // Cape Town
  [-74, 40.7], // New York
  [151.2, -33.9], // Sydney
  [-46.6, -23.5], // São Paulo
  [82.9, 55], // Novosibirsk
  [-118.2, 34], // Los Angeles
];

const ROUTES = ENDS.map(([lon, lat], i) => {
  const end = { x: x(lon), y: y(lat) };
  const length = Math.hypot(end.x - MAKKAH.x, end.y - MAKKAH.y);
  // Curved upward, more for a longer line, like a flight route.
  const bend = { x: (end.x + MAKKAH.x) / 2, y: Math.max(-40, (end.y + MAKKAH.y) / 2 - length * 0.32) };
  return {
    end,
    d: `M${MAKKAH.x} ${MAKKAH.y}Q${bend.x} ${bend.y} ${end.x} ${end.y}`,
    style: { '--delay': `${0.1 + i * 0.07}s` } as CSSProperties,
  };
});

/**
 * The world in halftone dots, with dotted accent lines from Makkah to every continent. Decorative.
 * The lines are drawn once an ancestor gets data-seen (src/index.css). A map does not flip in RTL.
 */
export default function WorldMap({ className = '' }: { className?: string }) {
  return (
    <svg viewBox={`-10 -50 ${144 * CELL + 10} 590`} aria-hidden="true" className={className} fill="none" strokeLinecap="round">
      <path d={DOTS} className="stroke-line" strokeWidth={5.6} />
      <mask id="makkah-routes" maskUnits="userSpaceOnUse" x={-10} y={-50} width={1460} height={600}>
        {ROUTES.map((r) => (
          <path key={r.d} d={r.d} pathLength={1} className="makkah-route" style={r.style} stroke="white" strokeWidth={12} strokeLinecap="butt" />
        ))}
      </mask>
      <g className="stroke-accent" strokeWidth={4.5} strokeDasharray="0 10" mask="url(#makkah-routes)">
        {ROUTES.map((r) => (
          <path key={r.d} d={r.d} />
        ))}
      </g>
      {ROUTES.map((r) => (
        <circle key={r.d} cx={r.end.x} cy={r.end.y} r={7} className="makkah-end fill-accent" style={r.style} />
      ))}
      <circle cx={MAKKAH.x} cy={MAKKAH.y} r={20} className="fill-paper stroke-accent" strokeWidth={4} />
      <circle cx={MAKKAH.x} cy={MAKKAH.y} r={10} className="fill-accent" />
    </svg>
  );
}
