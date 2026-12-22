import { ar } from './ar';
import type { archivedProjects, en } from './en';

// en.ts defines the shape every language must match.
export type SiteContent = typeof en;

export type ArchivedProject = (typeof archivedProjects)[number];

// The language the site shows.
export const content: SiteContent = ar;
