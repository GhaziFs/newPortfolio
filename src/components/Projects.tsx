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

// How the file opens. One progress (0 closed, 1 open) drives it all: the lid opens over the first
// LID_END, then each project flies out in turn, taking FLY of the progress, the first at START.
// The progress runs on its own in time, toward open or closed, and turns back from wherever it is.
const LID_END = 0.12;
const START = 0.1;
const FLY = 0.32;
const OPEN_MS = 1800; // the whole opening
const CLOSE_MS = 1400; // the whole closing
const TURN = 50; // px the scroll must go the other way to count as a change of direction
const GRID_ID = 'projects-grid';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/**
 * The work, as one big file that holds every project. Scrolling down to it opens it by itself: the
 * lid, then the projects fly out to their places one after another. Scrolling back up through it
 * closes it the same way backwards, in front of the visitor. Passed downwards, it stays open. A
 * click on the closed file opens it; nothing but scrolling closes it. The page never scrolls by
 * itself. Every project is in the page all along; with reduced motion the file is always open.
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
    let progress = 0;
    let target = 0;
    let velocity = 0; // progress per ms, eased toward the speed of the current direction
    let last = 0;
    let raf = 0;
    // The scroll direction, which only turns after TURN px the other way, so a visitor stopping at
    // the edge, or nudging the page, doesn't set the file opening and closing.
    let direction: 'down' | 'up' = 'down';
    let turnFrom = window.scrollY;

    const setTarget = (t: number) => {
      target = t;
      setFileOpen(t === 1);
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    // One project at progress t (0 inside the file, 1 in its place), coming from (dx, dy).
    const place = (i: number, t: number, dx: number, dy: number) => {
      const li = items.current[i]!;
      const flyer = flyers.current[i]!;
      if (t >= 0.999) {
        if ('flying' in li.dataset) {
          delete li.dataset.flying;
          flyer.style.transform = flyer.style.opacity = '';
        }
        return false;
      }
      if (!('flying' in li.dataset)) li.dataset.flying = '';
      const e = easeOut(t);
      const k = 1 - e;
      flyer.style.transform = `translate3d(${dx * k}px, ${dy * k}px, 0) scale(${0.28 + 0.72 * e}) rotate(${TILTS[i % TILTS.length] * 4 * k}deg)`;
      flyer.style.opacity = String(clamp(t / 0.2));
      return t > 0;
    };

    // Draws everything at the current progress. Positions are read first, then written.
    const draw = () => {
      const list = items.current.filter((li): li is HTMLLIElement => !!li);
      const step = (1 - START - FLY) / Math.max(1, list.length - 1);
      const c = cover.current!.getBoundingClientRect();
      const cx = c.left + c.width / 2;
      const cy = c.top + c.height * 0.55;
      const rects = list.map((li) => li.getBoundingClientRect());
      cover.current!.style.setProperty('--lid', String(clamp(progress / LID_END)));
      let moving = false;
      rects.forEach((r, i) => {
        const t = clamp((progress - START - i * step) / FLY);
        moving = place(i, t, cx - (r.left + r.width / 2), cy - (r.top + r.height / 2)) || moving;
      });
      // While projects fly, the file is drawn over them, so they come out from behind its front.
      // Attributes change only when their state does: each change restyles the folders.
      if (moving !== 'moving' in stage.current!.dataset) {
        if (moving) stage.current!.dataset.moving = '';
        else delete stage.current!.dataset.moving;
      }
    };

    function tick(now: number) {
      const dt = Math.min(64, now - last);
      last = now;
      const speed = target > progress ? 1 / OPEN_MS : -1 / CLOSE_MS;
      // Turning back mid-way: the speed eases into the new direction over about a tenth of a second.
      velocity += (speed - velocity) * Math.min(1, dt / 100);
      progress = clamp(progress + velocity * dt);
      const arrived = (target === 1 && progress >= 1) || (target === 0 && progress <= 0);
      if (arrived) {
        progress = target;
        velocity = 0;
      }
      draw();
      raf = arrived ? 0 : requestAnimationFrame(tick);
    }

    const showNow = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      progress = target = 1;
      velocity = 0;
      setFileOpen(true);
      draw();
    };

    const readDirection = () => {
      const y = window.scrollY;
      if (direction === 'down') {
        if (y > turnFrom) turnFrom = y;
        else if (y < turnFrom - TURN) [direction, turnFrom] = ['up', y];
      } else if (y < turnFrom) turnFrom = y;
      else if (y > turnFrom + TURN) [direction, turnFrom] = ['down', y];
    };

    // Scrolling down, it opens when the file's middle rises above 75% of the screen (or is already
    // above it). Scrolling up, it closes once the whole file and the first row are on the screen,
    // so the visitor sees the projects go back in. Should the visitor turn back before that and
    // leave it upward, it closes once the file is below the screen, ready to open again.
    const check = () => {
      if (reduce.matches) return;
      readDirection();
      const c = cover.current!.getBoundingClientRect();
      const vh = window.innerHeight;
      if (target === 0) {
        if (direction === 'down' && c.top + c.height / 2 < vh * 0.75) setTarget(1);
      } else if (direction === 'up') {
        const headerH = document.querySelector('header')?.getBoundingClientRect().height ?? 0;
        const row = items.current[0]!.getBoundingClientRect();
        const inView = c.top >= headerH && row.top + row.height / 2 <= vh;
        if (inView || c.top > vh) setTarget(0);
      }
    };

    const start = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (reduce.matches) return showNow();
      // Loaded at or past the section: open at once, as if the visitor had already seen it open.
      const c = cover.current!.getBoundingClientRect();
      if (c.bottom < 0) return showNow();
      progress = target = 0;
      setFileOpen(false);
      draw();
      direction = 'down';
      turnFrom = window.scrollY;
      check();
    };

    engine.current = {
      open: () => {
        if (!reduce.matches && target === 0) setTarget(1);
      },
      showNow,
    };

    start();
    const onScroll = () => check();
    // The places change with the layout; the projects still in the file follow them.
    const onResize = () => (raf ? undefined : draw());
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    reduce.addEventListener('change', start);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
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
