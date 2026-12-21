import { useState } from 'react';
import ThemeToggle from '../../src/components/brand/ThemeToggle';
import CodeTypewriter, { type Body } from '../../src/components/typewriter/CodeTypewriter';
import { bidi } from '../../src/lib/bidi';
import PhotoTypewriter from '../../src/components/typewriter/PhotoTypewriter';

// The typewriters for the contact section. Development only, never built. Ghazi picked the photo; the
// drawn one stays here to compare. The choice is in the address: ?v=photo|code&color=...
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
  const [version, setVersion] = useState<Version>(params.get('v') === 'code' ? 'code' : 'photo');
  const [body, setBody] = useState<Body>(pick(params.get('color'), BODIES, 'olive'));

  const go = (v: Version, color: Body) => history.replaceState(null, '', v === 'photo' ? '?v=photo' : `?v=code&color=${color}`);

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
            go(v, body);
          }}
        />
        {version === 'code' && (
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
        {version === 'photo' ? <PhotoTypewriter /> : <CodeTypewriter body={body} />}
      </div>
    </main>
  );
}
