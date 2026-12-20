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

// The order here is the order on the page. Exported for the comparison page in dev/projects-lab/.
export const projectsData: Project[] = [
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

// How the file opens with the scroll. On a computer the section is pinned for PIN of the screen's
// height and one progress (0 to 1) drives it all: the lid opens over the first LID_END, then each
// project flies out in turn, taking FLY of the progress, the first starting at START. On a phone
// or tablet nothing is pinned: each project comes out as the visitor scrolls down to it.
const PIN = 0.6;
const LID_END = 0.12;
const START = 0.1;
const FLY = 0.32;
const GRID_ID = 'projects-grid';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

type Mode = 'pin' | 'flow' | 'still';

/**
 * The work, as one big file that holds every project. Scrolling down opens it and the projects fly
 * out to their places, step by step with the scroll; scrolling up sends them back and closes it.
 * The page never scrolls by itself, except when the visitor clicks the file. Every project is in
 * the page all along; with reduced motion they simply sit in place, and the file is open.
 */
const Projects: React.FC = () => {
  const [open, setOpen] = useState<number | null>(null);
  const [fileOpen, setFileOpen] = useState(false);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const flyers = useRef<(HTMLDivElement | null)[]>([]);
  const mode = useRef<Mode>('flow');
  // Keyboard focus reached a project while it was still in the file: everything shows at once.
  const forced = useRef(false);
  const update = useRef<() => void>(() => {});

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
    const wide = matchMedia('(min-width: 64rem)');
    const header = () => document.querySelector('header')?.getBoundingClientRect().height ?? 0;
    const pinDistance = () => Math.round(window.innerHeight * PIN);
    let fileIsOpen = false;
    let raf = 0;

    const setLid = (lid: number) => {
      cover.current!.style.setProperty('--lid', String(lid));
      if (lid >= 1 !== fileIsOpen) {
        fileIsOpen = lid >= 1;
        setFileOpen(fileIsOpen);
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
      li.dataset.flying = '';
      const e = easeOut(t);
      const k = 1 - e;
      flyer.style.transform = `translate3d(${dx * k}px, ${dy * k}px, 0) scale(${0.28 + 0.72 * e}) rotate(${TILTS[i % TILTS.length] * 4 * k}deg)`;
      flyer.style.opacity = String(clamp(t / 0.2));
      return t > 0;
    };

    const run = () => {
      raf = 0;
      const list = items.current.filter((li): li is HTMLLIElement => !!li);
      const n = list.length;
      if (mode.current === 'still' || forced.current) {
        setLid(1);
        list.forEach((_, i) => place(i, 1, 0, 0));
        delete stage.current!.dataset.moving;
        return;
      }
      // Read every position first, then write.
      const c = cover.current!.getBoundingClientRect();
      const cx = c.left + c.width / 2;
      const cy = c.top + c.height * 0.55;
      const rects = list.map((li) => li.getBoundingClientRect());
      const vh = window.innerHeight;
      let moving = false;
      if (mode.current === 'pin') {
        const progress = clamp((header() - section.current!.getBoundingClientRect().top) / pinDistance());
        setLid(clamp(progress / LID_END));
        const step = (1 - START - FLY) / Math.max(1, n - 1);
        rects.forEach((r, i) => {
          const t = clamp((progress - START - i * step) / FLY);
          moving = place(i, t, cx - (r.left + r.width / 2), cy - (r.top + r.height / 2)) || moving;
        });
      } else {
        // Each project comes out while its place rises from 92% to 57% of the screen's height,
        // from the file, or from half a screen above when the file is further away than that.
        const ts = rects.map((r) => clamp((vh * 0.92 - r.top) / (vh * 0.35)));
        setLid(clamp((ts[0] ?? 1) * 3));
        rects.forEach((r, i) => {
          const dy = Math.max(cy - (r.top + r.height / 2), -vh * 0.5);
          moving = place(i, ts[i], cx - (r.left + r.width / 2), dy) || moving;
        });
      }
      // While projects fly, the file is drawn over them, so they come out from behind its front.
      if (moving) stage.current!.dataset.moving = '';
      else delete stage.current!.dataset.moving;
    };
    update.current = run;

    const layout = () => {
      mode.current = reduce.matches ? 'still' : wide.matches ? 'pin' : 'flow';
      // Pinned: the section is taller than its content by the pin distance, and the content sticks.
      section.current!.style.height = mode.current === 'pin' ? `${stage.current!.offsetHeight + pinDistance()}px` : '';
      run();
    };
    const onScroll = () => {
      if (forced.current && !stage.current!.contains(document.activeElement)) forced.current = false;
      if (!raf) raf = requestAnimationFrame(run);
    };

    layout();
    const resized = new ResizeObserver(layout);
    resized.observe(stage.current!);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', layout);
    reduce.addEventListener('change', layout);
    wide.addEventListener('change', layout);
    return () => {
      cancelAnimationFrame(raf);
      resized.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', layout);
      reduce.removeEventListener('change', layout);
      wide.removeEventListener('change', layout);
    };
  }, []);

  // Clicking the file scrolls to where it is fully open: the only scroll the page ever makes.
  const openFile = () => {
    const smooth: ScrollBehavior = mode.current === 'still' ? 'auto' : 'smooth';
    const headerH = document.querySelector('header')?.getBoundingClientRect().height ?? 0;
    let top: number;
    if (mode.current === 'pin') {
      top = window.scrollY + section.current!.getBoundingClientRect().top - headerH + Math.round(window.innerHeight * PIN);
    } else {
      const first = items.current[0]!.getBoundingClientRect().top;
      top = window.scrollY + first - (mode.current === 'flow' ? window.innerHeight * 0.57 : headerH + 16);
    }
    window.scrollTo({ top, behavior: smooth });
  };

  // Keyboard focus on a project still in the file shows every project at once, in place. The
  // browser scrolled to the project before it moved there, so it is brought into view again.
  const onGridFocus = (e: React.FocusEvent) => {
    if (forced.current || !items.current.some((li) => li && 'flying' in li.dataset)) return;
    forced.current = true;
    update.current();
    (e.target as HTMLElement).scrollIntoView({ block: 'nearest' });
  };

  return (
    <section id="projects" ref={section} className="bg-paper text-ink">
      <div ref={stage} className="file-stage py-section lg:sticky lg:top-18 lg:pt-12">
        <div className="mx-auto max-w-6xl px-gutter">
          {/* On a computer the heading sits beside the file, so the pinned view holds the heading, the
              file and the first row of projects. */}
          <div className="lg:flex lg:items-end lg:justify-between lg:gap-16">
            <div>
              <h2 className="text-h2 font-bold">{bidi(projects.title)}</h2>
              <p className="mt-3 max-w-read text-body text-muted">{bidi(projects.subtitle)}</p>
            </div>
            <div className="mt-12 lg:mt-0 lg:w-80 lg:shrink-0">
              <FileCover count={projectsData.length} open={fileOpen} onClick={openFile} coverRef={cover} gridId={GRID_ID} />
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
