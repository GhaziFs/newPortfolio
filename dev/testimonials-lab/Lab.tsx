import { useState } from 'react';
import ThemeToggle from '../../src/components/brand/ThemeToggle';
import { bidi } from '../../src/lib/bidi';
import IndexCards from './IndexCards';
import StickyNotes from './StickyNotes';
import TypedLetters from './TypedLetters';
import './lab.css';

const ideas = [
  { id: 'letters', letter: 'أ', name: 'رسائل مطبوعة', View: TypedLetters },
  { id: 'notes', letter: 'ب', name: 'أوراق ملاحظات ملصقة', View: StickyNotes },
  { id: 'cards', letter: 'ج', name: 'بطاقات فهرسة', View: IndexCards },
];

/** Development only: three ideas for the clients section, to compare. */
export default function Lab() {
  const [run, setRun] = useState(0);
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-paper">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-gutter py-3">
          <nav className="flex gap-4 text-small font-medium">
            {ideas.map(({ id, letter, name }) => (
              <a key={id} href={`#${id}`} className="py-2 hover:text-accent-text">
                {letter}
                <span className="hidden md:inline">. {bidi(name)}</span>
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
        {ideas.map(({ id, letter, name, View }) => (
          <div key={id} id={id} className="scroll-mt-16 border-b border-line">
            <p className="mx-auto max-w-6xl px-gutter pt-10 text-h3 font-bold text-accent-text">
              {letter}. {bidi(name)}
            </p>
            <View key={run} />
          </div>
        ))}
      </main>
    </>
  );
}
