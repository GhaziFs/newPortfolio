import type { ObjectId } from './config';
import { content } from '../content';
import knowledgeX from '../assets/projects/knowledgex.webp';
import darAlrahmah from '../assets/daralrahmah.svg';
import kerneltics from '../assets/projects/kerneltics.webp';
import discoverMakkah from '../assets/projects/discover-makkah.webp';
import jathwah from '../assets/projects/jathwah.webp';
import quote from '../assets/projects/quote.webp';

const { items } = content.projects;

export type ProjectItem = {
  title: string;
  year: number;
  description: string;
  object: ObjectId;
  logo: string;
  /** A white logo, which needs a dark ground. */
  white?: boolean;
  /** No link where the site is down: the current page (Projects.tsx) hides Jathwah's too. */
  url?: string;
};

// The order and the links are those of src/components/Projects.tsx.
export const PROJECTS: ProjectItem[] = [
  { ...items.knowledgeX, object: 'knowledgeX', logo: knowledgeX, url: 'https://knowlegextest.vercel.app/' },
  { ...items.darAlrahmah, object: 'darAlrahmah', logo: darAlrahmah, url: 'https://drconsultancy.sa/' },
  { ...items.osul, object: 'kerneltics', logo: kerneltics, white: true, url: 'https://osol.kerneltics.com/' },
  { ...items.photographer, object: 'kerneltics', logo: kerneltics, white: true, url: 'https://photographer.kerneltics.com/' },
  {
    ...items.discoverMakkah, object: 'discoverMakkah', logo: discoverMakkah,
    url: 'https://drive.google.com/drive/folders/1xyuEE6HOsnqzjFXB77P6gjvvcFxkHGdx',
  },
  { ...items.jathwah, object: 'jathwah', logo: jathwah, white: true },
  { ...items.quote, object: 'quote', logo: quote, url: 'https://get-quote-test.netlify.app/' },
];
