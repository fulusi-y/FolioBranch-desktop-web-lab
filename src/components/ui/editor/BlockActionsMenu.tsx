import React from 'react';
import { createPortal } from 'react-dom';
import type { Editor } from '@tiptap/react';
import { Copy, Trash2 } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { BlockActionsConversionGrid } from './blockActions/BlockActionsConversionGrid';
import type { BlockActionsTarget } from './blockActions/blockActionsModel';
import { useBlockActionsMenu } from './blockActions/useBlockActionsMenu';

export {
  blockLabel,
  conversionOptions,
  currentConversion,
  runConversion,
  type BlockActionsTarget,
  type BlockTarget,
  type ConversionKind,
} from './blockActions/blockActionsModel';

interface BlockActionsMenuProps {
  editor: Editor;
  target: BlockActionsTarget;
  surfaceColor?: string;
  onClose: () => void;
}

export const BlockActionsMenu: React.FC<BlockActionsMenuProps> = ({
  editor,
  target,
  surfaceColor,
  onClose,
}) => {
  const menu = useBlockActionsMenu({ editor, target, surfaceColor, onClose });
  const { menuRef, colorDef, label, width, left, top, handleConvert, handleDuplicate, handleDelete } = menu;

  const node = (
    <div
      ref={menuRef}
      style={{ top, left, width }}
      role="menu"
      aria-label={`块操作：${label}`}
      className={cn(
        'fixed z-[70] overflow-hidden rounded-xl border shadow-lg transition-colors',
        colorDef.popoverSurface,
      )}
    >
      <div className={cn('border-b px-3 py-2', colorDef.popoverDivider)}>
        <div className="text-2xs font-medium text-[var(--color-text)]">块操作</div>
        <div className="mt-0.5 text-2xs text-[var(--color-text-faint)]">{label}</div>
      </div>

      <BlockActionsConversionGrid menu={menu} onConvert={handleConvert} />

      <div className={cn('border-t p-1.5', colorDef.popoverDivider)}>
        <button
          type="button"
          role="menuitem"
          onClick={handleDuplicate}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-2xs text-[var(--color-text-secondary)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)]"
        >
          <Copy className="h-3.5 w-3.5" />
          创建副本
        </button>
        <button
          type="button"
          role="menuitem"
          onClick={handleDelete}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-2xs text-[var(--color-danger)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-danger)_8%,transparent)]"
        >
          <Trash2 className="h-3.5 w-3.5" />
          删除块
        </button>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
};
