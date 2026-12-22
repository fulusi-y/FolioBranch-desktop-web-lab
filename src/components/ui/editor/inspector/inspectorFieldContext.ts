import type React from 'react';
import type { DirectiveAttrs } from '../../../../lib/markdownDirectives';

export const inputClass =
  'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1 text-2xs text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:border-[var(--color-accent)] focus:outline-none';

export const labelClass =
  'mb-1 block text-2xs font-medium text-[var(--color-text-muted)]';

// Keep editor focus/selection untouched when pressing inspector buttons.
// Without this, the real mouse press moves DOM focus into a node view; Tiptap's
// ReactNodeViewSelectionTracker then alternates selection props and portals
// indefinitely in read-only editors (seen as a frozen WebView2 renderer).
export const keepEditorSelection = (event: React.MouseEvent) => {
  event.preventDefault();
};

export interface InspectorFieldProps {
  name: string;
  attrs: DirectiveAttrs;
  onChange: (next: DirectiveAttrs) => void;
  patch: (next: Record<string, string>) => void;
  importing: boolean;
  localAssets: boolean;
  pickAsset: (
    kind: 'image' | 'video' | 'audio',
    target: 'src' | 'poster' | 'image'
  ) => void;
}
