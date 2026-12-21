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

/** How to reach Ghazi: a message on the typewriter, or directly. */
const Contact: React.FC = () => (
  <>
    <section id="contact" className="bg-paper py-section text-ink">
      <div className="mx-auto grid max-w-6xl items-start gap-14 px-gutter lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          <h2 className="text-h2 font-bold sm:text-h1">{bidi(contact.title)}</h2>
          <p className="mt-5 max-w-read text-body sm:text-lead">{bidi(contact.description)}</p>
        </div>

        <div className="mx-auto w-full max-w-[560px]">
          <h3 className="text-h3 font-bold">{bidi(contact.write.title)}</h3>
          {/* One of the two, by the device: with a mouse, so a keyboard too, or touch only. */}
          <p className="mt-2 hidden text-body text-muted pointer-fine:block">{bidi(contact.write.hint)}</p>
          <p className="mt-2 text-body text-muted pointer-fine:hidden">{bidi(contact.write.touchHint)}</p>

          {/* Typing only: sending comes with the next step. Wider than the text on phones. */}
          <div className="-mx-4 mt-8 sm:mx-0">
            <PhotoTypewriter />
          </div>

          <p className="mt-10 text-small text-muted">{bidi(contact.direct)}</p>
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
