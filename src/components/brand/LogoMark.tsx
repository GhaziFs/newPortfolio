import React from 'react';
import { content } from '../../content';
import { MARK_PATH, MARK_VIEWBOX } from './markPath';

const { x, y, width, height } = MARK_VIEWBOX;

/** The short G/S mark. It takes the text color, so it follows the light and dark modes. */
export default function LogoMark({ className = 'h-6 w-auto' }: { className?: string }) {
  return (
    <svg
      viewBox={`${x} ${y} ${width} ${height}`}
      className={className}
      role="img"
      aria-label={content.brand.logoLabel}
    >
      <path fill="currentColor" d={MARK_PATH} />
    </svg>
  );
}
