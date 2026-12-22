import {
  CheckSquare,
  ClipboardPaste,
  Copy,
  Redo2,
  Scissors,
  Undo2,
} from 'lucide-react';
import type { ContextMenuEntry } from '../ContextMenu';
import {
  copySnapshot,
  cutSnapshot,
  pasteSnapshot,
  runHistoryCommand,
  selectAllSnapshot,
} from './clipboardActions';
import {
  MOD,
  isMacPlatform,
  snapshotHasSelection,
  type SelectionSnapshot,
} from './selectionModel';

export function buildTextContextMenuItems(
  snapshot: SelectionSnapshot,
  editable: boolean,
): ContextMenuEntry[] {
        const hasSelection = snapshotHasSelection(snapshot);
        const items: ContextMenuEntry[] = [];
        if (editable) {
          items.push(
            {
              id: 'undo',
              label: '撤销',
              icon: Undo2,
              shortcut: `${MOD}+Z`,
              onSelect: () => runHistoryCommand(snapshot, 'undo'),
            },
            {
              id: 'redo',
              label: '重做',
              icon: Redo2,
              shortcut: isMacPlatform ? '⇧⌘Z' : 'Ctrl+Shift+Z',
              onSelect: () => runHistoryCommand(snapshot, 'redo'),
            },
            { type: 'separator', id: 'text-history-sep' },
            {
              id: 'cut',
              label: '剪切',
              icon: Scissors,
              shortcut: `${MOD}+X`,
              disabled: !hasSelection,
              onSelect: () => void cutSnapshot(snapshot),
            },
          );
        }
        items.push({
          id: 'copy',
          label: '复制',
          icon: Copy,
          shortcut: `${MOD}+C`,
          disabled: !hasSelection,
          onSelect: () => void copySnapshot(snapshot),
        });
        if (editable) {
          items.push(
            {
              id: 'paste',
              label: '粘贴',
              icon: ClipboardPaste,
              shortcut: `${MOD}+V`,
              onSelect: () => void pasteSnapshot(snapshot),
            },
            { type: 'separator', id: 'text-edit-sep' },
          );
        }
        items.push({
          id: 'select-all',
          label: '全选',
          icon: CheckSquare,
          shortcut: `${MOD}+A`,
          onSelect: () => selectAllSnapshot(snapshot),
        });
        return items;
}
