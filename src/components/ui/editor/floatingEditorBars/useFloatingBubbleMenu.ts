import { useState, type FormEvent } from 'react';
import { noteColorOf } from '../../../../lib/gitkeep';
import { cn } from '../../../../lib/utils';
import type { BlockTypeId, FloatingBubbleMenuProps } from './floatingEditorModel';

export function useFloatingBubbleMenu({
  editor,
  rect,
  surfaceColor,
}: Pick<FloatingBubbleMenuProps, 'editor' | 'rect' | 'surfaceColor'>) {
  const [blockMenuOpen, setBlockMenuOpen] = useState(false);
  const [linkEditing, setLinkEditing] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const colorDef = noteColorOf(surfaceColor);

  const menuWidth = linkEditing ? 316 : 292;
  const clampedLeft =
    typeof window !== 'undefined'
      ? Math.min(Math.max(12, rect.left - menuWidth / 2), window.innerWidth - menuWidth - 12)
      : rect.left;
  const clampedTop = Math.max(54, rect.top - 48);

  const applyBlockType = (id: BlockTypeId) => {
    const chain = editor.chain().focus();
    if (id === 'paragraph') chain.setParagraph().run();
    else if (id === 'h1') chain.toggleHeading({ level: 1 }).run();
    else if (id === 'h2') chain.toggleHeading({ level: 2 }).run();
    else if (id === 'h3') chain.toggleHeading({ level: 3 }).run();
    else if (id === 'task') chain.toggleTaskList().run();
    else if (id === 'bullet') chain.toggleBulletList().run();
    else if (id === 'ordered') chain.toggleOrderedList().run();
    else if (id === 'quote') chain.toggleBlockquote().run();
    setBlockMenuOpen(false);
  };

  const openLinkEditor = () => {
    const prev = (editor.getAttributes('link').href as string) || '';
    setLinkUrl(prev);
    setBlockMenuOpen(false);
    setLinkEditing(true);
  };

  const cancelLinkEditor = () => {
    setLinkEditing(false);
    editor.commands.focus();
  };

  const submitLink = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
    } else {
      const safe = /^(https?:|mailto:|\/|#)/i.test(trimmed) ? trimmed : `https://${trimmed}`;
      editor.chain().focus().extendMarkRange('link').setLink({ href: safe }).run();
    }
    setLinkEditing(false);
    setLinkUrl('');
  };

  const activeBtnClass = cn(colorDef.popoverActive, 'font-semibold');
  const idleBtnClass = cn('text-[var(--color-text-secondary)]', colorDef.popoverHover);

  return {
    blockMenuOpen,
    setBlockMenuOpen,
    linkEditing,
    linkUrl,
    setLinkUrl,
    colorDef,
    clampedLeft,
    clampedTop,
    applyBlockType,
    openLinkEditor,
    cancelLinkEditor,
    submitLink,
    activeBtnClass,
    idleBtnClass,
  };
}

export type FloatingBubbleMenuState = ReturnType<typeof useFloatingBubbleMenu>;
