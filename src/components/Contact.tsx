import React from 'react';
import { content } from '../content';
import { bidi } from '../lib/bidi';
import LogoMark from './brand/LogoMark';
import PhotoTypewriter from './typewriter/PhotoTypewriter';

const { contact } = content;

const EMAIL = 'suruji.188@gmail.com';

const link =
  'font-medium text-ink underline decoration-accent decoration-2 underline-offset-8 hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text';

/** How to reach Ghazi: a message on the typewriter, or directly. */
const Contact: React.FC = () => (
  <>
    <section id="contact" className="bg-paper py-section text-ink">
      <div className="mx-auto flex max-w-6xl flex-col items-center px-gutter text-center">
        <h2 className="text-h2 font-bold sm:text-h1">{bidi(contact.title)}</h2>
        <p className="mt-5 max-w-read text-balance text-body sm:text-lead">{bidi(contact.description)}</p>

        <h3 className="mt-14 text-h3 font-bold">{bidi(contact.write.title)}</h3>
        {/* One of the two, by the device: with a mouse, so a keyboard too, or touch only. */}
        <p className="mt-2 hidden text-body text-muted pointer-fine:block">{bidi(contact.write.hint)}</p>
        <p className="mt-2 text-balance text-body text-muted pointer-fine:hidden">{bidi(contact.write.touchHint)}</p>

        {/* Typing only: sending comes with the next step. 500px at most, where the photo is still
            sharp. Edge to edge on phones. */}
        <div className="mt-8 w-[calc(100%+2rem)] max-w-[500px] text-start sm:w-full">
          <PhotoTypewriter />
        </div>

        <p className="mt-10 text-small text-muted">{bidi(contact.direct)}</p>
        <ul className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-small sm:gap-x-6 sm:text-body">
          <li>
            <a href={`mailto:${EMAIL}`} className={link}>
              <bdi>{EMAIL}</bdi>
            </a>
          </li>
          <li>
            <a href={contact.linkedInUrl} target="_blank" rel="noopener noreferrer" className={link}>
              {bidi(contact.linkedInLabel)}
            </a>
          </li>
        </ul>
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
