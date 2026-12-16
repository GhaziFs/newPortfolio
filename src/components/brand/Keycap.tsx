import React from 'react';
import { content } from '../../content';
import lightBase from '../../assets/brand/keycap-light-base.webp';
import lightFace from '../../assets/brand/keycap-light-face.webp';
import darkBase from '../../assets/brand/keycap-dark-base.webp';
import darkFace from '../../assets/brand/keycap-dark-face.webp';

// The main logo, from the original keycap images split into two layers per mode:
// the base (the key's sides) below, and the face on top in exactly the same place.
// Pressing moves only the face (styles in src/index.css, `.keycap`).
//
// Both modes are rendered; CSS shows the one that matches the nearest data-theme.
// The images are lazy, so the hidden mode is not downloaded.

const LAYERS = {
  light: { base: lightBase, face: lightFace },
  dark: { base: darkBase, face: darkFace },
} as const;

/** Source images are 597px wide: keep the logo at 300px or less so it stays sharp on 2x screens. */
export default function Keycap({ className = 'w-40' }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label={content.brand.logoLabel}
      className={`keycap relative inline-block aspect-square max-w-[300px] ${className}`}
    >
      {(Object.keys(LAYERS) as (keyof typeof LAYERS)[]).map((mode) => (
        <span key={mode} className={`keycap-${mode} absolute inset-0`}>
          <img src={LAYERS[mode].base} alt="" width={597} height={597} loading="lazy" draggable={false} className="absolute inset-0 size-full" />
          <img src={LAYERS[mode].face} alt="" width={597} height={597} loading="lazy" draggable={false} className="keycap-face absolute inset-0 size-full" />
        </span>
      ))}
    </span>
  );
}
