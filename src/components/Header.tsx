import React, { useState } from 'react';
import { flushSync } from 'react-dom';
import { content } from '../content';
import { bidi } from '../lib/bidi';
import logo from '../assets/gsLogo.png';

const { nav, logoAlt } = content.header;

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
    <header className="sticky top-0 z-50 bg-gray-900/70 backdrop-blur-lg">
      <nav className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
         <a
  href="#"
  onClick={(e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }}
  className="flex items-center"
>
  <img
    src={logo}
    alt={logoAlt}
    className="h-10 w-auto object-contain"
  />
</a>
          
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} onClick={handleSmoothScroll} className="text-gray-300 hover:text-teal-400 transition-colors duration-300 relative group">
                {bidi(link.label)}
                <span className="absolute bottom-0 start-0 w-full h-0.5 bg-teal-400 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"></span>
              </a>
            ))}
          </div>

          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-300 focus:outline-none">
              <svg className="w-6 h-6 rtl:-scale-x-100" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16m-7 6h7"}></path>
              </svg>
            </button>
          </div>
        </div>
        
        {isOpen && (
          <div className="md:hidden mt-4">
            <div className="flex flex-col space-y-4">
              {navLinks.map((link) => (
                <a key={link.href} href={link.href} className="text-gray-300 hover:text-teal-400 transition-colors duration-300 text-center py-2" onClick={handleMobileLinkClick}>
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