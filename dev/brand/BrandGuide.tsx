import React, { useEffect, useRef, useState } from 'react';
import Keycap from '../../src/components/brand/Keycap';
import LogoMark from '../../src/components/brand/LogoMark';
import ThemeToggle from '../../src/components/brand/ThemeToggle';
import { bidi } from '../../src/lib/bidi';
import appleTouchIcon from '../../src/assets/brand/apple-touch-icon.png';
import favicon32 from '../../src/assets/brand/favicon-32.png';

// Dev-only brand guide (not linked from the site, not in the production build).
// Its copy stays here on purpose: it documents the identity, it is not site content.

type Mode = 'light' | 'dark';
const MODES: { mode: Mode; name: string }[] = [
  { mode: 'light', name: 'الوضع الفاتح' },
  { mode: 'dark', name: 'الوضع الداكن' },
];

const COLORS = [
  { token: 'paper', role: 'الخلفية' },
  { token: 'surface', role: 'سطح البطاقات' },
  { token: 'line', role: 'الحدود والفواصل' },
  { token: 'ink', role: 'النص الأساسي والشعار' },
  { token: 'muted', role: 'النص الثانوي' },
  { token: 'accent', role: 'الإشارة: أزرار وتفاصيل صغيرة' },
  { token: 'accent-text', role: 'الإشارة كنص: روابط وتسميات قصيرة' },
  { token: 'on-accent', role: 'النص فوق الإشارة' },
];

// Text/background pairs that appear in the design, and what each must pass.
const PAIRS: { fg: string; bg: string; use: string; min: number }[] = [
  { fg: 'ink', bg: 'paper', use: 'نص أساسي', min: 4.5 },
  { fg: 'ink', bg: 'surface', use: 'نص في بطاقة', min: 4.5 },
  { fg: 'muted', bg: 'paper', use: 'نص ثانوي', min: 4.5 },
  { fg: 'muted', bg: 'surface', use: 'نص ثانوي في بطاقة', min: 4.5 },
  { fg: 'on-accent', bg: 'accent', use: 'نص الزر الأساسي', min: 4.5 },
  { fg: 'accent-text', bg: 'paper', use: 'الإشارة كنص', min: 4.5 },
  { fg: 'accent-text', bg: 'surface', use: 'الإشارة كنص في بطاقة', min: 4.5 },
  { fg: 'accent', bg: 'paper', use: 'الإشارة كعنصر (ليست نصاً)', min: 3 },
];

const READING =
  'أحب أسوّي تجارب رقمية تعلق في البال، وعندي حس عالي بالتصميم. أبدأ كل مشروع بفهم احتياج العميل وجمهوره، ' +
  'ثم أرسم هيكل الصفحات وأختبر الأفكار قبل أن أكتب سطراً واحداً من الكود. بعدها أبني الواجهات بعناية، ' +
  'وأهتم بسرعة التحميل ووضوح النصوص وسهولة الاستخدام على الجوال والكمبيوتر. وبعد الإطلاق أتابع الأداء، ' +
  'وأستمع لملاحظات المستخدمين، وأحسّن ما يحتاج تحسين، لأن الموقع الجيد لا يكتمل في يوم واحد. ' +
  'أعمل بأدوات حديثة مثل React وFigma، وأتابع كل جديد في المجال حتى تبقى أعمالي سريعة وآمنة وسهلة التطوير، ' +
  'وأؤمن أن التفاصيل الصغيرة هي التي تصنع الفرق في النهاية. أرقام للاختبار: ٢٠٢٦ و2026 و35000.';

const SCALE = [
  { cls: 'text-display font-bold', token: 'display', px: 88, sample: 'مرحبا، أنا غازي' },
  { cls: 'text-h1 font-bold', token: 'h1', px: 52, sample: 'مطوّر واجهات' },
  { cls: 'text-h2 font-bold', token: 'h2', px: 36, sample: 'ايش أقدر أقدّم لك' },
  { cls: 'text-statement', token: 'statement', px: 30, sample: 'أحاول أسوّي تجارب رقمية تعلق في البال.' },
  { cls: 'text-h3 font-medium', token: 'h3', px: 24, sample: 'تصميم UI/UX' },
  { cls: 'text-lead', token: 'lead', px: 22, sample: 'أحب أسوّي تجارب رقمية تعلق في البال.' },
  { cls: 'text-body', token: 'body', px: 18, sample: 'النص الأساسي لكل الفقرات.' },
  { cls: 'text-small', token: 'small', px: 16, sample: 'نص مساعد وتسميات الأزرار الصغيرة.' },
];

const WEIGHTS = [
  { w: 400, name: 'Regular', use: 'الفقرات' },
  { w: 500, name: 'Medium', use: 'الأزرار والعناوين الصغيرة' },
  { w: 600, name: 'SemiBold', use: 'عند الحاجة فقط' },
  { w: 700, name: 'Bold', use: 'العناوين' },
];

function luminance(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Reads the real token values of each mode from the CSS, so the table can never drift. */
function useTokenValues() {
  const [values, setValues] = useState<Record<Mode, Record<string, string>> | null>(null);
  useEffect(() => {
    const read = (mode: Mode) => {
      const el = document.createElement('div');
      el.dataset.theme = mode;
      document.body.append(el);
      const style = getComputedStyle(el);
      const out = Object.fromEntries(COLORS.map(({ token }) => [token, style.getPropertyValue(`--gs-${token}`).trim()]));
      el.remove();
      return out;
    };
    setValues({ light: read('light'), dark: read('dark') });
  }, []);
  return values;
}

/** Counts Arabic letters on each rendered line of a paragraph. */
function useLettersPerLine(ref: React.RefObject<HTMLElement | null>) {
  const [stats, setStats] = useState<{ lines: number; avg: number; min: number; max: number } | null>(null);
  useEffect(() => {
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      const lines = new Map<number, number>();
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
        for (let i = 0; i < node.length; i++) {
          if (!/[ؠ-ي]/.test(node.data[i])) continue;
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const top = Math.round(range.getBoundingClientRect().top / 4);
          lines.set(top, (lines.get(top) ?? 0) + 1);
        }
      }
      const counts = [...lines.values()].slice(0, -1); // the last line is short by nature
      if (!counts.length) return;
      setStats({
        lines: lines.size,
        avg: Math.round(counts.reduce((a, b) => a + b, 0) / counts.length),
        min: Math.min(...counts),
        max: Math.max(...counts),
      });
    };
    document.fonts.ready.then(measure);
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [ref]);
  return stats;
}

/** Small label: IBM Plex Mono when it is all Latin and numbers, Readex Pro when it has Arabic. */
const Label = ({ children }: { children: string }) =>
  /[\u0600-\u06FF]/.test(children) ? (
    <span className="text-label text-muted">{bidi(children)}</span>
  ) : (
    <span dir="ltr" className="font-mono text-label text-muted">
      {children}
    </span>
  );

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="border-t border-line py-16">
      <h2 className="mb-8 text-h2 font-bold">{title}</h2>
      {children}
    </section>
  );
}

/** A block forced into one mode, whatever the page's mode is. */
function ModePanel({ mode, name, children }: { mode: Mode; name: string; children: React.ReactNode }) {
  return (
    <div data-theme={mode} className="rounded-card border border-line bg-paper p-6 text-ink">
      <div className="mb-4">
        <Label>{name}</Label>
      </div>
      {children}
    </div>
  );
}

function ProjectCard() {
  return (
    <article className="flex max-w-sm flex-col gap-4 rounded-card border border-line bg-surface p-6">
      <div className="halftone aspect-video rounded-sm text-line" />
      <div className="flex flex-wrap gap-2">
        {['React', 'TypeScript', 'Tailwind'].map((t) => (
          <span key={t} className="rounded-sm border border-line px-2 py-0.5 font-mono text-label text-muted">
            {t}
          </span>
        ))}
      </div>
      <h3 className="text-h3 font-bold">{bidi('موقع الكشاف')}</h3>
      <p className="text-small text-muted">{bidi('منصة لتنظيم بيانات أكثر من 35000 مستخدم، مبنية بـ React وNode.js.')}</p>
      <a href="#samples" className="self-start text-small font-medium underline decoration-accent decoration-2 underline-offset-8">
        شوف المشروع
      </a>
    </article>
  );
}

export default function BrandGuide() {
  const tokens = useTokenValues();
  const paragraph = useRef<HTMLParagraphElement>(null);
  const perLine = useLettersPerLine(paragraph);

  return (
    <div className="mx-auto max-w-6xl px-gutter pb-24">

      <header className="flex items-center justify-between gap-6 py-8">
        <div className="flex items-center gap-4">
          <LogoMark className="h-7 w-auto" />
          <div>
            <h1 className="text-h3 font-bold">دليل الهوية: حبر وإشارة</h1>
            <Label>dev only · not in build</Label>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <Section id="logo" title="الشعار الرئيسي: الكيكاب">
        <p className="mb-8 max-w-read text-body text-muted">
          الصورة الأصلية مقسومة إلى طبقتين: القاعدة في الأسفل، والوجه فوقها. مرّر المؤشر على المفتاح أو اضغطه، فينزل الوجه وحده. وتتبدّل
          الطبقتان مع الوضع.
        </p>
        <div className="grid gap-6 md:grid-cols-2">
          {MODES.map(({ mode, name }) => (
            <ModePanel key={mode} mode={mode} name={name}>
              <div className="flex justify-center py-4">
                <Keycap className="w-[300px]" />
              </div>
              <div className="flex justify-center">
                <Label>300px · hover 1.5px · press 3px</Label>
              </div>
            </ModePanel>
          ))}
        </div>
        <div className="mt-6 flex items-end gap-8">
          {[
            { px: 160, size: 'w-40' },
            { px: 96, size: 'w-24' },
            { px: 64, size: 'w-16' },
            { px: 48, size: 'w-12' },
          ].map(({ px, size }) => (
            <figure key={px} className="flex flex-col items-center gap-2">
              <Keycap className={size} />
              <Label>{`${px}px`}</Label>
            </figure>
          ))}
          <figure className="flex flex-col items-center gap-2">
            <LogoMark className="h-8 w-auto" />
            <Label>أصغر من 48px: الشعار المسطح</Label>
          </figure>
          <figure className="flex flex-col items-center gap-2">
            <img src={appleTouchIcon} alt="" width={90} height={90} className="rounded-[20px]" />
            <Label>apple-touch-icon · 180px</Label>
          </figure>
          <figure className="flex flex-col items-center gap-2">
            <img src={favicon32} alt="" width={32} height={32} />
            <Label>favicon-32</Label>
          </figure>
        </div>
      </Section>

      <Section id="mark" title="الشعار المختصر G/S">
        <p className="mb-8 max-w-read text-body text-muted">
          للشريط العلوي والتذييل والأيقونة. يأخذ لون النص، فيتبدّل مع الوضع دون نسخة ثانية.
        </p>
        <div className="grid gap-6 md:grid-cols-2">
          {MODES.map(({ mode, name }) => (
            <ModePanel key={mode} mode={mode} name={name}>
              <div className="flex items-end gap-8">
                {['h-10', 'h-6', 'h-4'].map((h) => (
                  <LogoMark key={h} className={`${h} w-auto`} />
                ))}
                <div className="flex size-8 items-center justify-center rounded-sm bg-ink text-paper">
                  <LogoMark className="h-3 w-auto" />
                </div>
              </div>
            </ModePanel>
          ))}
        </div>
      </Section>

      <Section id="colors" title="الألوان">
        <div className="grid gap-6 md:grid-cols-2">
          {MODES.map(({ mode, name }) => (
            <ModePanel key={mode} mode={mode} name={name}>
              <ul className="flex flex-col gap-3">
                {COLORS.map(({ token, role }) => (
                  <li key={token} className="flex items-center gap-4">
                    <span className="size-10 shrink-0 rounded-sm border border-line" style={{ background: `var(--color-${token})` }} />
                    <span className="flex-1 text-small">{role}</span>
                    <span dir="ltr" className="font-mono text-label text-muted">
                      {token} {tokens?.[mode][token]}
                    </span>
                  </li>
                ))}
              </ul>
            </ModePanel>
          ))}
        </div>

        <h3 className="mt-12 mb-4 text-h3 font-medium">التباين (WCAG AA)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-small">
            <thead>
              <tr className="border-b border-line text-start text-muted">
                <th className="py-2 text-start font-medium">الاستخدام</th>
                <th className="py-2 text-start font-medium">الزوج</th>
                <th className="py-2 text-start font-medium">الحد الأدنى</th>
                {MODES.map(({ mode, name }) => (
                  <th key={mode} className="py-2 text-start font-medium">{name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PAIRS.map(({ fg, bg, use, min }) => (
                <tr key={fg + bg} className="border-b border-line">
                  <td className="py-3">{use}</td>
                  <td className="py-3 font-mono text-label">
                    <span dir="ltr">{`${fg} / ${bg}`}</span>
                  </td>
                  <td className="py-3 font-mono text-label">
                    <span dir="ltr">{min}:1</span>
                  </td>
                  {MODES.map(({ mode }) => {
                    if (!tokens) return <td key={mode} />;
                    const ratio = contrast(tokens[mode][fg], tokens[mode][bg]);
                    const pass = ratio >= min;
                    return (
                      <td key={mode} className="py-3 font-mono text-label">
                        <span dir="ltr">
                          {ratio.toFixed(2)}:1 {pass ? '✓' : '✗'}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-read text-small text-muted">
          الإشارة على الخلفية الفاتحة تحت 3:1، لذلك لا تُستخدم في الوضع الفاتح لنص أو لأيقونة تحمل معنى. مكانها هناك خلفية الزر الأساسي (والنص فوقها
          بلون الحبر) والتفاصيل الزخرفية.
        </p>
      </Section>

      <Section id="type" title="الخط: Readex Pro">
        <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WEIGHTS.map(({ w, name, use }) => (
            <div key={w} className="rounded-card border border-line p-5">
              <div className="text-h2" style={{ fontWeight: w }}>هلا، أنا غازي</div>
              <div className="mt-2 flex justify-between gap-2">
                <Label>{`${name} ${w}`}</Label>
                <span className="text-small text-muted">{use}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mb-12 flex flex-col gap-5">
          {SCALE.map(({ cls, token, px, sample }) => (
            <div key={token} className="flex items-baseline gap-6 border-b border-line pb-4">
              <span className="w-28 shrink-0">
                <Label>{`text-${token} · ${px}px`}</Label>
              </span>
              <span className={cls}>{bidi(sample)}</span>
            </div>
          ))}
        </div>

        <h3 className="mb-2 text-h3 font-medium">الفقرة: 18px، تباعد 1.8، Regular، عرض max-w-read</h3>
        <p className="mb-6">
          <Label>
            {perLine
              ? `${perLine.lines} lines · avg ${perLine.avg} letters/line · min ${perLine.min} · max ${perLine.max}`
              : '…'}
          </Label>
        </p>
        <p ref={paragraph} className="max-w-read text-body">
          {bidi(READING)}
        </p>

        <h3 className="mt-12 mb-4 text-h3 font-medium">IBM Plex Mono: للتسميات التقنية والأرقام فقط</h3>
        <div className="flex flex-wrap items-center gap-4" dir="ltr">
          <Label>v2.0 · 2026 · 35,000 users</Label>
          <span className="font-mono text-label font-medium">REACT / FIGMA / NODE</span>
          <span className="font-mono text-small">npm run build</span>
        </div>
      </Section>

      <Section id="samples" title="عناصر">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <h3 className="text-h3 font-medium">الأزرار</h3>
            <div className="flex flex-wrap items-center gap-4">
              <button type="button" className="key-button rounded-key border border-accent bg-accent px-6 py-3 text-small font-medium text-on-accent">
                شوف أعمالي
              </button>
              <button type="button" className="key-button rounded-key border border-line bg-paper px-6 py-3 text-small font-medium text-ink">
                راسلني
              </button>
              <a href="#samples" className="text-small font-medium text-accent-text underline decoration-2 underline-offset-8">
                اطلب عرض سعر
              </a>
            </div>

            <h3 className="mt-6 text-h3 font-medium">التسميات التقنية</h3>
            <div className="flex flex-wrap gap-2">
              {['React', 'Figma', 'UI/UX', 'API', 'TypeScript'].map((t) => (
                <span key={t} className="rounded-sm border border-line px-2 py-0.5 font-mono text-label text-muted">
                  {t}
                </span>
              ))}
              <span className="inline-flex items-center gap-2 rounded-sm px-2 py-0.5 font-mono text-label text-muted">
                <span className="size-2 rounded-full bg-accent" /> available
              </span>
            </div>

            <h3 className="mt-6 text-h3 font-medium">ملمس halftone</h3>
            <div className="flex gap-4">
              <div className="halftone size-24 rounded-card border border-line text-ink" />
              <div className="halftone size-24 rounded-card border border-line text-line" />
              <div className="halftone size-24 rounded-card border border-line bg-size-[4px_4px] text-muted" />
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <h3 className="text-h3 font-medium">بطاقة مشروع</h3>
            <ProjectCard />
          </div>
        </div>
      </Section>

      <Section id="motion" title="الحركة">
        <div className="flex flex-wrap items-center gap-12">
          <figure className="flex flex-col items-center gap-3">
            <Keycap className="w-56" />
            <Label>hover: 1.5px · press: 3px · 90ms / 180ms</Label>
          </figure>
          <figure className="flex flex-col items-center gap-3">
            <ThemeToggle />
            <Label>زر الوضع: يحفظ الاختيار</Label>
          </figure>
        </div>
        <p className="mt-6 max-w-read text-small text-muted">
          مع إعداد «تقليل الحركة» في الجهاز يبقى الشعار والأزرار ثابتة، ويتغيّر شكل الحافة فقط.
        </p>
      </Section>
    </div>
  );
}
