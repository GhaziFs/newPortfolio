import React from 'react';
import { content } from '../../content';
import lightBase from '../../assets/brand/keycap-light-base.webp';
import lightFace from '../../assets/brand/keycap-light-face.webp';
import darkBase from '../../assets/brand/keycap-dark-base.webp';
import darkFace from '../../assets/brand/keycap-dark-face.webp';
import blankLightFace from '../../assets/brand/keycap-blank-light-face.webp';
import blankDarkFace from '../../assets/brand/keycap-blank-dark-face.webp';

// A key is two image layers per mode: the base (the key's sides) below, and the face on top in
// exactly the same place. Pressing moves only the face (styles in src/index.css, `.keycap`).
// Both modes are rendered; CSS shows the one that matches the nearest data-theme. The images are
// lazy, so the hidden mode is not downloaded.

const FACES = {
  logo: { light: lightFace, dark: darkFace },
  blank: { light: blankLightFace, dark: blankDarkFace },
} as const;

const layer = (src: string, mode: 'light' | 'dark') => (
  <img
    src={src}
    alt=""
    width={597}
    height={597}
    loading="lazy"
    draggable={false}
    className={`keycap-${mode} absolute inset-0 size-full select-none`}
  />
);

/**
 * The layers of one key, for any element with the `keycap` class (a span, or a button).
 * `children` sit on the face and move with it: a blank key's word, for example.
 */
export function KeyLayers({ face = 'logo', children }: { face?: keyof typeof FACES; children?: React.ReactNode }) {
  return (
    <>
      {layer(lightBase, 'light')}
      {layer(darkBase, 'dark')}
      <span className="keycap-face absolute inset-0">
        {layer(FACES[face].light, 'light')}
        {layer(FACES[face].dark, 'dark')}
        {children && (
          // Sits on the face's area in the images (`.keycap-label` in src/index.css).
          <span className="keycap-label flex items-center justify-center">{children}</span>
        )}
      </span>
    </>
  );
}

/**
 * The main logo. Source images are 597px wide: keep it between 96px and 300px
 * (see DESIGN.md). It presses on hover and click, and stays still with reduced motion.
 */
export default function Keycap({ className = 'w-40' }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label={content.brand.logoLabel}
      className={`keycap relative inline-block aspect-square max-w-[300px] ${className}`}
    >
      <KeyLayers />
    </span>
  );
}
