import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { content } from '../content';
import { bidi } from '../lib/bidi';
import keyBase from '../assets/brand/keycap-light-base.webp';
import keyFace from '../assets/brand/keycap-light-face.webp';
import evc from '../assets/makkah/evc.webp';
import kahatain from '../assets/makkah/kahatain.webp';
import minhaj from '../assets/makkah/minhaj.svg';
import wadiMakkah from '../assets/makkah/wadi-makkah.webp';
import ayman from '../assets/clients/ayman.webp';
import knowledgeX from '../assets/clients/knowledgex.webp';
import { OBJECTS, SECTIONS, type SectionId } from './config';
import { Director, type Mode } from './director';
import MessageForm from './MessageForm';
import { PROJECTS } from './projects';

const { header, brand, hero, makkah, projects, testimonials, contact } = content;
const EMAIL = 'suruji.188@gmail.com';

const indexOf = (id: string) => SECTIONS.findIndex((s) => s.id === id);
const fromHash = () => Math.max(0, indexOf(location.hash.slice(1)));

function firstMode(): Mode {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return 'still';
  const { deviceMemory = 8, hardwareConcurrency = 8 } = navigator as Navigator & { deviceMemory?: number };
  return deviceMemory <= 2 || hardwareConcurrency <= 2 ? 'images' : 'live';
}

/** A heading in two lines, cut after a number of words; one line on phones. */
function Headline({ id, text, words, level = 2 }: { id: SectionId; text: string; words: number; level?: 1 | 2 }) {
  const all = text.split(' ');
  const H = level === 1 ? 'h1' : 'h2';
  return (
    <H id={`${id}-title`} tabIndex={-1} className="headline">
      <span className="line"><span data-part="line1">{bidi(all.slice(0, words).join(' '))}</span></span>{' '}
      <span className="line"><span data-part="line2">{bidi(all.slice(words).join(' '))}</span></span>
    </H>
  );
}

/** One screen: the block with its tag and heading, the cards above it, and what sits on its foot. */
function Section({ id, current, title, cards, foot, children }: {
  id: SectionId; current: boolean; title: ReactNode; cards: ReactNode; foot?: ReactNode; children?: ReactNode;
}) {
  return (
    <section className={`sec sec-${id}`} data-side={SECTIONS[indexOf(id)].side} aria-labelledby={`${id}-title`} inert={!current}>
      <svg className="block" aria-hidden="true"><path /></svg>
      <p className="tag" data-part="tag">{bidi(header.nav[id])}</p>
      {title}
      <div className="stack">{cards}</div>
      {foot && <div className="foot" data-part="button">{foot}</div>}
      {children}
    </section>
  );
}

function HeroText() {
  // The phrase never leaves the "و" before it or the comma after it on another line.
  const [before, after] = hero.description.split(hero.highlight);
  const space = before.lastIndexOf(' ') + 1;
  return (
    <p>
      {bidi(before.slice(0, space))}
      <span className="nowrap">{before.slice(space)}<mark>{bidi(hero.highlight)}</mark>{after.slice(0, 1)}</span>
      {bidi(after.slice(1))}
    </p>
  );
}

const partners = [
  { src: wadiMakkah, alt: makkah.partners.wadiMakkah, width: 400, height: 282 },
  { src: kahatain, alt: makkah.partners.kahatain, width: 400, height: 186 },
  { src: evc, alt: makkah.partners.evc, width: 480, height: 128 },
];

const clients = [
  { ...testimonials.items.ayman, photo: ayman },
  { ...testimonials.items.salwa, photo: knowledgeX },
];

function projectCount(n: number) {
  const { countOne, countTwo, countFew, countMany } = projects.file;
  return (n === 1 ? countOne : n === 2 ? countTwo : n <= 10 ? countFew : countMany).replace('{n}', String(n));
}

/** Frames per second, for trying the page on a real phone: add ?fps to the address. */
function Fps({ stage }: { stage: { current: HTMLElement | null } }) {
  const [text, setText] = useState('…');
  useEffect(() => {
    const el = stage.current!;
    const on = (e: Event) => {
      const { fps, level } = (e as CustomEvent<{ fps: number; level: number }>).detail;
      setText(`${fps.toFixed(0)} fps · L${level}`);
    };
    el.addEventListener('fps', on);
    return () => el.removeEventListener('fps', on);
  }, [stage]);
  return <output className="fps" dir="ltr">{text}</output>;
}

export default function App() {
  const [current, setCurrent] = useState(fromHash);
  const [project, setProject] = useState(0);
  const [client, setClient] = useState(0);
  const [menu, setMenu] = useState(false);
  const [mode, setMode] = useState<Mode>(firstMode);
  const stage = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const menuBox = useRef<HTMLDivElement>(null);
  const director = useRef<Director | null>(null);
  const state = useRef({ current, project });
  state.current.project = project;

  const go = useCallback((index: number) => {
    if (index === state.current.current) return;
    // Focus must not stay in a section that is going away: it moves to the new one's heading.
    const moveFocus = !!document.activeElement?.closest('.sec');
    state.current.current = index;
    setCurrent(index);
    setMenu(false);
    history.replaceState(null, '', index ? `#${SECTIONS[index].id}` : location.pathname + location.search);
    director.current?.show(index);
    if (moveFocus) {
      (document.activeElement as HTMLElement).blur();
      requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`${SECTIONS[index].id}-title`)?.focus({ preventScroll: true })));
    }
  }, []);

  const choose = useCallback((index: number) => {
    setProject(index);
    director.current?.swap(PROJECTS[index].object);
  }, []);

  useEffect(() => {
    const instance = new Director({
      stage: stage.current!,
      holder: holder.current!,
      mode,
      start: state.current.current,
      object: (index) => {
        const { id } = SECTIONS[index];
        if (id === 'projects') return PROJECTS[state.current.project].object;
        return ({ about: 'ghazi', makkah: 'makkah', testimonials: 'keycap', contact: 'typewriter' } as const)[id];
      },
      onSection: go,
      onItem: (step) => {
        if (SECTIONS[state.current.current].id === 'projects') choose((state.current.project + step + PROJECTS.length) % PROJECTS.length);
        else setClient((c) => (c + step + clients.length) % clients.length);
      },
      onMode: setMode,
    });
    director.current = instance;
    return () => instance.dispose();
  }, [mode, go, choose]);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => setMode(firstMode());
    const onHash = () => go(fromHash());
    media.addEventListener('change', onMotion);
    window.addEventListener('hashchange', onHash);
    return () => {
      media.removeEventListener('change', onMotion);
      window.removeEventListener('hashchange', onHash);
    };
  }, [go]);

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => !menuBox.current?.contains(e.target as Node) && setMenu(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenu(false);
      menuBox.current?.querySelector('button')?.focus();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menu]);

  const link = (id: SectionId) => ({
    href: `#${id}`,
    'aria-current': SECTIONS[current].id === id ? ('true' as const) : undefined,
    onClick: (e: MouseEvent) => {
      e.preventDefault();
      setMenu(false);
      go(indexOf(id));
    },
  });
  const is = (id: SectionId) => SECTIONS[current].id === id;
  const shown = PROJECTS[project];

  return (
    <div ref={stage} className="stage" data-mode={mode}>
      {SECTIONS.map(({ id }) => <div key={id} className={`sky sky-${id}`} aria-hidden="true" />)}
      <div ref={holder} className="field" aria-hidden="true">
        {mode === 'images' && (Object.keys(OBJECTS) as (keyof typeof OBJECTS)[]).map((id) => (
          <img key={id} data-object={id} src={OBJECTS[id].src} alt="" decoding="async" draggable={false} style={{ opacity: 0 }} />
        ))}
      </div>

      <header className="nav">
        <a {...link('about')} className="logo" aria-label={brand.logoLabel}>
          <img src={keyBase} alt="" width={597} height={597} />
          <img src={keyFace} alt="" width={597} height={597} />
        </a>
        <nav className="links" aria-label={header.menuLabel}>
          {SECTIONS.slice(0, -1).map(({ id }) => <a key={id} {...link(id)}>{bidi(header.nav[id])}</a>)}
        </nav>
        <nav className="dots" aria-label={header.menuLabel}>
          {SECTIONS.map(({ id }) => <a key={id} {...link(id)} aria-label={header.nav[id]} />)}
        </nav>
        <a {...link('contact')} className="cta">{bidi(header.nav.contact)}</a>
        <div ref={menuBox} className="menu">
          <button type="button" aria-label={header.menuLabel} aria-expanded={menu} onClick={() => setMenu(!menu)}><i /><i /></button>
          <nav inert={!menu} data-open={menu || undefined} aria-label={header.menuLabel}>
            {SECTIONS.map(({ id }) => <a key={id} {...link(id)}>{bidi(header.nav[id])}</a>)}
          </nav>
        </div>
      </header>

      <main>
        <Section
          id="about"
          current={is('about')}
          title={<Headline id="about" text={hero.title} words={1} level={1} />}
          cards={<div className="card lead" data-part="card1" data-scroll><HeroText /></div>}
          foot={<a href="#projects" className="button" onClick={link('projects').onClick}>{bidi(hero.cta)}</a>}
        >
          <span role="img" aria-label={hero.photoAlt} className="sr" />
          <p className="caption" dir="ltr" data-part="card">{hero.photoCaption}</p>
        </Section>

        <Section
          id="makkah"
          current={is('makkah')}
          title={<Headline id="makkah" text={makkah.highlight} words={2} />}
          cards={
            <div className="card" data-part="card1" data-scroll>
              <p className="mono" dir="ltr">{makkah.coordinates}</p>
              {makkah.paragraphs.slice(0, -1).map((text) => <p key={text}>{bidi(text)}</p>)}
              <div className="with-app">
                <p>{bidi(makkah.paragraphs.at(-1)!)}</p>
                <img src={minhaj} alt={makkah.appLogoAlt} width={191} height={191} />
              </div>
            </div>
          }
          foot={
            <div className="partners">
              <p>{bidi(makkah.partners.label)}</p>
              <ul>{partners.map((p) => <li key={p.src}><img {...p} /></li>)}</ul>
            </div>
          }
        >
          <span role="img" aria-label={makkah.photoAlt} className="sr" />
          <p className="caption" dir="ltr" data-part="card">{makkah.photoCaption}</p>
        </Section>

        <Section
          id="projects"
          current={is('projects')}
          title={<Headline id="projects" text={projects.title} words={2} />}
          cards={
            <>
              <div className="card list" data-part="card1" data-scroll>
                <p className="small count">{bidi(projectCount(PROJECTS.length))}</p>
                <ul>
                  {PROJECTS.map((p, i) => (
                    <li key={p.title}>
                      <button type="button" aria-pressed={i === project} aria-label={`${p.title}، ${p.year}`} onClick={() => choose(i)}>
                        <span className="thumb" data-white={p.white || undefined}><img src={p.logo} alt="" /></span>
                        <span className="name">{bidi(p.title)}</span>
                        <span className="mono">{p.year}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card detail" data-part="card" data-scroll aria-live="polite">
                <div key={project} className="fresh">
                  <h3>{bidi(shown.title)} <span className="mono">{shown.year}</span></h3>
                  <p>{bidi(shown.description)}</p>
                </div>
              </div>
            </>
          }
          foot={shown.url && (
            <a href={shown.url} target="_blank" rel="noopener noreferrer" className="button">
              {bidi(projects.visitLink)}
              <span className="sr">{shown.title}</span>
            </a>
          )}
        />

        <Section
          id="testimonials"
          current={is('testimonials')}
          title={<Headline id="testimonials" text={testimonials.title} words={1} />}
          cards={
            <>
              <div className="who" data-part="card1">
                {clients.map((c, i) => (
                  <button key={c.name} type="button" aria-pressed={i === client} onClick={() => setClient(i)}>{bidi(c.name)}</button>
                ))}
              </div>
              <div className="quotes">
                {clients.map((c, i) => (
                  <figure key={c.name} className="card quote" data-part={i ? 'card' : 'card1'} data-scroll data-on={i === client || undefined}>
                    <blockquote>{bidi(c.quote)}</blockquote>
                    <figcaption>
                      <img src={c.photo} alt="" width={288} height={288} />
                      <span><b>{bidi(c.name)}</b><span className="small">{bidi(c.title)}</span></span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </>
          }
        />

        <Section
          id="contact"
          current={is('contact')}
          title={<Headline id="contact" text={contact.title} words={2} />}
          cards={
            <div className="card" data-part="card1" data-scroll>
              <p>{bidi(contact.description)}</p>
              <MessageForm />
            </div>
          }
          foot={
            <div className="direct">
              <p className="small">{bidi(contact.direct)}</p>
              <p>
                <a href={`mailto:${EMAIL}`} dir="ltr">{EMAIL}</a>
                <a href={contact.linkedInUrl} target="_blank" rel="noopener noreferrer" dir="ltr">{contact.linkedInLabel}</a>
              </p>
            </div>
          }
        >
          <p className="caption copyright" data-part="card">© {bidi(`${new Date().getFullYear()} ${contact.copyright}`)}</p>
        </Section>
      </main>

      <div className="rim" aria-hidden="true" />
      <p className="sr" aria-live="polite">{header.nav[SECTIONS[current].id]}</p>
      {new URLSearchParams(location.search).has('fps') && <Fps stage={stage} />}
    </div>
  );
}
