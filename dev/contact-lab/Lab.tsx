import { useState } from 'react';
import ThemeToggle from '../../src/components/brand/ThemeToggle';
import CodeTypewriter, { type Body } from '../../src/components/typewriter/CodeTypewriter';
import { bidi } from '../../src/lib/bidi';
import PhotoTypewriter, { TINTS, type Tint } from './PhotoTypewriter';

// Compares the two typewriters for the contact section. Development only, never built.
// The choice is in the address: ?v=photo|code&color=...
type Version = 'photo' | 'code';

const BODIES: Record<Body, string> = { olive: 'أخضر زيتي', ink: 'أسود حبر', signal: 'برتقالي الهوية' };

const params = new URLSearchParams(location.search);
const pick = <T extends string>(value: string | null, from: Record<T, unknown>, or: T) => (value && value in from ? (value as T) : or);

function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: Record<T, string>; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {(Object.keys(options) as T[]).map((id) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className="key-button rounded-key border border-line bg-surface px-4 py-2 text-small font-medium aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent"
        >
          {bidi(options[id])}
        </button>
      ))}
    </div>
  );
}

export default function Lab() {
  const [version, setVersion] = useState<Version>(params.get('v') === 'photo' ? 'photo' : 'code');
  const [body, setBody] = useState<Body>(pick(params.get('color'), BODIES, 'olive'));
  const [tint, setTint] = useState<Tint>(pick(params.get('color'), TINTS, 'original'));

  const go = (v: Version, color: string) => history.replaceState(null, '', `?v=${v}&color=${color}`);

  return (
    <main className="mx-auto max-w-3xl px-gutter py-10">
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-h3 font-bold">تجارب الآلة الكاتبة</h1>
        <ThemeToggle />
      </div>
      <div className="mt-6 grid gap-3">
        <Choice
          label="النسخة"
          options={{ photo: 'أ. الصور', code: 'ب. الكود' }}
          value={version}
          onChange={(v) => {
            setVersion(v);
            go(v, v === 'photo' ? tint : body);
          }}
        />
        {version === 'photo' ? (
          <Choice
            label="اللون بالفلاتر"
            options={Object.fromEntries(Object.entries(TINTS).map(([id, t]) => [id, t.name])) as Record<Tint, string>}
            value={tint}
            onChange={(t) => {
              setTint(t);
              go('photo', t);
            }}
          />
        ) : (
          <Choice
            label="لون الجسم"
            options={BODIES}
            value={body}
            onChange={(b) => {
              setBody(b);
              go('code', b);
            }}
          />
        )}
      </div>

      {/* Wider than the text on phones: edge to edge. */}
      <div className="-mx-4 mt-10 sm:mx-auto sm:max-w-[560px]">
        {version === 'photo' ? <PhotoTypewriter tint={tint} /> : <CodeTypewriter body={body} />}
      </div>

      {version === 'photo' && (
        <p className="mt-10 max-w-read text-small text-muted">
          {bidi('الصور مرجعية بلا ترخيص، ومجلدها خارج git. فلتر CSS يلوّن كل ما في الصورة معاً، فيتغير النحاس مع الجسم. الورقة وحدها معزولة عن الفلتر.')}
        </p>
      )}
    </main>
  );
}
