import React from 'react';
import { Sparkles } from 'lucide-react';
import type { NoteDocumentState, NotePopoverKind } from '../noteWorkspaceTypes';
import type { NoteAiActionsState } from '../useNoteAiActions';

interface NoteAiMenuProps {
  doc: NoteDocumentState;
  readOnly: boolean;
  aiActions: NoteAiActionsState['aiActions'];
  runAIAction: NoteAiActionsState['runAIAction'];
  openPopover: NotePopoverKind;
  setOpenPopover: React.Dispatch<React.SetStateAction<NotePopoverKind>>;
}

export const NoteAiMenu: React.FC<NoteAiMenuProps> = ({
  doc,
  readOnly,
  aiActions,
  runAIAction,
  openPopover,
  setOpenPopover,
}) => {
  if (readOnly || !doc.boundId || aiActions.length === 0) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() =>
          setOpenPopover(openPopover === 'ai' ? 'none' : 'ai')
        }
        className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-subtle)] shrink-0"
        title="AI 写作动作"
        aria-label="AI 写作动作"
        aria-expanded={openPopover === 'ai'}
      >
        <Sparkles className="h-3.5 w-3.5" />
      </button>
      {openPopover === 'ai' ? (
        <div className="absolute right-0 top-full z-40 mt-1.5 w-64 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 text-xs shadow-xl">
          <div className="px-2.5 pb-1 pt-1.5 text-2xs font-medium text-[var(--color-text-faint)]">
            AI 写作动作
          </div>
          {aiActions.map((entry) => (
            <button
              key={entry.key}
              type="button"
              onClick={() => runAIAction(entry)}
              className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[var(--color-surface-subtle)]"
            >
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" />
              <span className="min-w-0">
                <span className="block text-2xs font-medium text-[var(--color-text)]">
                  {entry.action.label}
                </span>
                <span className="mt-0.5 block text-2xs leading-relaxed text-[var(--color-text-muted)]">
                  {entry.action.description}
                </span>
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};
