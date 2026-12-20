import React, { useRef } from 'react';
import type { Project } from '../../types';
import { content } from '../../content';
import { bidi } from '../../lib/bidi';

const { projects } = content;

// A small tilt per folder for the logo sticker, so the row doesn't look stamped.
export const TILTS = [-3, 2, -1.5, 2.5, -2, 1.5];

/** A link worth showing: not empty, and not a placeholder that only points inside the page. */
export const usable = (url?: string): url is string => !!url && url.trim() !== '' && !url.trim().startsWith('#');

// The file label on the tab and the sheet, like PRJ-01. A Latin label, in IBM Plex Mono.
export const fileCode = (index: number) => `${projects.fileCode}-${String(index + 1).padStart(2, '0')}`;

/** Up and outward: ↗ in LTR, mirrored to ↖ in RTL. */
export const OutArrow = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 11 11 5M6 5h5v5" />
  </svg>
);

type Props = {
  project: Project;
  index: number;
  open: boolean;
  /** Tap, click, Enter or Space on the folder. */
  onToggle: () => void;
  onOpen: () => void;
  onClose: () => void;
  /** The mouse came over this folder: a folder pinned open elsewhere closes. */
  onHover: () => void;
  /** Prefix of the element ids, for a page that shows the folders more than once (dev/). */
  idPrefix?: string;
};

/**
 * A project as a file folder: a back panel with a tab, a sheet inside, and a glass front panel
 * with the logo on a sticker outside it; the sheet shows blurred through the glass. Hover (with a
 * mouse), keyboard focus or a tap opens it: the glass clears, the front swings forward a little
 * and the sheet slides up with the name, the description and the link.
 * The sheet is always in the page, so screen readers and reduced motion lose nothing.
 */
export default function ProjectFolder({ project, index, open, onToggle, onOpen, onClose, onHover, idPrefix = 'project' }: Props) {
  const button = useRef<HTMLButtonElement>(null);
  // Escape sends focus back to the folder; that focus must not open it again.
  const quiet = useRef(false);
  const code = fileCode(index);
  const sheetId = `${idPrefix}-sheet-${index}`;
  const links = [
    usable(project.liveUrl) && { href: project.liveUrl, label: projects.visitLink },
    usable(project.repoUrl) && { href: project.repoUrl, label: projects.repoLink },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <article
      id={`${idPrefix}-${index}`}
      data-open={open || undefined}
      className="folder relative"
      onPointerEnter={(e) => e.pointerType === 'mouse' && onHover()}
      // Keyboard focus opens the folder, and leaving it with the keyboard closes it.
      onFocus={(e) => {
        if (!quiet.current && (e.target as HTMLElement).matches(':focus-visible')) onOpen();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return;
        onClose();
        quiet.current = true;
        button.current?.focus();
        quiet.current = false;
      }}
    >
      <div className="folder-box relative">
        {/* Halftone shadow, down and to the right like the keycap's depth (a physical side). */}
        <div aria-hidden="true" className="halftone absolute inset-x-0 top-[12%] bottom-0 translate-x-2 translate-y-2.5 rounded-card text-muted" />

        {/* The tab: drawn for LTR (on the left, slanted on the right) and mirrored in RTL. */}
        <div aria-hidden="true" className="absolute start-0 top-0 h-[15%] w-[42%]">
          <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible rtl:-scale-x-100">
            <path d="M0 30V6Q0 0 6 0H78Q82 0 85 5L100 30" className="fill-line stroke-ink" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          </svg>
          {/* Over the part of the tab above the back panel, on the straight side. */}
          <span className="relative flex h-[80%] items-center ps-4 font-mono text-label font-medium text-ink">
            <span dir="ltr">{code}</span>
          </span>
        </div>

        {/* Back panel. Its top corner under the tab stays square, so the two read as one piece. */}
        <div aria-hidden="true" className="absolute inset-x-0 top-[12%] bottom-0 rounded-card rounded-ss-none border-2 border-ink bg-line" />

        {/* Front panel: the folder's button, in glass, with the logo sticker on its outside. First
            in the DOM, so Tab reaches it before the link on the sheet; drawn over it with z-index. */}
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls={sheetId}
          onClick={onToggle}
          className="folder-front folder-glass absolute inset-x-0 z-20 top-[28%] bottom-0 isolate flex cursor-pointer flex-col rounded-card border-2 border-ink p-4 text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text"
        >
          <span className="grid flex-1 place-items-center">
            {/* The logo on a small sticker with a white cut edge. White logos get a dark sticker. */}
            <span
              className={`inline-flex rounded-key border-4 border-sticker p-2 shadow-sm shadow-ink/20 ${project.sticker === 'dark' ? 'bg-sticker-ink' : 'bg-sticker'}`}
              style={{ rotate: `${TILTS[index % TILTS.length]}deg` }}
            >
              <img src={project.logo} alt="" loading="lazy" decoding="async" className="h-10 w-auto max-w-28 object-contain sm:h-12 sm:max-w-32" />
            </span>
          </span>
          <span className="text-body font-semibold text-ink">{bidi(project.title)}</span>
        </button>

        {/* The sheet, in a frame that ends inside the folder, so its lower part never shows below
            it. The frame reaches far above, where the open sheet rises. */}
        <div className="pointer-events-none absolute z-10 inset-x-[6%] -top-[150%] bottom-[6%] overflow-hidden">
        <div id={sheetId} data-theme="light" className="folder-sheet pointer-events-auto absolute inset-x-0 bottom-0 rounded-sm border-2 border-ink bg-surface px-5 pt-4 pb-8 text-ink">
          <p dir="ltr" aria-hidden="true" className="text-end font-mono text-label text-muted">
            {code}
          </p>
          <h3 className="mt-1 text-body font-bold">{bidi(project.title)}</h3>
          <p className="mt-1 text-small text-muted">{bidi(project.description)}</p>
          {links.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-small font-medium text-accent-text underline decoration-accent decoration-2 underline-offset-4 hover:decoration-ink focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
                >
                  {bidi(link.label)}
                  <OutArrow />
                </a>
              ))}
            </div>
          )}
        </div>
        </div>
      </div>
    </article>
  );
}
