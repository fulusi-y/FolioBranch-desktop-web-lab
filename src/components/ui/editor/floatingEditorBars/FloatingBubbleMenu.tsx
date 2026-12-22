import React from 'react';
import { createPortal } from 'react-dom';
import {
  Bold,
  Code,
  Italic,
  Link2,
  Strikethrough,
  Unlink,
} from 'lucide-react';
import { cn } from '../../../../lib/utils';
import type { FloatingBubbleMenuProps } from './floatingEditorModel';
import { FloatingBlockMenu } from './FloatingBlockMenu';
import { FloatingLinkEditor } from './FloatingLinkEditor';
import { useFloatingBubbleMenu } from './useFloatingBubbleMenu';

/**
 * Commercial Selection Bubble Menu (Notion / 语雀 / Craft style):
 * Floats cleanly above selected text and inherits the note/memo's own paper tint.
 */
export const FloatingBubbleMenu: React.FC<FloatingBubbleMenuProps> = ({
  editor,
  rect,
  surfaceColor,
  bubbleRef,
}) => {
  const bubble = useFloatingBubbleMenu({ editor, rect, surfaceColor });
  const {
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
  } = bubble;

  const node = (
    <div
      ref={bubbleRef}
      style={{ top: clampedTop, left: clampedLeft }}
      onMouseDown={(e) => {
        if (!linkEditing) e.preventDefault();
      }}
      className={cn(
        'fixed z-[60] flex items-center gap-0.5 rounded-xl border px-1.5 py-1 shadow-xl backdrop-blur-md transition-colors',
        colorDef.popoverSurface
      )}
    >
      {linkEditing ? (
        <FloatingLinkEditor
          linkUrl={linkUrl}
          onLinkUrlChange={setLinkUrl}
          onSubmit={submitLink}
          onCancel={cancelLinkEditor}
        />
      ) : (
        <>
          {/* Block Type Switcher */}
          <FloatingBlockMenu
            editor={editor}
            colorDef={colorDef}
            blockMenuOpen={blockMenuOpen}
            onToggleBlockMenu={() => setBlockMenuOpen((v) => !v)}
            onApplyBlockType={applyBlockType}
          />

          <span className={cn('mx-0.5 h-4 w-px border-r', colorDef.popoverDivider)} aria-hidden="true" />

          <button
            type="button"
            title="加粗 (⌘B)"
            aria-label="加粗 (⌘B)"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-lg transition-colors',
              editor.isActive('bold') ? activeBtnClass : idleBtnClass
            )}
          >
            <Bold className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            title="斜体 (⌘I)"
            aria-label="斜体 (⌘I)"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-lg transition-colors',
              editor.isActive('italic') ? activeBtnClass : idleBtnClass
            )}
          >
            <Italic className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            title="删除线"
            aria-label="删除线"
            onClick={() => editor.chain().focus().toggleStrike().run()}
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-lg transition-colors',
              editor.isActive('strike') ? activeBtnClass : idleBtnClass
            )}
          >
            <Strikethrough className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            title="行内代码"
            aria-label="行内代码"
            onClick={() => editor.chain().focus().toggleCode().run()}
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-lg transition-colors',
              editor.isActive('code') ? activeBtnClass : idleBtnClass
            )}
          >
            <Code className="h-3.5 w-3.5" />
          </button>

          <span className={cn('mx-0.5 h-4 w-px border-r', colorDef.popoverDivider)} aria-hidden="true" />

          <button
            type="button"
            title="添加或编辑链接"
            aria-label="添加或编辑链接"
            onClick={openLinkEditor}
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-lg transition-colors',
              editor.isActive('link') ? activeBtnClass : idleBtnClass
            )}
          >
            <Link2 className="h-3.5 w-3.5" />
          </button>

          {editor.isActive('link') ? (
            <button
              type="button"
              title="移除链接"
              aria-label="移除链接"
              onClick={() => editor.chain().focus().unsetLink().run()}
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-danger)]',
                colorDef.popoverHover
              )}
            >
              <Unlink className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </>
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
};
