import { useRef } from 'react';
import type { Project } from '../../src/types';
import { content } from '../../src/content';
import { bidi } from '../../src/lib/bidi';
import { OutArrow, TILTS, fileCode, usable } from '../../src/components/projects/ProjectFolder';

const { projects } = content;

type Props = {
  project: Project;
  index: number;
  open: boolean;
  onToggle: () => void;
  onOpen: () => void;
  onClose: () => void;
  onHover: () => void;
  idPrefix: string;
};

/**
 * Option B: the folder of src/components/projects/ProjectFolder.tsx with a glass front panel.
 * The logo moves onto the sheet, inside the folder, so through the frosted glass the sheet and
 * the logo show blurred. Opening clears the glass (the blur layer fades out) and the sheet slides
 * up. Same interaction and accessibility as the current folder.
 */
export default function GlassFolder({ project, index, open, onToggle, onOpen, onClose, onHover, idPrefix }: Props) {
  const button = useRef<HTMLButtonElement>(null);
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
        <div aria-hidden="true" className="halftone absolute inset-x-0 top-[12%] bottom-0 translate-x-2 translate-y-2.5 rounded-card text-muted" />

        <div aria-hidden="true" className="absolute start-0 top-0 h-[15%] w-[42%]">
          <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible rtl:-scale-x-100">
            <path d="M0 30V6Q0 0 6 0H78Q82 0 85 5L100 30" className="fill-line stroke-ink" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="relative flex h-[80%] items-center ps-4 font-mono text-label font-medium text-ink">
            <span dir="ltr">{code}</span>
          </span>
        </div>

        <div aria-hidden="true" className="absolute inset-x-0 top-[12%] bottom-0 rounded-card rounded-ss-none border-2 border-ink bg-line" />

        {/* The glass front: only the name sits on it; the rest is seen through it. */}
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls={sheetId}
          onClick={onToggle}
          className="folder-front glass-front absolute inset-x-0 top-[28%] bottom-0 z-20 isolate flex cursor-pointer flex-col justify-end rounded-card border-2 border-ink p-4 text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text"
        >
          <span className="text-body font-semibold text-ink">{bidi(project.title)}</span>
        </button>

        <div className="pointer-events-none absolute inset-x-[6%] -top-[150%] bottom-[6%] z-10 overflow-hidden">
          <div id={sheetId} data-theme="light" className="folder-sheet pointer-events-auto absolute inset-x-0 bottom-0 rounded-sm border-2 border-ink bg-surface px-5 pt-4 pb-8 text-ink">
            <div className="flex items-start justify-between gap-3">
              <span
                className={`inline-flex rounded-key border-4 border-sticker p-1.5 shadow-sm shadow-ink/20 ${project.sticker === 'dark' ? 'bg-sticker-ink' : 'bg-sticker'}`}
                style={{ rotate: `${TILTS[index % TILTS.length]}deg` }}
              >
                <img src={project.logo} alt="" loading="lazy" decoding="async" className="h-9 w-auto max-w-24 object-contain" />
              </span>
              <span dir="ltr" aria-hidden="true" className="font-mono text-label text-muted">
                {code}
              </span>
            </div>
            <h3 className="mt-2 text-body font-bold">{bidi(project.title)}</h3>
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
