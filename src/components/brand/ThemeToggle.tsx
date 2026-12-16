import React, { useEffect, useState } from 'react';
import { content } from '../../content';
import { chooseTheme, currentTheme, followSystem, type Theme } from '../../lib/theme';

const SunIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
  </svg>
);

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
  </svg>
);

/**
 * A small key that switches between light and dark mode and saves the choice.
 * It shows the mode it switches to, and presses down like the keycap logo.
 */
export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  useEffect(() => followSystem(setTheme), []);

  const next: Theme = theme === 'dark' ? 'light' : 'dark';
  const label = next === 'dark' ? content.brand.toDark : content.brand.toLight;

  return (
    <button
      type="button"
      onClick={() => {
        chooseTheme(next);
        setTheme(next);
      }}
      aria-label={label}
      title={label}
      className="key-button inline-flex size-11 items-center justify-center rounded-key border border-line bg-paper text-ink"
    >
      {next === 'dark' ? <MoonIcon /> : <SunIcon />}
    </button>
  );
}
