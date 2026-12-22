import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { noteColorOf } from '../../../../lib/gitkeep';
import {
  blockLabel,
  conversionOptions,
  currentConversion,
} from '../BlockActionsMenu';
import {
  resolveBlockTarget,
  type EditorContextMenuProps,
} from './editorContextMenuModel';
import {
  buildBlockActions,
  buildFormatActions,
  buildSelectionActions,
  buildTableActions,
} from './editorContextMenuActions';

export function useEditorContextMenu({
  editor,
  x,
  y,
  surfaceColor,
  onClose,
}: EditorContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ left: x, top: y });
  const colorDef = noteColorOf(surfaceColor);

  const { selection } = editor.state;
  const hasSelection = !selection.empty;
  const selectedChars = hasSelection
    ? editor.state.doc.textBetween(selection.from, selection.to, ' ').trim().length
    : 0;
  const blockTarget = resolveBlockTarget(editor);
  const editable = editor.isEditable;
  const conversions =
    editable && blockTarget ? conversionOptions(blockTarget.node) : [];
  const current = blockTarget ? currentConversion(blockTarget.node) : null;
  const inTable = editor.isActive('table');

  useLayoutEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const margin = 8;
    const rect = el.getBoundingClientRect();
    const left = Math.max(
      margin,
      Math.min(x, window.innerWidth - rect.width - margin),
    );
    const top = Math.max(
      margin,
      Math.min(y, window.innerHeight - rect.height - margin),
    );
    setCoords((prev) =>
      prev.left === left && prev.top === top ? prev : { left, top },
    );
  }, [x, y]);

  useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (target && menuRef.current?.contains(target)) return;
      onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
      editor.view.focus();
    };
    const closeOnScroll = (event: Event) => {
      const target = event.target as Node | null;
      if (target && menuRef.current?.contains(target)) return;
      onClose();
    };
    document.addEventListener('mousedown', onMouseDown, true);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('scroll', closeOnScroll, true);
    window.addEventListener('resize', closeOnScroll);
    return () => {
      document.removeEventListener('mousedown', onMouseDown, true);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('scroll', closeOnScroll, true);
      window.removeEventListener('resize', closeOnScroll);
    };
  }, [editor, onClose]);

  useEffect(() => {
    menuRef.current?.focus({ preventScroll: true });
  }, []);

  const runAction = (action: () => unknown) => {
    onClose();
    editor.view.focus();
    try {
      const result = action();
      if (result instanceof Promise) {
        void result.catch((err: unknown) => {
          toast.error(err instanceof Error ? err.message : '操作失败');
        });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '操作失败');
    }
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>(
        '[role^="menuitem"]:not([disabled])',
      ) ?? [],
    );
    if (items.length === 0) return;
    event.preventDefault();
    const active = document.activeElement as HTMLElement | null;
    const index = active ? items.indexOf(active) : -1;
    let next = 0;
    if (event.key === 'End') next = items.length - 1;
    else if (event.key === 'ArrowDown') next = index < 0 ? 0 : (index + 1) % items.length;
    else if (event.key === 'ArrowUp') next = index <= 0 ? items.length - 1 : index - 1;
    items[next]?.focus();
  };

  const formatActions = buildFormatActions(editor);
  const selectionActions = buildSelectionActions(editor, editable);
  const blockActions = buildBlockActions(editor, editable, blockTarget);
  const tableActions = buildTableActions(editor, inTable, editable);

  const headerLabel = hasSelection ? '文本操作' : '块操作';
  const contextLabel = hasSelection
    ? selectedChars > 0
      ? `已选 ${selectedChars} 字`
      : '已选 1 个块'
    : blockTarget
      ? blockLabel(blockTarget.node)
      : '编辑';

  return {
    editor,
    menuRef,
    coords,
    colorDef,
    hasSelection,
    blockTarget,
    conversions,
    current,
    formatActions,
    selectionActions,
    blockActions,
    tableActions,
    headerLabel,
    contextLabel,
    runAction,
    handleMenuKeyDown,
  };
}

export type EditorContextMenuState = ReturnType<typeof useEditorContextMenu>;
