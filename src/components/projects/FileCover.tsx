import React from 'react';
import { content } from '../../content';
import { bidi } from '../../lib/bidi';
import { fileCode } from './ProjectFolder';

const { file } = content.projects;

/** «12 مشروعاً»: the count in the form Arabic needs for it. */
const countLabel = (n: number) =>
  (n === 1 ? file.countOne : n === 2 ? file.countTwo : n <= 10 ? file.countFew : file.countMany).replace('{n}', String(n));

type Props = {
  count: number;
  /** Open, or opening. Then it shows the count alone: only scrolling closes it. */
  open: boolean;
  onClick: () => void;
  /** The file's box, untransformed: the projects fly to and from its middle. */
  coverRef: React.Ref<HTMLDivElement>;
  gridId: string;
};

/**
 * The big file that holds every project, in the folders' style. How far its lid is open comes from
 * Projects, through the CSS variable --lid (0 to 1) it sets on it.
 */
export default function FileCover({ count, open, onClick, coverRef, gridId }: Props) {
  return (
    <div ref={coverRef} className="file-cover relative mx-auto w-full max-w-sm sm:max-w-md lg:max-w-none">
      <div className="relative aspect-[4/3] [perspective:1100px]">
        <div aria-hidden="true" className="halftone absolute inset-x-0 top-[10%] bottom-0 translate-x-2.5 translate-y-3 rounded-card text-muted" />

        {/* The tab, drawn for LTR and mirrored in RTL, with the range of file numbers. */}
        <div aria-hidden="true" className="absolute start-0 top-0 h-[12%] w-[46%]">
          <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible rtl:-scale-x-100">
            <path d="M0 30V6Q0 0 6 0H80Q84 0 87 5L100 30" className="fill-line stroke-ink" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="relative flex h-[82%] items-center ps-4 font-mono text-label font-medium text-ink">
            <span dir="ltr">
              {fileCode(0)} — {fileCode(count - 1)}
            </span>
          </span>
        </div>

        <div aria-hidden="true" className="absolute inset-x-0 top-[10%] bottom-0 rounded-card rounded-ss-none border-2 border-ink bg-line" />

        {/* A few sheets peeking out of the file; they rise a little as the lid opens. */}
        {['top-[17%] start-[6%] end-[10%] -rotate-1', 'top-[20%] start-[10%] end-[6%] rotate-1', 'top-[23%] start-[8%] end-[8%]'].map((cls) => (
          <div key={cls} aria-hidden="true" className={`absolute bottom-[8%] ${cls}`}>
            <div data-theme="light" className="file-cover-paper size-full rounded-sm border-2 border-ink bg-surface" />
          </div>
        ))}

        <button
          type="button"
          aria-expanded={open}
          aria-controls={gridId}
          onClick={onClick}
          className="file-cover-front absolute inset-x-0 top-[30%] bottom-0 flex cursor-pointer flex-col justify-end rounded-card border-2 border-ink bg-surface p-6 text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text"
        >
          <span className="block text-h3 font-bold">{bidi(countLabel(count))}</span>
          {!open && (
            <span className="mt-1 inline-flex items-center gap-2 text-body font-medium text-accent-text">
              {bidi(file.open)}
              <span aria-hidden="true" className="font-mono">
                ↓
              </span>
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
