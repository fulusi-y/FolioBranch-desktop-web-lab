import React from 'react';
import {
  Archive,
  ArrowUpRight,
  Download,
  FileText,
  FolderInput,
  Pin,
  Trash2,
} from 'lucide-react';
import { ContextMenu, type ContextMenuEntry } from '../../components/ui/ContextMenu';
import { downloadMarkdownFile, type NoteListItemDTO } from '../../lib/gitkeep';

interface NoteContextMenuProps {
  note: NoteListItemDTO | null;
  x: number;
  y: number;
  onClose: () => void;
  onOpen: (note: NoteListItemDTO) => void;
  onTogglePin?: (note: NoteListItemDTO) => void;
  onToggleArchive?: (note: NoteListItemDTO) => void;
  onMove?: (note: NoteListItemDTO) => void;
  onPromote?: (note: NoteListItemDTO) => void;
  onDelete?: (note: NoteListItemDTO) => void;
}

/**
 * Shared themed context menu for note/memo cards, lists and explorer rows.
 * Mirrors the hover action bar so every list-like surface offers the same
 * right-click affordances.
 */
export const NoteContextMenu: React.FC<NoteContextMenuProps> = ({
  note,
  x,
  y,
  onClose,
  onOpen,
  onTogglePin,
  onToggleArchive,
  onMove,
  onPromote,
  onDelete,
}) => {
  if (!note) return null;
  const isMemo = note.type === 'memo';
  const items: ContextMenuEntry[] = [
    {
      id: 'open',
      label: isMemo ? '打开小记' : '打开笔记',
      icon: FileText,
      onSelect: () => onOpen(note),
    },
  ];

  const secondary: ContextMenuEntry[] = [];
  if (onTogglePin) {
    secondary.push({
      id: 'pin',
      label: note.pinned ? '取消置顶' : '置顶',
      icon: Pin,
      onSelect: () => onTogglePin(note),
    });
  }
  if (isMemo && onPromote) {
    secondary.push({
      id: 'promote',
      label: '升级为笔记',
      icon: ArrowUpRight,
      onSelect: () => onPromote(note),
    });
  }
  if (!isMemo && onMove) {
    secondary.push({
      id: 'move',
      label: '移动到文件夹…',
      icon: FolderInput,
      onSelect: () => onMove(note),
    });
  }
  if (!isMemo) {
    secondary.push({
      id: 'export',
      label: '导出 Markdown',
      icon: Download,
      onSelect: () => downloadMarkdownFile(note.displayTitle, note.content),
    });
  }
  if (onToggleArchive) {
    secondary.push({
      id: 'archive',
      label: note.archived ? '取消归档' : '归档',
      icon: Archive,
      onSelect: () => onToggleArchive(note),
    });
  }
  if (secondary.length > 0) {
    items.push({ type: 'separator', id: 'note-sep' }, ...secondary);
  }
  if (onDelete) {
    items.push(
      { type: 'separator', id: 'note-danger-sep' },
      {
        id: 'delete',
        label: '移入回收站',
        icon: Trash2,
        danger: true,
        onSelect: () => onDelete(note),
      },
    );
  }

  return (
    <ContextMenu
      x={x}
      y={y}
      items={items}
      onClose={onClose}
      ariaLabel={`${note.displayTitle} 操作`}
    />
  );
};
