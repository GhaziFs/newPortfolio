import { ar } from './ar';
import type { en } from './en';

// en.ts holds the original copy and defines the shape every language must match.
export type SiteContent = typeof en;

// The language the site shows.
export const content: SiteContent = ar;
