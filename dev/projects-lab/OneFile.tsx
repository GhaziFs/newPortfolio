import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import type { Project } from '../../src/types';
import ProjectFolder, { TILTS, fileCode } from '../../src/components/projects/ProjectFolder';
import { useOneOpen } from './useOneOpen';

// Copy for this option only. If it is adopted, it moves to src/content/.
const countLabel = (n: number) =>
  n === 1 ? 'مشروع واحد' : n === 2 ? 'مشروعان' : n <= 10 ? `${n} مشاريع` : `${n} مشروعاً`;
const OPEN_FILE = 'افتح الملف';
const CLOSE_FILE = 'أغلق الملف';

const FLY_IN = 700; // ms for one project to fly out to its place
const FLY_OUT = 520; // ms for one project to go back into the file
const STAGGER = 45; // ms between two projects

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export type OneFileHandle = { close: () => void };

/**
 * Option C: one big file holding every project. A real button (aria-expanded) opens it, and the
 * projects fly out of it to their places in the grid; then each one opens like the current
 * folders. The grid is in the page all along, collapsed to no height while the file is closed,
 * so search engines and screen readers get every project, and keyboard focus inside opens it.
 */
const OneFile = forwardRef<OneFileHandle, { projects: Project[]; autoOpen: boolean }>(function OneFile(
  { projects, autoOpen },
  ref,
) {
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const busy = useRef(false);
  const justOpened = useRef(false);
  const armed = useRef(true);
  const front = useRef<HTMLButtonElement>(null);
  const file = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const timer = useRef<number>(undefined);
  const folders = useOneOpen('lab-c');
  const n = projects.length;

  // Where a project sits relative to the middle of the file's front panel.
  const toFile = (el: HTMLElement, i: number) => {
    const f = front.current!.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const dx = f.left + f.width / 2 - (r.left + r.width / 2);
    const dy = f.top + f.height * 0.4 - (r.top + r.height / 2);
    return `translate(${dx}px, ${dy}px) scale(0.28) rotate(${TILTS[i % TILTS.length] * 4}deg)`;
  };
  const list = () => items.current.filter((el): el is HTMLLIElement => !!el);
  const clear = (el: HTMLElement) => {
    el.style.transition = el.style.transform = el.style.opacity = '';
  };

  const openFile = useCallback(() => {
    if (openRef.current || busy.current) return;
    openRef.current = true;
    justOpened.current = true;
    setOpen(true);
  }, []);

  const closeFile = useCallback(() => {
    if (!openRef.current || busy.current) return;
    folders.setOpen(null);
    armed.current = true;
    const done = () => {
      openRef.current = false;
      busy.current = false;
      list().forEach(clear);
      setOpen(false);
    };
    if (reduced()) return done();
    busy.current = true;
    const els = list();
    els.forEach((el, i) => {
      const delay = (els.length - 1 - i) * (STAGGER * 0.6);
      el.style.transition = `transform ${FLY_OUT}ms cubic-bezier(0.55, 0, 0.75, 0.1) ${delay}ms, opacity 160ms linear ${delay + FLY_OUT - 160}ms`;
      el.style.transform = toFile(el, i);
      el.style.opacity = '0';
    });
    timer.current = window.setTimeout(done, FLY_OUT + els.length * STAGGER * 0.6 + 40);
  }, [folders]);

  useImperativeHandle(ref, () => ({ close: closeFile }), [closeFile]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Opening: the grid now has its real layout. Put every project back inside the file at once,
  // then let them all fly to their places, one after another (FLIP).
  useLayoutEffect(() => {
    if (!open || !justOpened.current) return;
    justOpened.current = false;
    if (reduced()) return;
    // Bring the file near the top, so the projects are seen leaving it for the grid below.
    const top = file.current!.getBoundingClientRect().top;
    if (top > 120) window.scrollBy({ top: top - 96, behavior: 'smooth' });
    busy.current = true;
    const els = list();
    els.forEach((el, i) => {
      el.style.transition = 'none';
      el.style.transform = toFile(el, i);
      el.style.opacity = '0';
    });
    void els[0]?.offsetWidth;
    els.forEach((el, i) => {
      const delay = i * STAGGER;
      el.style.transition = `transform ${FLY_IN}ms var(--ease-out-soft) ${delay}ms, opacity 200ms linear ${delay}ms`;
      el.style.transform = '';
      el.style.opacity = '';
    });
    timer.current = window.setTimeout(() => {
      busy.current = false;
      els.forEach(clear);
    }, FLY_IN + els.length * STAGGER + 40);
  }, [open]);

  // Opening by itself when the visitor scrolls to it (an option of the page, off by default).
  useEffect(() => {
    if (!autoOpen) return;
    armed.current = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && armed.current && !openRef.current) {
          armed.current = false;
          openFile();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(front.current!);
    return () => io.disconnect();
  }, [autoOpen, openFile]);

  return (
    <div>
      {/* The file. Above the grid, so the projects fly out from behind its front panel. */}
      <div ref={file} data-open={open || undefined} className="bigfile relative z-20 mx-auto w-full max-w-md">
        <div className="relative aspect-[4/3] [perspective:1100px]">
          <div aria-hidden="true" className="halftone absolute inset-x-0 top-[10%] bottom-0 translate-x-2.5 translate-y-3 rounded-card text-muted" />

          <div aria-hidden="true" className="absolute start-0 top-0 h-[12%] w-[44%]">
            <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible rtl:-scale-x-100">
              <path d="M0 30V6Q0 0 6 0H80Q84 0 87 5L100 30" className="fill-line stroke-ink" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="relative flex h-[82%] items-center ps-5 font-mono text-label font-medium text-ink">
              <span dir="ltr">
                {fileCode(0)} — {fileCode(n - 1)}
              </span>
            </span>
          </div>

          <div aria-hidden="true" className="absolute inset-x-0 top-[10%] bottom-0 rounded-card rounded-ss-none border-2 border-ink bg-line" />

          {/* A few sheets peeking out of the file. */}
          {[
            'top-[17%] start-[6%] end-[10%] -rotate-1',
            'top-[20%] start-[10%] end-[6%] rotate-1',
            'top-[23%] start-[8%] end-[8%]',
          ].map((cls, i) => (
            <div key={i} aria-hidden="true" className={`absolute bottom-[8%] ${cls}`}>
              <div data-theme="light" className="bigfile-paper size-full rounded-sm border-2 border-ink bg-surface" />
            </div>
          ))}

          <button
            ref={front}
            type="button"
            aria-expanded={open}
            aria-controls="lab-c-grid"
            onClick={() => (openRef.current ? closeFile() : openFile())}
            className="bigfile-front absolute inset-x-0 top-[30%] bottom-0 flex cursor-pointer flex-col justify-end rounded-card border-2 border-ink bg-surface p-6 text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text sm:p-8"
          >
            <span>
              <span className="block text-h3 font-bold sm:text-h2">{countLabel(n)}</span>
              <span className="mt-1 inline-flex items-center gap-2 text-body font-medium text-accent-text">
                {open ? CLOSE_FILE : OPEN_FILE}
                <span aria-hidden="true" className="font-mono">
                  {open ? '×' : '↓'}
                </span>
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Every project, always in the page. Closed, the grid takes no room; focus inside opens it. */}
      <div
        id="lab-c-grid"
        onFocus={() => !openRef.current && openFile()}
        className={`relative z-10 ${open ? 'mt-36' : 'h-0 overflow-clip'}`}
      >
        <ul className="grid gap-x-8 gap-y-24 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
          {projects.map((project, i) => (
            <li key={i} ref={(el) => void (items.current[i] = el)}>
              <ProjectFolder project={project} index={i} idPrefix="lab-c" {...folders.handlers(i)} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
});

export default OneFile;
