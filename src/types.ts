import React from 'react';

export interface Skill {
  name: string;
  category: 'Frontend' | 'Backend' | 'Tools' | 'Design';
  icon: React.ReactNode;
}

export interface Project {
  /** The logo's URL, shown on a sticker on the folder. */
  logo: string;
  /** 'dark' for a white logo, which would vanish on the white sticker. */
  sticker?: 'light' | 'dark';
  title: string;
  year: number;
  description: string;
  tags: string[];
  liveUrl?: string;
  /** The site is down: the link stays here, but its button is not shown. */
  liveDown?: boolean;
  repoUrl?: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  title: string;
  avatar: string;
}
