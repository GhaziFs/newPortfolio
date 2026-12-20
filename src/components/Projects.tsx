import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Project } from '../types';
import { content } from '../content';
import { bidi } from '../lib/bidi';
import ProjectFolder, { TILTS } from './projects/ProjectFolder';
import FileCover from './projects/FileCover';
// WebP copies of the logos, trimmed to their content (the originals stay in src/assets/).
import discoverMakkah from '../assets/projects/discover-makkah.webp';
import jathwah from '../assets/projects/jathwah.webp';
import daralrahmah from '../assets/daralrahmah.svg';
import alkashaf from '../assets/projects/alkashaf.webp';
import knowledgeX from '../assets/projects/knowledgex.webp';
import qoute from '../assets/projects/quote.webp';
import kerneltcs from '../assets/projects/kerneltics.webp';
import report from '../assets/projects/reports.webp';
import todo from '../assets/projects/todo.webp';
import wadiMakkah from '../assets/projects/wadi-makkah.webp';
import story from '../assets/projects/story.webp';

const { projects } = content;

// The order here is the order on the page.
const projectsData: Project[] = [
  {
    logo: discoverMakkah,
    ...projects.items.discoverMakkah,
    tags: [],
    liveUrl: 'https://drive.google.com/drive/folders/1xyuEE6HOsnqzjFXB77P6gjvvcFxkHGdx',
    repoUrl: '#',
  },
  {
    // A white logo: it needs the dark sticker.
    logo: jathwah,
    sticker: 'dark',
    ...projects.items.jathwah,
    tags: [],
    liveUrl: 'https://www.jathwah.sa/',
    repoUrl: '#',
  },
  {
    logo: daralrahmah,
    ...projects.items.darAlrahmah,
    tags: [],
    liveUrl: 'https://drconsultancy.sa/',
    repoUrl: '#',
  },
  {
    logo: alkashaf,
    ...projects.items.alkashaf,
    tags: [],
    liveUrl: 'https://blogs.alkashaf.com/',
    repoUrl: '#',
  },
  {
    logo: knowledgeX,
    ...projects.items.knowledgeX,
    tags: [],
    liveUrl: 'https://knowlegextest.vercel.app/',
    repoUrl: '#',
  },
  {
    logo: qoute,
    ...projects.items.quote,
    tags: [],
    liveUrl: 'https://get-quote-test.netlify.app/',
    repoUrl: '#',
  },
  {
    logo: kerneltcs,
    sticker: 'dark',
    ...projects.items.osul,
    tags: [],
    liveUrl: 'https://osol.kerneltics.com/',
    repoUrl: '#',
  },
  {
    logo: kerneltcs,
    sticker: 'dark',
    ...projects.items.photographer,
    tags: [],
    liveUrl: 'https://photographer.kerneltics.com/',
    repoUrl: '#',
  },
  {
    logo: report,
    ...projects.items.reports,
    tags: [],
    liveUrl: 'https://reports1.vercel.app/',
    repoUrl: '#',
  },
  {
    logo: todo,
    ...projects.items.todo,
    tags: [],
    liveUrl: 'https://ghazi-todo-app-tset.netlify.app/',
    repoUrl: '#',
  },
  {
    logo: wadiMakkah,
    ...projects.items.wadiMakkah,
    tags: [],
    liveUrl: 'https://summertrainner.wmitproj.com/#',
    repoUrl: '#',
  },
  {
    logo: story,
    ...projects.items.story,
    tags: [],
    liveUrl: '#https://github.com/Ghazi18',
    repoUrl: '#',
  },
];

// Opening (scrolling down): one progress (0 closed, 1 open) runs in time. The lid opens over the
// first LID_END, then each project flies out in turn, taking FLY of the progress, the first at START.
const LID_END = 0.12;
const START = 0.1;
const FLY = 0.32;
const OPEN_MS = 1800;
// Closing (scrolling up) follows the scroll instead; see `gather` below.
const TURN = 50; // px the scroll must go the other way to count as a change of direction
const JUMP_SPEED = 5; // px per ms: faster than this is a jump (a header link, Home), not reading
// The closing has a zone of its own, above the projects: it starts when the first row's top comes
// down past ZONE_START of the screen. Below that the visitor is browsing and nothing moves.
const ZONE_START = 0.5;
const ZONE_MIN = 0.5; // the zone's least length, in screens, so the closing is never abrupt
const GATHER_END = 0.78; // by this much of the closing every project is in the pile...
const GATHER_FLY = 0.5; // ...each taking this much of it on its way, one after another
const MERGE_END = 0.92; // then the pile goes into the file, and the lid closes over the rest
const PILE = 0.62; // where the pile waits on the screen until the file comes down to it
const GRID_ID = 'projects-grid';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
/** How far v is from a to b, 0 to 1. */
const between = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
/** A gentle curve: a steep one would throw a project across the screen on one turn of the wheel. */
const easeInOut = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

/** Where things are on the page, measured once (and again when the layout changes). */
type Layout = {
  header: number;
  vh: number;
  /** Middle of the file, as page coordinates. */
  fx: number;
  fy: number;
  fileTop: number;
  fileH: number;
  sectionTop: number;
  /** Top of the first row, and the height of a project. */
  rowTop: number;
  itemH: number;
  /** Middle of each project's place, as page coordinates. */
  places: { x: number; y: number }[];
};

type Mode = 'closed' | 'opening' | 'open' | 'gather';

/**
 * The work, as one big file that holds every project. Scrolling down to it opens it by itself: the
 * lid, then the projects fly out to their places one after another. While the visitor browses the
 * rows, up or down, they stay still. Scrolling up past the first row gathers them back, step by step
 * with the scroll: into a pile under the file, then into the file, and the lid closes. A click
 * on the closed file opens it; nothing but scrolling closes it. The page never scrolls by itself.
 * Every project is in the page all along; with reduced motion the file is always open.
 */
const Projects: React.FC = () => {
  const [open, setOpen] = useState<number | null>(null);
  const [fileOpen, setFileOpen] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const flyers = useRef<(HTMLDivElement | null)[]>([]);
  const engine = useRef<{ open: () => void; showNow: () => void }>({ open: () => {}, showNow: () => {} });

  // A tap or click anywhere outside the open folder closes it.
  useEffect(() => {
    if (open === null) return;
    const onDown = (e: PointerEvent) => {
      if (!document.getElementById(`project-${open}`)?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  useLayoutEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const list = () => items.current.filter((li): li is HTMLLIElement => !!li);
    let L: Layout;
    let mode: Mode = 'closed';
    let progress = 0; // of the opening
    let last = 0;
    let raf = 0;
    let drawQueued = 0;
    // The gathering runs from the scroll position where it began (s1, everything in place) up to
    // s0 (everything in the file).
    let s1 = 0;
    let s0 = 0;
    // Scroll direction, which turns only after TURN px the other way.
    let direction: 'down' | 'up' = 'down';
    let turnFrom = window.scrollY;
    // Recent scroll positions, to tell a jump from reading: the speed is taken over at least
    // 60 ms, since two scroll events can come a millisecond apart.
    let trail: { t: number; y: number }[] = [];
    let measuredAt = 0;
    // A jump lasts until the scroll stops, so its slow start and end don't play anything either.
    let jumping = false;
    let settle = 0;
    let isOpen = false;

    const announce = (o: boolean) => {
      if (o !== isOpen) setFileOpen((isOpen = o));
    };

    const measure = () => {
      const s = window.scrollY;
      const c = cover.current!.getBoundingClientRect();
      const g = list().map((li) => li.getBoundingClientRect());
      L = {
        header: document.querySelector('header')?.getBoundingClientRect().height ?? 0,
        vh: window.innerHeight,
        fx: c.left + c.width / 2,
        fy: c.top + s + c.height * 0.55,
        fileTop: c.top + s,
        fileH: c.height,
        sectionTop: stage.current!.getBoundingClientRect().top + s,
        rowTop: g[0].top + s,
        itemH: g[0].height,
        places: g.map((r) => ({ x: r.left + r.width / 2, y: r.top + s + r.height / 2 })),
      };
    };

    // Writes one project's flyer. Attributes change only when their state does.
    const put = (i: number, transform: string, opacity: number, flying: boolean) => {
      const li = items.current[i]!;
      const flyer = flyers.current[i]!;
      if (!flying) {
        if ('flying' in li.dataset) {
          delete li.dataset.flying;
          flyer.style.transform = flyer.style.opacity = '';
        }
        return;
      }
      if (!('flying' in li.dataset)) li.dataset.flying = '';
      flyer.style.transform = transform;
      flyer.style.opacity = String(opacity);
    };
    const setMoving = (moving: boolean) => {
      if (moving !== 'moving' in stage.current!.dataset) {
        if (moving) stage.current!.dataset.moving = '';
        else delete stage.current!.dataset.moving;
      }
    };
    const setLid = (lid: number) => cover.current!.style.setProperty('--lid', String(lid));

    // The opening, at progress p: from the file's middle out to each place.
    const drawOpening = (p: number) => {
      const n = L.places.length;
      const step = (1 - START - FLY) / Math.max(1, n - 1);
      setLid(clamp(p / LID_END));
      let moving = false;
      L.places.forEach((pl, i) => {
        const t = clamp((p - START - i * step) / FLY);
        if (t >= 0.999) return put(i, '', 1, false);
        const k = 1 - easeOut(t);
        const rot = TILTS[i % TILTS.length] * 4 * k;
        put(i, `translate3d(${(L.fx - pl.x) * k}px, ${(L.fy - pl.y) * k}px, 0) scale(${0.28 + 0.72 * (1 - k)}) rotate(${rot}deg)`, clamp(t / 0.2), true);
        moving ||= t > 0;
      });
      setMoving(moving);
    };

    // The gathering at scroll position s. The last project goes first and the first row last, each
    // to a pile under the file; those below the screen come up from its bottom edge. The pile waits
    // at PILE of the screen until the file comes down to it, then goes ahead of the file, and at
    // the end goes into it as the lid closes.
    // Nothing is measured here: only the scroll position is read.
    const gather = (s: number) => {
      const q = clamp((s1 - s) / (s1 - s0)); // 0 where it began, 1 when the file is closed
      const n = L.places.length;
      const step = (GATHER_END - GATHER_FLY) / Math.max(1, n - 1);
      const fileY = L.fy - s;
      const pileScale = L.vh > 700 && window.innerWidth >= 640 ? 0.5 : 0.6;
      const half = (L.itemH * pileScale) / 2;
      const dockY = L.header + (L.vh - L.header) * PILE;
      const pileY = Math.min(Math.max(dockY, L.fileTop + L.fileH - s + half + 48), L.vh - half - 16);
      const m = easeInOut(between(q, GATHER_END, MERGE_END));
      setLid(1 - between(q, MERGE_END - 0.04, 1));
      L.places.forEach((pl, i) => {
        const k = n - 1 - i; // its turn, and its place in the pile from the bottom
        const g = between(q, k * step, k * step + GATHER_FLY);
        if (g <= 0) {
          stack(i, false);
          return put(i, '', 1, false);
        }
        const e = easeInOut(g);
        stack(i, true, e > 0.5);
        const y = pl.y - s; // where its place is on the screen now
        const from = Math.min(y, L.vh + L.itemH / 2 + 16); // just out of sight, if it is further down
        const X = pl.x + (L.fx + (k % 2 ? 6 : -6) - pl.x) * e;
        const Y = from + (pileY - (k % 6) * 7 - from) * e;
        const scale = (1 + (pileScale - 1) * e) * (1 + (0.28 / pileScale - 1) * m);
        const rot = (k % 2 ? 1 : -1) * (3 + (k % 3) * 2) * e;
        put(i, `translate3d(${X + (L.fx - X) * m - pl.x}px, ${Y + (fileY - Y) * m - y}px, 0) scale(${scale}) rotate(${rot}deg)`, 1 - between(m, 0.7, 1), true);
      });
      setMoving(q > 0);
    };

    // While gathering, projects on their way are drawn over those still in place, and those past
    // halfway over the pile, later caught ones on top. Written only when it changes.
    const stack = (i: number, caught: boolean, arriving = false) => {
      const f = flyers.current[i]!;
      const z = caught ? String((arriving ? 40 : 20) + L.places.length - i) : '';
      if (f.style.zIndex === z) return;
      f.style.position = caught ? 'relative' : '';
      f.style.zIndex = z;
    };
    const unstack = () => L.places.forEach((_, i) => stack(i, false));

    const setOpenNow = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (mode === 'gather') unstack();
      mode = 'open';
      progress = 1;
      drawOpening(1);
      announce(true);
    };
    const setClosedNow = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (mode === 'gather') unstack();
      mode = 'closed';
      progress = 0;
      drawOpening(0);
      announce(false);
    };

    function tick(now: number) {
      const dt = Math.min(64, now - last);
      last = now;
      progress = clamp(progress + dt / OPEN_MS);
      drawOpening(progress);
      if (progress >= 1) {
        mode = 'open';
        raf = 0;
      } else raf = requestAnimationFrame(tick);
    }
    // Each opening and each gathering measures the layout once as it begins (never during it), as
    // late-loading images and fonts may have moved things since the last measure.
    const startOpening = () => {
      measure();
      mode = 'opening';
      announce(true);
      last = performance.now();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    /** The scroll position where the closing zone starts: above it, closing; below it, browsing. */
    const zoneStart = () => L.rowTop - L.vh * ZONE_START;

    const startGather = (s: number) => {
      measure();
      mode = 'gather';
      s1 = Math.min(s, zoneStart());
      // It ends at the top of the section. Where that is too close (beside the heading, the file
      // leaves the first row near the top), it goes on above it, while the file is on the screen.
      const end = Math.min(L.sectionTop - L.header, s1 - L.vh * ZONE_MIN);
      s0 = Math.min(Math.max(end, L.fileTop + L.fileH - L.vh), s1 - 120);
      gather(s);
    };

    const onScroll = () => {
      if (reduce.matches) return;
      const s = window.scrollY;
      const now = performance.now();
      trail.push({ t: now, y: s });
      while (trail.length > 2 && now - trail[1].t >= 60) trail.shift();
      const span = now - trail[0].t;
      const speed = span >= 60 ? Math.abs(s - trail[0].y) / span : 0;
      if (direction === 'down') {
        if (s > turnFrom) turnFrom = s;
        else if (s < turnFrom - TURN) [direction, turnFrom] = ['up', s];
      } else if (s < turnFrom) turnFrom = s;
      else if (s > turnFrom + TURN) [direction, turnFrom] = ['down', s];

      // A jump: set where it lands at once, without motion. Open if it lands where scrolling
      // down would have opened it, closed otherwise.
      if (speed > JUMP_SPEED) jumping = true;
      if (jumping) {
        const land = () => {
          if (L.fileTop + L.fileH / 2 - window.scrollY < L.vh * 0.75) {
            if (mode !== 'open') setOpenNow();
          } else if (mode !== 'closed') setClosedNow();
        };
        land();
        clearTimeout(settle);
        settle = window.setTimeout(() => {
          jumping = false;
          land();
          turnFrom = window.scrollY;
          trail = [];
        }, 150);
        return;
      }

      // While nothing moves, the layout is measured again at most once a second as the visitor
      // scrolls, so the points where things start stay right.
      if ((mode === 'closed' || mode === 'open') && now - measuredAt > 1000) {
        measure();
        measuredAt = now;
      }
      const fileMid = L.fileTop + L.fileH / 2 - s;
      if (mode === 'closed') {
        if (direction === 'down' && fileMid < L.vh * 0.75) startOpening();
      } else if (mode === 'open') {
        // Left upward some other way (before the opening ended, say): ready to open again.
        if (L.fileTop - s > L.vh) setClosedNow();
        else if (direction === 'up' && s < zoneStart()) startGather(s);
      } else if (mode === 'gather') {
        if (s >= s1) {
          unstack();
          mode = 'open';
          drawOpening(1);
          announce(true);
          return;
        }
        if (s <= s0) {
          setClosedNow();
          return;
        }
        if (!drawQueued) drawQueued = requestAnimationFrame(() => {
          drawQueued = 0;
          if (mode === 'gather') gather(window.scrollY);
        });
      }
    };

    const start = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      measure();
      if (reduce.matches) return setOpenNow();
      // Loaded at or past the section: open at once, as if the visitor had already seen it open.
      if (L.fileTop + L.fileH < window.scrollY) return setOpenNow();
      setClosedNow();
      direction = 'down';
      turnFrom = window.scrollY;
      trail = [];
      onScroll();
    };

    engine.current = {
      open: () => {
        if (!reduce.matches && mode === 'closed') startOpening();
      },
      showNow: setOpenNow,
    };

    start();
    // The layout moved (images, fonts, the window): measure again, and redraw where things are.
    const relayout = () => {
      measure();
      if (mode === 'gather') gather(window.scrollY);
      else drawOpening(mode === 'closed' ? 0 : mode === 'open' ? 1 : progress);
    };
    const resized = new ResizeObserver(relayout);
    resized.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    reduce.addEventListener('change', start);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(drawQueued);
      clearTimeout(settle);
      resized.disconnect();
      window.removeEventListener('scroll', onScroll);
      reduce.removeEventListener('change', start);
    };
  }, []);

  // Keyboard focus on a project still in the file shows every project at once, in place. The
  // browser scrolled to the project before it moved there, so it is brought into view again.
  const onGridFocus = (e: React.FocusEvent) => {
    if (!items.current.some((li) => li && 'flying' in li.dataset)) return;
    engine.current.showNow();
    (e.target as HTMLElement).scrollIntoView({ block: 'nearest' });
  };

  return (
    <section id="projects" className="bg-paper text-ink">
      <div ref={stage} className="file-stage py-section">
        <div className="mx-auto max-w-6xl px-gutter">
          {/* On a computer the heading sits beside the file. */}
          <div className="lg:flex lg:items-end lg:justify-between lg:gap-16">
            <div>
              <h2 className="text-h2 font-bold">{bidi(projects.title)}</h2>
              <p className="mt-3 max-w-read text-body text-muted">{bidi(projects.subtitle)}</p>
            </div>
            <div className="mt-12 lg:mt-0 lg:w-80 lg:shrink-0">
              <FileCover count={projectsData.length} open={fileOpen} onClick={() => engine.current.open()} coverRef={cover} gridId={GRID_ID} />
            </div>
          </div>

          {/* Rows are far apart: an open folder's sheet rises above it, over the row before (or, in the
              first row, over the file) for as long as it is open. */}
          <ul id={GRID_ID} onFocus={onGridFocus} className="file-grid relative mt-36 grid lg:mt-20 gap-x-8 gap-y-24 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
            {projectsData.map((project, i) => (
              <li key={i} ref={(el) => void (items.current[i] = el)} className="file-item">
                {/* The flyer moves; the li keeps the project's real place, which is measured. */}
                <div ref={(el) => void (flyers.current[i] = el)} className="file-flyer">
                  <ProjectFolder
                    project={project}
                    index={i}
                    open={open === i}
                    onToggle={() => setOpen((o) => (o === i ? null : i))}
                    onOpen={() => setOpen(i)}
                    onClose={() => setOpen((o) => (o === i ? null : o))}
                    onHover={() => setOpen((o) => (o === null || o === i ? o : null))}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Projects;
