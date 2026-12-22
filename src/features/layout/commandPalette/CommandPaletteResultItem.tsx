import React from 'react';
import { cn } from '../../../lib/utils';
import type { PaletteItem } from './commandPaletteTypes';

interface HighlightPart {
  text: string;
  match: boolean;
}

function splitHighlighted(text: string, tokens: string[]): HighlightPart[] {
  const normalized = tokens.map((token) => token.toLowerCase()).filter(Boolean);
  if (normalized.length === 0) return [{ text, match: false }];
  const lower = text.toLowerCase();
  const ranges: Array<[number, number]> = [];
  for (const token of normalized) {
    let from = 0;
    while (from <= lower.length - token.length) {
      const index = lower.indexOf(token, from);
      if (index === -1) break;
      ranges.push([index, index + token.length]);
      from = index + token.length;
    }
  }
  if (ranges.length === 0) return [{ text, match: false }];
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([range[0], range[1]]);
  }
  const parts: HighlightPart[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) parts.push({ text: text.slice(cursor, start), match: false });
    parts.push({ text: text.slice(start, end), match: true });
    cursor = end;
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), match: false });
  return parts;
}

const HighlightedText: React.FC<{ text: string; tokens: string[] }> = ({ text, tokens }) => (
  <>
    {splitHighlighted(text, tokens).map((part, index) =>
      part.match ? (
        <mark
          key={index}
          className="rounded-sm bg-[var(--color-highlight-soft)] px-0.5 text-[var(--color-text)]"
        >
          {part.text}
        </mark>
      ) : (
        <React.Fragment key={index}>{part.text}</React.Fragment>
      ),
    )}
  </>
);

interface CommandPaletteResultItemProps {
  item: PaletteItem;
  active: boolean;
  isEditorial: boolean;
  searchTokens: string[];
  onHover: () => void;
}

export const CommandPaletteResultItem: React.FC<CommandPaletteResultItemProps> = ({
  item,
  active,
  isEditorial,
  searchTokens,
  onHover,
}) => {
  const Icon = item.icon;
  return (
    <button
      type="button"
      role="option"
      aria-selected={active}
      data-palette-selected={active ? 'true' : 'false'}
      onMouseEnter={onHover}
      onClick={item.onSelect}
      className={cn(
        'flex w-full items-start justify-between gap-3 text-left text-xs transition-colors',
        isEditorial
          ? cn(
              'border-l-2 px-3 py-2.5',
              active
                ? 'border-[var(--color-accent)] bg-[var(--color-accent-faint)] text-[var(--color-text)]'
                : 'border-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]/50',
            )
          : cn(
              'rounded-lg px-2.5 py-2',
              active
                ? 'bg-[var(--color-surface-subtle)] text-[var(--color-text)]'
                : 'text-[var(--color-text-secondary)]',
            ),
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]" />
        <div className="min-w-0 flex-1">
          <div
            className={cn(
              'truncate',
              isEditorial ? 'font-serif-editorial text-[15px] font-medium' : 'font-medium',
            )}
          >
            <HighlightedText text={item.label} tokens={searchTokens} />
          </div>
          {item.excerpt ? (
            <div className="mt-0.5 truncate text-2xs text-[var(--color-text-muted)]">
              <HighlightedText text={item.excerpt} tokens={searchTokens} />
            </div>
          ) : null}
        </div>
      </div>
      {item.sublabel ? (
        <span className="max-w-[190px] shrink-0 truncate pt-0.5 text-2xs text-[var(--color-text-faint)] tabular-nums">
          {item.sublabel}
        </span>
      ) : null}
    </button>
  );
};
