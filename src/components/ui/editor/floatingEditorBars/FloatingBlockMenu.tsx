import React from 'react';
import type { Editor } from '@tiptap/react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import {
  BLOCK_TYPES,
  currentBlockLabel,
  type BlockTypeId,
  type FloatingColorDef,
} from './floatingEditorModel';

interface FloatingBlockMenuProps {
  editor: Editor;
  colorDef: FloatingColorDef;
  blockMenuOpen: boolean;
  onToggleBlockMenu: () => void;
  onApplyBlockType: (id: BlockTypeId) => void;
}

export const FloatingBlockMenu: React.FC<FloatingBlockMenuProps> = ({
  editor,
  colorDef,
  blockMenuOpen,
  onToggleBlockMenu,
  onApplyBlockType,
}) => {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggleBlockMenu}
        className={cn(
          'flex h-7 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[var(--color-text-secondary)] transition-colors',
          colorDef.popoverHover
        )}
      >
        <span>{currentBlockLabel(editor)}</span>
        <ChevronDown className="h-3 w-3 opacity-60" />
      </button>

      {blockMenuOpen ? (
        <div
          className={cn(
            'absolute left-0 top-9 z-[60] w-40 rounded-xl border p-1 shadow-xl',
            colorDef.popoverSurface
          )}
        >
          {BLOCK_TYPES.map((bt) => {
            const Icon = bt.icon;
            return (
              <button
                key={bt.id}
                type="button"
                onClick={() => onApplyBlockType(bt.id)}
                className={cn(
                  'flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-[var(--color-text-secondary)]',
                  colorDef.popoverHover
                )}
              >
                <Icon className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                <span>{bt.label}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
