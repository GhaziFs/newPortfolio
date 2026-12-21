import React from 'react';
import { content } from '../content';
import { bidi } from '../lib/bidi';
import LogoMark from './brand/LogoMark';
import PhotoTypewriter from './typewriter/PhotoTypewriter';

const { contact } = content;

const EMAIL = 'suruji.188@gmail.com';
// Empty for now, so it does not show. It appears by itself once there is a real address here.
const LINKEDIN = '#';

const link =
  'font-medium text-ink underline decoration-accent decoration-2 underline-offset-8 hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text';

/** What Ghazi offers and how to reach him, beside the typewriter for writing to him. */
const Contact: React.FC = () => (
  <>
    <section id="contact" className="bg-paper py-section text-ink">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-gutter lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          {/* A mono label like the others, but Plex Mono has no Arabic letters. */}
          <p className="text-label text-muted">{bidi(contact.drive)}</p>
          <h2 className="mt-3 text-h2 font-bold sm:text-h1">{bidi(contact.title)}</h2>
          <p className="mt-5 max-w-read text-body">{bidi(contact.description)}</p>

          <ul className="mt-7 flex flex-wrap gap-2">
            {contact.services.map((name) => (
              <li key={name} className="rounded-sm border border-line bg-surface px-3 py-1 text-label font-medium">
                {bidi(name)}
              </li>
            ))}
          </ul>

          <p className="mt-10 max-w-read text-body">{bidi(contact.typeHint)}</p>

          <p className="mt-6 text-small text-muted">{bidi(contact.direct)}</p>
          <ul className="mt-2 flex flex-wrap gap-x-8 gap-y-3 text-body">
            <li>
              <a href={`mailto:${EMAIL}`} className={link}>
                <bdi>{EMAIL}</bdi>
              </a>
            </li>
            {!LINKEDIN.startsWith('#') && (
              <li>
                <a href={LINKEDIN} className={link}>
                  {bidi(contact.linkedInLabel)}
                </a>
              </li>
            )}
          </ul>
        </div>

        {/* Typing only: sending comes with the next step. Wider than the text on phones. */}
        <div className="-mx-4 sm:mx-auto sm:w-full sm:max-w-[560px]">
          <PhotoTypewriter />
        </div>
      </div>
    </section>

    <footer className="border-t border-line bg-paper text-muted">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-gutter py-8">
        <p className="text-label">
          © {bidi(`${new Date().getFullYear()}`)} {bidi(contact.copyright)}
        </p>
        <LogoMark className="h-5 w-auto text-ink" />
      </div>
    </footer>
  </>
);

export default Contact;
