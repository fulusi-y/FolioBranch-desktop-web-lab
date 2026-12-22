import type { CSSProperties } from 'react';

/**
 * Shared background treatment for `:::hero`.
 *
 * The scrim is built from the inverse pair so the chapter cover keeps light
 * type in both app themes: `--color-text` flips with dark mode, while
 * `--color-inverse-bg` is always the dark surface used for media overlays.
 */
export function heroBackgroundStyle(
  image: string | undefined
): CSSProperties | undefined {
  if (!image) return undefined;
  const safeImage = image.replace(/"/g, '%22');
  return {
    backgroundImage: `linear-gradient(180deg, color-mix(in srgb, var(--color-inverse-bg) 38%, transparent), color-mix(in srgb, var(--color-inverse-bg) 78%, transparent)), url("${safeImage}")`,
  };
}
