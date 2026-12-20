import React, { useRef, useState } from 'react';
import ThemeToggle from '../../src/components/brand/ThemeToggle';
import Projects, { projectsData } from '../../src/components/Projects';
import { content } from '../../src/content';
import { bidi } from '../../src/lib/bidi';
import GlassFolder from './GlassFolder';
import OneFile, { type OneFileHandle } from './OneFile';
import { useOneOpen } from './useOneOpen';

// A comparison page for the projects section: three options side by side, on the same data.
// Development only: it is not part of the build. Open it at http://localhost:3000/dev/projects-lab/

const { projects } = content;

const OPTIONS = [
  { id: 'a', letter: 'أ', title: 'القسم في الموقع الآن', note: 'البديل ج المعتمد: ملف واحد يفتح مع التمرير، ومجلدات زجاجية. ب وج تحته هما التجربتان السابقتان كما كانتا.' },
  { id: 'b', letter: 'ب', title: 'فولدرات زجاجية', note: 'اللوح الأمامي زجاج ضبابي، والورقة والشعار يظهران خلفه. المرور أو التركيز أو اللمس يصفّي الزجاج وتنزلق الورقة.' },
  { id: 'c', letter: 'ج', title: 'مجلد واحد لكل المشاريع', note: 'ملف كبير ينفتح وتنتشر منه المشاريع إلى أماكنها، ثم يُفتح كل مشروع كالفولدرات الحالية.' },
] as const;

const Label = ({ children }: { children: React.ReactNode }) => (
  <span dir="ltr" className="font-mono text-label text-muted">
    {children}
  </span>
);

/** The band that names an option and holds its controls. */
function OptionHeader({ option, children }: { option: (typeof OPTIONS)[number]; children?: React.ReactNode }) {
  return (
    <div className="border-y-2 border-ink bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-4 px-gutter py-6">
        <div className="flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-key bg-accent text-h3 font-bold text-on-accent">{option.letter}</span>
          <div>
            <h2 className="text-h3 font-bold">{option.title}</h2>
            <p className="max-w-read text-small text-muted">{option.note}</p>
          </div>
        </div>
        {children && <div className="flex flex-wrap items-center gap-3 sm:ms-auto">{children}</div>}
      </div>
    </div>
  );
}

const chip = (active: boolean) =>
  `rounded-sm border-2 border-ink px-3 py-1 text-small font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text ${
    active ? 'bg-ink text-paper' : 'bg-paper text-ink'
  }`;

/** The section heading, as on the site. */
const Heading = () => (
  <>
    <h2 className="text-h2 font-bold">{bidi(projects.title)}</h2>
    <p className="mt-3 max-w-read text-body text-muted">{bidi(projects.subtitle)}</p>
  </>
);

type Blur = '12' | '6' | 'auto' | 'static';
const BLURS: { value: Blur; label: string }[] = [
  { value: '12', label: '12px' },
  { value: '6', label: '6px' },
  { value: 'auto', label: 'تلقائي (8px، و5px للجوال)' },
  { value: 'static', label: 'ثابت بلا ضبابية' },
];

/** Opens and closes each glass folder in turn and times every frame meanwhile. */
function usePerfRun(setOpen: (i: number | null) => void, count: number) {
  const [result, setResult] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const run = async () => {
    setRunning(true);
    setResult(null);
    const frames: number[] = [];
    let last = performance.now();
    let on = true;
    const tick = (t: number) => {
      frames.push(t - last);
      last = t;
      if (on) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    for (let i = 0; i < Math.min(count, 6); i++) {
      document.getElementById(`lab-b-${i}`)?.scrollIntoView({ block: 'center' });
      await wait(150);
      setOpen(i);
      await wait(650);
      setOpen(null);
      await wait(650);
    }
    on = false;
    const ms = frames.slice(1).sort((a, b) => a - b);
    const avg = ms.reduce((a, b) => a + b, 0) / ms.length;
    const p95 = ms[Math.floor(ms.length * 0.95)];
    const slow = ms.filter((f) => f > 25).length;
    setResult(
      `${Math.round(1000 / avg)} fps في المتوسط · أبطأ 5% من الإطارات ${p95.toFixed(1)}ms · إطارات بطيئة (فوق 25ms): ${slow} من ${ms.length}`,
    );
    setRunning(false);
  };
  return { run, result, running };
}

function GlassOption() {
  const [blur, setBlur] = useState<Blur>('auto');
  const folders = useOneOpen('lab-b');
  const perf = usePerfRun(folders.setOpen, projectsData.length);
  return (
    <section id="option-b" className="scroll-mt-20">
      <OptionHeader option={OPTIONS[1]}>
        <span className="text-small text-muted">الضبابية:</span>
        {BLURS.map((b) => (
          <button key={b.value} type="button" aria-pressed={blur === b.value} onClick={() => setBlur(b.value)} className={chip(blur === b.value)}>
            {b.label}
          </button>
        ))}
      </OptionHeader>
      <div className="mx-auto max-w-6xl px-gutter pt-6">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={perf.run} disabled={perf.running} className={chip(false)}>
            {perf.running ? 'يقيس…' : 'قِس الأداء'}
          </button>
          <span className="text-small text-muted">
            {perf.result ? bidi(perf.result) : 'يفتح أول 6 فولدرات ويغلقها ويقيس الإطارات. جرّبه على جوالك بكل درجة ضبابية.'}
          </span>
        </div>
      </div>
      <div data-blur={blur} className="glass-lab bg-paper py-section text-ink">
        <div className="mx-auto max-w-6xl px-gutter">
          <Heading />
          <ul className="mt-36 grid gap-x-8 gap-y-24 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
            {projectsData.map((project, i) => (
              <li key={i}>
                <GlassFolder project={project} index={i} idPrefix="lab-b" {...folders.handlers(i)} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function OneFileOption() {
  const [auto, setAuto] = useState(false);
  const file = useRef<OneFileHandle>(null);
  return (
    <section id="option-c" className="scroll-mt-20">
      <OptionHeader option={OPTIONS[2]}>
        <label className="inline-flex cursor-pointer items-center gap-2 text-small font-medium">
          <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="size-4 accent-[var(--color-accent)]" />
          يفتح تلقائياً عند الوصول للقسم
        </label>
        <button type="button" onClick={() => file.current?.close()} className={chip(false)}>
          أعد إغلاق المجلد
        </button>
      </OptionHeader>
      <div className="bg-paper py-section text-ink">
        <div className="mx-auto max-w-6xl px-gutter">
          <Heading />
          <div className="mt-16">
            <OneFile ref={file} projects={projectsData} autoOpen={auto} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ProjectsLab() {
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-gutter py-3">
          <div>
            <h1 className="text-body font-bold">مختبر قسم الأعمال</h1>
            <Label>dev only · not in build</Label>
          </div>
          <nav className="ms-auto flex gap-2">
            {OPTIONS.map((o) => (
              <a key={o.id} href={`#option-${o.id}`} className={chip(false)}>
                {o.letter}
              </a>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <main>
        <section id="option-a" className="scroll-mt-20">
          <OptionHeader option={OPTIONS[0]} />
          <Projects />
        </section>
        <GlassOption />
        <OneFileOption />
      </main>
    </>
  );
}
