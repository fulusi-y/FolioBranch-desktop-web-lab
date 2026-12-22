import React, { useState } from 'react';
import { themeDefinitionOf, useAppearance } from '../../appearance';
import { useThemeArtworkPref } from '../../hooks/usePrefs';

/**
 * Four-layer theme backdrop mounted behind the active workspace canvas:
 *   0. Base `--color-bg` field
 *   1. Theme-matched editorial illustration (`<img>`)
 *   2. Radial readability scrim keeping text & surfaces crisp
 *   3. Foreground workspace content (`z-10` in shell wrapper)
 */
export const ThemeBackdrop: React.FC = () => {
  const { preset } = useAppearance();
  const [showArtwork] = useThemeArtworkPref();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const { artwork } = themeDefinitionOf(preset);
  const imageVisible = showArtwork && Boolean(artwork?.image) && failedSrc !== artwork.image;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[var(--color-bg)] transition-colors duration-300"
    >
      {imageVisible ? (
        <>
          <img
            src={artwork.image}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            onError={() => setFailedSrc(artwork.image)}
            style={artwork.position ? { objectPosition: artwork.position } : undefined}
            className="ui-backdrop-img"
          />
          <div className="ui-backdrop-scrim" />
        </>
      ) : null}
    </div>
  );
};
