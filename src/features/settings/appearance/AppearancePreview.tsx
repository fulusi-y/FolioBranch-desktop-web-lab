import React, { useState } from 'react';
import type { ThemeArtwork } from '../../../appearance/contracts/themes';
import { cn } from '../../../lib/utils';

interface AppearancePreviewProps {
  artwork: ThemeArtwork;
  showArtwork?: boolean;
  variant?: 'card' | 'hero';
}

/**
 * Theme preview container:
 * - `card`: clean full-bleed artwork thumbnail (or two-tone fallback when solid mode is active)
 * - `hero`: wide live workbench stage floating translucent app surfaces over the full artwork
 */
export const AppearancePreview: React.FC<AppearancePreviewProps> = ({
  artwork,
  showArtwork = true,
  variant = 'card',
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageVisible = showArtwork && Boolean(artwork.image) && failedSrc !== artwork.image;
  const isHero = variant === 'hero';

  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative flex w-full overflow-hidden border border-[color-mix(in_srgb,var(--color-border)_78%,transparent)] bg-[var(--color-bg)]',
        isHero
          ? 'h-[212px] rounded-[var(--radius-xl)] p-3.5 sm:p-5'
          : 'aspect-[16/10] rounded-[var(--radius-lg)]',
      )}
    >
      {imageVisible ? (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={artwork.image}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            onError={() => setFailedSrc(artwork.image)}
            style={artwork.position ? { objectPosition: artwork.position } : undefined}
            className="ui-backdrop-img ui-backdrop-img--thumb"
          />
          {isHero ? (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_45%,color-mix(in_srgb,var(--color-bg)_22%,transparent)_100%)]" />
          ) : null}
        </div>
      ) : null}

      {isHero ? (
        <div className="relative z-10 mx-auto flex h-full w-full max-w-[460px] overflow-hidden rounded-[var(--radius-lg)] border border-[color-mix(in_srgb,var(--color-border)_78%,transparent)] bg-[color-mix(in_srgb,var(--color-bg)_42%,transparent)] shadow-[var(--elevation-floating)] backdrop-blur-sm">
          <div className="flex w-16 shrink-0 flex-col justify-between border-r border-[color-mix(in_srgb,var(--color-border)_68%,transparent)] bg-[color-mix(in_srgb,var(--color-bg-subtle)_86%,transparent)] px-3 py-3 backdrop-blur-md">
            <div className="space-y-1.5">
              <span className="block h-2 w-2 rounded-full bg-[var(--color-accent)]" />
              <span className="block h-1 w-7 rounded-full bg-[color-mix(in_srgb,var(--color-text)_24%,transparent)]" />
              <span className="block h-1 w-5 rounded-full bg-[color-mix(in_srgb,var(--color-text)_14%,transparent)]" />
            </div>
            <span className="block h-1.5 w-4 rounded-full bg-[color-mix(in_srgb,var(--color-highlight)_72%,transparent)]" />
          </div>

          <div className="flex min-w-0 flex-1 items-end p-3.5">
            <div className="flex w-full flex-col justify-between gap-3 rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--color-border)_76%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_93%,transparent)] px-3.5 py-3 shadow-[var(--elevation-card)] backdrop-blur-md">
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif-editorial truncate text-[14px] font-semibold leading-none text-[var(--color-text)]">
                    今日手记
                  </span>
                  <span className="shrink-0 text-[10px] font-medium text-[var(--color-highlight)]">
                    摘录
                  </span>
                </div>
                <p className="mt-1.5 truncate text-[11px] leading-tight text-[var(--color-text-muted)]">
                  以纸墨与留白承载思考
                </p>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-[color-mix(in_srgb,var(--color-border)_85%,transparent)] bg-[var(--color-bg)]"
                    title="画布基底"
                  />
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]"
                    title="主要强调色"
                  />
                </div>
                <span className="inline-flex h-5 items-center rounded-[var(--radius-sm)] bg-[var(--color-accent)] px-2 text-[10px] font-medium leading-none text-[var(--color-on-accent)]">
                  捕捉
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : !imageVisible ? (
        <div className="flex h-full w-full p-2.5">
          <div className="flex w-10 shrink-0 flex-col justify-between rounded-l-[var(--radius-md)] bg-[var(--color-bg-subtle)] px-2 py-2.5">
            <span className="block h-2 w-2 rounded-full bg-[var(--color-accent)]" />
            <span className="block h-1 w-4 rounded-full bg-[color-mix(in_srgb,var(--color-highlight)_68%,transparent)]" />
          </div>
          <div className="flex flex-1 flex-col justify-between rounded-r-[var(--radius-md)] border border-l-0 border-[color-mix(in_srgb,var(--color-border)_70%,transparent)] bg-[var(--color-surface)] p-2.5">
            <span className="font-serif-editorial text-xs font-semibold text-[var(--color-text)]">
              Aa
            </span>
            <span className="inline-flex h-4 w-fit items-center rounded-[var(--radius-sm)] bg-[var(--color-accent)] px-1.5 text-[9px] text-[var(--color-on-accent)]">
              捕捉
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
};
