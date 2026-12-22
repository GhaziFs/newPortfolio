import React, { useState } from 'react';
import ThemeToggle from '../../src/components/brand/ThemeToggle';
import { bidi } from '../../src/lib/bidi';
import Keys from './Keys';
import Letters from './Letters';
import Quotes from './Quotes';
import './lab.css';

const options = [
  { id: 'letters', name: 'الرسائل', note: 'كل رأي رسالة وصلت لغازي، عليها طابع العميل، وتنفرد مرة واحدة عند ظهورها. بعدها مباشرة قسم الآلة الكاتبة الذي يكتب فيه الزائر رسالته.', View: Letters },
  { id: 'quotes', name: 'الكلام الكبير', note: 'بلا بطاقات: كلام العميل كبير على الصفحة، وصورته ملصق بجانبه، والصفوف متعاكسة مثل الواجهة الأولى و«من مكة».', View: Quotes },
  { id: 'keys', name: 'المفاتيح', note: 'كل عميل مفتاح، والضغط عليه يعرض رأيه. رأي واحد ظاهر في كل مرة.', View: Keys },
];

/** Development only: options for the clients section, to compare. */
export default function Lab() {
  const [run, setRun] = useState(0);
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-paper">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-gutter py-3">
          <nav className="flex flex-wrap gap-x-5 gap-y-1 text-small font-medium">
            {options.map((o, i) => (
              <a key={o.id} href={`#${o.id}`} className="hover:text-accent-text">
                {bidi(`${i + 1}. ${o.name}`)}
              </a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-3">
            <button type="button" onClick={() => setRun(run + 1)} className="key-button h-11 cursor-pointer rounded-key border border-line px-3 text-small font-medium">
              أعد الحركة
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main>
        {options.map(({ id, name, note, View }, i) => (
          <div key={id} id={id} className="scroll-mt-20 border-b border-line">
            <div className="mx-auto max-w-6xl px-gutter pt-10">
              <p className="text-small font-bold text-accent-text">{bidi(`الشكل ${i + 1}: ${name}`)}</p>
              <p className="max-w-read text-small text-muted">{note}</p>
            </div>
            <View key={run} />
          </div>
        ))}
      </main>
    </>
  );
}
