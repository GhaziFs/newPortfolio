import React, { useEffect, useState } from 'react';
import type { Project } from '../types';
import { content } from '../content';
import { bidi } from '../lib/bidi';
import ProjectFolder from './projects/ProjectFolder';
// WebP copies of the logos, trimmed to their content (the originals stay in src/assets/).
import discoverMakkah from '../assets/projects/discover-makkah.webp';
import jathwah from '../assets/projects/jathwah.webp';
import daralrahmah from '../assets/daralrahmah.svg';
import alkashaf from '../assets/projects/alkashaf.webp';
import knowledgeX from '../assets/projects/knowledgex.webp';
import qoute from '../assets/projects/quote.webp';
import kerneltcs from '../assets/projects/kerneltics.webp';
import report from '../assets/projects/reports.webp';
import todo from '../assets/projects/todo.webp';
import wadiMakkah from '../assets/projects/wadi-makkah.webp';
import story from '../assets/projects/story.webp';

const { projects } = content;

// The order here is the order on the page. Exported for the comparison page in dev/projects-lab/.
export const projectsData: Project[] = [
  {
    logo: discoverMakkah,
    ...projects.items.discoverMakkah,
    tags: [],
    liveUrl: 'https://drive.google.com/drive/folders/1xyuEE6HOsnqzjFXB77P6gjvvcFxkHGdx',
    repoUrl: '#',
  },
  {
    // A white logo: it needs the dark sticker.
    logo: jathwah,
    sticker: 'dark',
    ...projects.items.jathwah,
    tags: [],
    liveUrl: 'https://www.jathwah.sa/',
    repoUrl: '#',
  },
  {
    logo: daralrahmah,
    ...projects.items.darAlrahmah,
    tags: [],
    liveUrl: 'https://drconsultancy.sa/',
    repoUrl: '#',
  },
  {
    logo: alkashaf,
    ...projects.items.alkashaf,
    tags: [],
    liveUrl: 'https://blogs.alkashaf.com/',
    repoUrl: '#',
  },
  {
    logo: knowledgeX,
    ...projects.items.knowledgeX,
    tags: [],
    liveUrl: 'https://knowlegextest.vercel.app/',
    repoUrl: '#',
  },
  {
    logo: qoute,
    ...projects.items.quote,
    tags: [],
    liveUrl: 'https://get-quote-test.netlify.app/',
    repoUrl: '#',
  },
  {
    logo: kerneltcs,
    sticker: 'dark',
    ...projects.items.osul,
    tags: [],
    liveUrl: 'https://osol.kerneltics.com/',
    repoUrl: '#',
  },
  {
    logo: kerneltcs,
    sticker: 'dark',
    ...projects.items.photographer,
    tags: [],
    liveUrl: 'https://photographer.kerneltics.com/',
    repoUrl: '#',
  },
  {
    logo: report,
    ...projects.items.reports,
    tags: [],
    liveUrl: 'https://reports1.vercel.app/',
    repoUrl: '#',
  },
  {
    logo: todo,
    ...projects.items.todo,
    tags: [],
    liveUrl: 'https://ghazi-todo-app-tset.netlify.app/',
    repoUrl: '#',
  },
  {
    logo: wadiMakkah,
    ...projects.items.wadiMakkah,
    tags: [],
    liveUrl: 'https://summertrainner.wmitproj.com/#',
    repoUrl: '#',
  },
  {
    logo: story,
    ...projects.items.story,
    tags: [],
    liveUrl: '#https://github.com/Ghazi18',
    repoUrl: '#',
  },
];

/** The work, as a grid of file folders. One folder is open at a time. */
const Projects: React.FC = () => {
  const [open, setOpen] = useState<number | null>(null);

  // A tap or click anywhere outside the open folder closes it.
  useEffect(() => {
    if (open === null) return;
    const onDown = (e: PointerEvent) => {
      if (!document.getElementById(`project-${open}`)?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  return (
    <section id="projects" className="bg-paper py-section text-ink">
      <div className="mx-auto max-w-6xl px-gutter">
        <h2 className="text-h2 font-bold">{bidi(projects.title)}</h2>
        <p className="mt-3 max-w-read text-body text-muted">{bidi(projects.subtitle)}</p>

        {/* Rows are far apart: an open folder's sheet rises above it, over the row before (or, in the
            first row, over the subtitle) for as long as it is open. */}
        <ul className="mt-36 grid gap-x-8 gap-y-24 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
          {projectsData.map((project, i) => (
            <li key={i}>
              <ProjectFolder
                project={project}
                index={i}
                open={open === i}
                onToggle={() => setOpen((o) => (o === i ? null : i))}
                onOpen={() => setOpen(i)}
                onClose={() => setOpen((o) => (o === i ? null : o))}
                onHover={() => setOpen((o) => (o === null || o === i ? o : null))}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Projects;
