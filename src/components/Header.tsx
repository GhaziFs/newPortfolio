import React, { useState } from 'react';
import { flushSync } from 'react-dom';
import { content } from '../content';
import { bidi } from '../lib/bidi';
import { KeyLayers } from './brand/Keycap';
import ThemeToggle from './brand/ThemeToggle';

const { nav, logoAlt, menuLabel } = content.header;

const navLinks = [
  { href: '#about', label: nav.about },
  { href: '#vision', label: nav.vision },
  { href: '#services', label: nav.services },
  { href: '#projects', label: nav.projects },
  { href: '#testimonials', label: nav.testimonials },
  { href: '#contact', label: nav.contact },
];

const Header: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const href = e.currentTarget.getAttribute('href');
    if (!href) return;
    const targetId = href.replace(/.*#/, "");
    const elem = document.getElementById(targetId);
    if (!elem) return;
    // offsetTop ignores the sections' slide-in transform, which scrollIntoView counts.
    window.scrollTo({ top: elem.offsetTop, behavior: 'smooth' });
  };
  
  const handleMobileLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Close first: the open menu pushes every section down.
    flushSync(() => setIsOpen(false));
    handleSmoothScroll(e);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper text-ink">
      <nav className="mx-auto max-w-6xl px-gutter">
        <div className="flex h-18 items-center justify-between gap-6">
          <a
            href="#"
            aria-label={logoAlt}
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
              // After a mouse click, let go of focus: otherwise the next key press (an arrow to
              // scroll, say) shows the focus ring around the keycap. Keyboard users keep it.
              if (e.detail > 0) e.currentTarget.blur();
            }}
            className="flex items-center rounded-key focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
          >
            {/* The keycap logo: presses on hover, and takes the visitor back to the top. */}
            <span className="keycap relative block size-12 sm:size-14">
              <KeyLayers eager />
            </span>
          </a>

          <div className="hidden items-center gap-7 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleSmoothScroll}
                className="text-small text-ink underline decoration-transparent decoration-2 underline-offset-8 transition-colors duration-(--duration-base) hover:decoration-accent focus-visible:decoration-accent focus-visible:outline-none"
              >
                {bidi(link.label)}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-expanded={isOpen}
              aria-label={menuLabel}
              className="key-button inline-flex size-11 items-center justify-center rounded-key border border-line bg-paper text-ink md:hidden"
            >
              <svg className="size-5 rtl:-scale-x-100" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16m-7 6h7"}></path>
              </svg>
            </button>
          </div>
        </div>

        {isOpen && (
          <div className="border-t border-line py-4 md:hidden">
            <div className="flex flex-col">
              {navLinks.map((link) => (
                <a key={link.href} href={link.href} className="py-3 text-body text-ink" onClick={handleMobileLinkClick}>
                  {bidi(link.label)}
                </a>
              ))}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;