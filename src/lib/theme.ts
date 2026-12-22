// Light/dark mode. The first choice is made before the page paints, by the inline script in the
// <head> of index.html (keep both in sync): a saved choice wins, otherwise the device setting.
export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)');

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function savedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

/** Sets the page colors, and the browser bar color that goes with them. */
function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    meta.media = meta.dataset.mode === theme ? 'all' : 'not all';
  });
}

/** Applies a theme and remembers it as the visitor's choice. */
export function chooseTheme(theme: Theme) {
  applyTheme(theme);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Private mode or blocked storage: the choice lasts until the page closes.
  }
}

/** Follows changes to the device setting, as long as the visitor has not chosen a theme. */
export function followSystem(onChange: (theme: Theme) => void): () => void {
  const query = systemDark();
  const listener = () => {
    if (savedTheme()) return;
    const theme: Theme = query.matches ? 'dark' : 'light';
    applyTheme(theme);
    onChange(theme);
  };
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}
