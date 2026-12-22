import React from 'react';
import { cn } from '../../lib/utils';
import type { RichMarkdownEditorProps } from './editor/rich/richEditorTriggers';
import { useRichMarkdownEditor } from './editor/rich/useRichMarkdownEditor';
import { RichEditorWritingSurface } from './editor/rich/RichEditorWritingSurface';
import { RichEditorBlockLayer } from './editor/rich/RichEditorBlockLayer';
import { RichEditorFloatingLayer } from './editor/rich/RichEditorFloatingLayer';

/**
 * Commercial-grade Block WYSIWYG Markdown Editor powered by Tiptap (ProseMirror).
 *
 * Focus & UX guarantees:
 * - Capture-phase keyboard routing for `/` & `@` menus (runs before ProseMirror Enter/Arrow
 *   plugins and before Dialog Escape handlers so Escape only closes the menu, never the dialog).
 * - Portal-rendered floating menus inherit the note/memo's paper color tint and never clip off-screen.
 * - Scrolling inside a popup menu never dismisses the popup; clicking empty canvas focuses at end.
 */
export const RichMarkdownEditor: React.FC<RichMarkdownEditorProps> = ({
  value,
  onChange,
  placeholder,
  compact = false,
  surfaceColor = 'default',
  minHeightClass,
  onFocusChange,
  onSubmitRequest,
  className,
  autoFocus = false,
  editable = true,
  enableDictation = true,
  recipe,
}) => {
  const editorState = useRichMarkdownEditor({
    value,
    onChange,
    placeholder,
    compact,
    onFocusChange,
    onSubmitRequest,
    autoFocus,
    editable,
    recipe,
  });
  const {
    scopedCss,
    themeDef,
    wrapperRef,
    popupRef,
    bubbleRef,
    isKeyboardNavRef,
    bubbleRect,
    gutterTop,
    blockActions,
    setBlockActions,
    contextMenu,
    setContextMenu,
    mediaLibraryRequest,
    setMediaLibraryRequest,
    blockActionsTargetRef,
    blockHandleDraggingRef,
    templatePickerOpen,
    setTemplatePickerOpen,
    editor,
    trigger,
    setTrigger,
    selectedIndex,
    setSelectedIndex,
    insertRecents,
    inTable,
    slashItems,
    mentionItems,
    executeSlashCommand,
    executeMention,
    pendingTemplate,
    setPendingTemplate,
    handleTemplatePick,
    assetDragOver,
    handleMediaAssetDragOver,
    handleMediaAssetDragLeave,
    handleMediaAssetDrop,
    openQuickInsert,
    browseAllInsertCommands,
    handleSurfaceMouseDown,
    handleContextMenu,
    popupBounds,
    closeBlockActions,
  } = editorState;

  return (
    <div
      ref={wrapperRef}
      className={cn('relative w-full', className)}
      onDragOver={handleMediaAssetDragOver}
      onDragLeave={handleMediaAssetDragLeave}
      onDrop={handleMediaAssetDrop}
    >
      {scopedCss ? <style>{scopedCss}</style> : null}

      <RichEditorWritingSurface
        editable={editable}
        compact={compact}
        enableDictation={enableDictation}
        editor={editor}
        surfaceColor={surfaceColor}
        inTable={inTable}
        gutterTop={gutterTop}
        openQuickInsert={openQuickInsert}
        handleSurfaceMouseDown={handleSurfaceMouseDown}
        handleContextMenu={handleContextMenu}
        assetDragOver={assetDragOver}
        themeClassName={themeDef.className}
        minHeightClass={minHeightClass}
      />

      <RichEditorBlockLayer
        editable={editable}
        editor={editor}
        surfaceColor={surfaceColor}
        blockActionsTargetRef={blockActionsTargetRef}
        blockHandleDraggingRef={blockHandleDraggingRef}
        setBlockActions={setBlockActions}
        blockActions={blockActions}
        closeBlockActions={closeBlockActions}
        contextMenu={contextMenu}
        setContextMenu={setContextMenu}
        mediaLibraryRequest={mediaLibraryRequest}
        setMediaLibraryRequest={setMediaLibraryRequest}
      />

      <RichEditorFloatingLayer
        editable={editable}
        compact={compact}
        editor={editor}
        surfaceColor={surfaceColor}
        bubbleRect={bubbleRect}
        bubbleRef={bubbleRef}
        trigger={trigger}
        setTrigger={setTrigger}
        slashItems={slashItems}
        mentionItems={mentionItems}
        selectedIndex={selectedIndex}
        setSelectedIndex={setSelectedIndex}
        insertRecents={insertRecents}
        popupRef={popupRef}
        isKeyboardNavRef={isKeyboardNavRef}
        popupBounds={popupBounds}
        executeSlashCommand={executeSlashCommand}
        executeMention={executeMention}
        browseAllInsertCommands={browseAllInsertCommands}
        templatePickerOpen={templatePickerOpen}
        setTemplatePickerOpen={setTemplatePickerOpen}
        handleTemplatePick={handleTemplatePick}
        pendingTemplate={pendingTemplate}
        setPendingTemplate={setPendingTemplate}
      />
    </div>
  );
};
