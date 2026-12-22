import { useEffect, useRef } from 'react';
import type { Editor } from '@tiptap/react';
import { noteColorOf } from '../../../../lib/gitkeep';
import {
  blockLabel,
  conversionOptions,
  currentConversion,
  runConversion,
  type BlockActionsTarget,
  type ConversionKind,
} from './blockActionsModel';

interface UseBlockActionsMenuOptions {
  editor: Editor;
  target: BlockActionsTarget;
  surfaceColor?: string;
  onClose: () => void;
}

export function useBlockActionsMenu({
  editor,
  target,
  surfaceColor,
  onClose,
}: UseBlockActionsMenuOptions) {
  const menuRef = useRef<HTMLDivElement>(null);
  const colorDef = noteColorOf(surfaceColor);
  const label = blockLabel(target.node);
  const current = currentConversion(target.node);
  const options = conversionOptions(target.node);
  const canConvert = options.length > 0;
  const width = 236;
  const margin = 12;

  const left =
    typeof window === 'undefined'
      ? target.anchor.right + 8
      : Math.min(
          Math.max(margin, target.anchor.right + 8),
          Math.max(margin, window.innerWidth - width - margin),
        );
  const estimatedHeight = canConvert ? 214 : 118;
  const top =
    typeof window === 'undefined'
      ? target.anchor.top
      : (() => {
          const spaceBelow = window.innerHeight - target.anchor.bottom - margin;
          if (spaceBelow >= estimatedHeight) return target.anchor.bottom + 6;
          return Math.max(margin, target.anchor.top - estimatedHeight - 6);
        })();

  useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      const node = event.target as Node | null;
      if (node && menuRef.current?.contains(node)) return;
      onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
      editor.commands.focus();
    };
    document.addEventListener('mousedown', onMouseDown, true);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', onMouseDown, true);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [editor, onClose]);

  useEffect(() => {
    const first = menuRef.current?.querySelector<HTMLButtonElement>(
      'button:not([disabled])',
    );
    first?.focus();
  }, []);

  const closeAndFocus = () => {
    onClose();
    editor.commands.focus();
  };

  const handleConvert = (kind: ConversionKind) => {
    if (kind === current) return;
    runConversion(editor, target, kind);
    closeAndFocus();
  };

  const handleDuplicate = () => {
    editor
      .chain()
      .focus()
      .insertContentAt(target.pos + target.node.nodeSize, target.node.toJSON())
      .run();
    closeAndFocus();
  };

  const handleDelete = () => {
    editor
      .chain()
      .focus()
      .deleteRange({ from: target.pos, to: target.pos + target.node.nodeSize })
      .run();
    closeAndFocus();
  };

  return {
    menuRef,
    colorDef,
    label,
    current,
    options,
    canConvert,
    width,
    left,
    top,
    handleConvert,
    handleDuplicate,
    handleDelete,
  };
}

export type BlockActionsMenuState = ReturnType<typeof useBlockActionsMenu>;
