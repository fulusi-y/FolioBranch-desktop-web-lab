import { useCallback, useId, useRef, useState } from 'react';
import type { Editor } from '@tiptap/react';
import type { Selection } from '@tiptap/pm/state';
import type { EditorTarget } from '../../../../lib/editorTargets';
import type { MediaLibraryRequest } from '../../../../features/media/mediaLibrary';
import type { BlockActionsTarget } from '../BlockActionsMenu';
import type { RichMarkdownEditorHookProps } from './richMarkdownEditorTypes';
import { useRichEditorTheme } from './useRichEditorTheme';
import { useRichEditorMediaBridge } from './useRichEditorMediaBridge';
import { useRichEditorTriggerMenu } from './useRichEditorTriggerMenu';
import { useRichEditorMedia } from './useRichEditorMedia';
import { useRichEditorInstance } from './useRichEditorInstance';
import { useRichEditorBindings } from './useRichEditorBindings';
import { useRichEditorSurfaceActions } from './useRichEditorSurfaceActions';

export function useRichMarkdownEditor({
  value,
  onChange,
  placeholder,
  compact = false,
  onFocusChange,
  onSubmitRequest,
  autoFocus = false,
  editable = true,
  recipe,
}: RichMarkdownEditorHookProps) {
  const { themeDef, scopedCss, effectivePlaceholder } = useRichEditorTheme({
    placeholder,
    compact,
  });

  const wrapperRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const isKeyboardNavRef = useRef(false);
  const lastEmittedMdRef = useRef<string | null>(null);
  const hydratedRef = useRef(false);
  const valueRef = useRef(value);
valueRef.current = value;
  const onChangeRef = useRef(onChange);
  const onSubmitRef = useRef(onSubmitRequest);
  const onFocusChangeRef = useRef(onFocusChange);
  const editableRef = useRef(editable);
onChangeRef.current = onChange;
onSubmitRef.current = onSubmitRequest;
onFocusChangeRef.current = onFocusChange;
editableRef.current = editable;


  const [bubbleRect, setBubbleRect] = useState<{ top: number; left: number } | null>(null);
  const [gutterTop, setGutterTop] = useState<number | null>(null);
  const [blockActions, setBlockActions] = useState<BlockActionsTarget | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [mediaLibraryRequest, setMediaLibraryRequest] =
    useState<MediaLibraryRequest | null>(null);
  const blockActionsTargetRef = useRef<{
    pos: number;
    node: BlockActionsTarget['node'];
  } | null>(null);
  const contextSelectionRef = useRef<Selection | null>(null);
  const blockHandleDraggingRef = useRef(false);
  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);

  const editorRef = useRef<Editor | null>(null);
  const editorTargetId = useId();
  const editorTargetRef = useRef<EditorTarget | null>(null);

  const {
    trigger,
    setTrigger,
    selectedIndex,
    setSelectedIndex,
    insertRecents,
    setInsertRecents,
    inTable,
    setInTable,
    setInCodeBlock,
    slashItems,
    mentionItems,
    triggerRef,
    slashItemsRef,
    mentionItemsRef,
    selectedIndexRef,
    executeSlashCommand,
    executeMention,
    syncFloatingOverlays,
    pendingTemplate,
    setPendingTemplate,
    handleTemplatePick,
  } = useRichEditorTriggerMenu({
    compact,
    recipe,
    editableRef,
    editorRef,
    wrapperRef,
    setBubbleRect,
    setGutterTop,
    setTemplatePickerOpen,
  });

  const {
    assetDragOver,
    importClipboardFiles,
    handleMediaAssetDragOver,
    handleMediaAssetDragLeave,
    handleMediaAssetDrop,
  } = useRichEditorMedia({
    editable,
    editableRef,
    editorRef,
    setMediaLibraryRequest,
  });

  useRichEditorMediaBridge({
    wrapperRef,
    setTrigger,
    setBlockActions,
    setContextMenu,
    setMediaLibraryRequest,
  });

  const closeBlockActions = useCallback(() => setBlockActions(null), []);

  const editor = useRichEditorInstance({
    effectivePlaceholder,
    value,
    editable,
    autoFocus,
    valueRef,
    onChangeRef,
    onSubmitRef,
    onFocusChangeRef,
    editableRef,
    triggerRef,
    lastEmittedMdRef,
    hydratedRef,
    editorTargetRef,
    importClipboardFiles,
    syncFloatingOverlays,
    setTrigger,
    setSelectedIndex,
  });

  editorRef.current = editor;

  useRichEditorBindings({
    editor,
    editorTargetId,
    editorTargetRef,
    editable,
    editableRef,
    value,
    lastEmittedMdRef,
    hydratedRef,
    trigger,
    triggerRef,
    slashItemsRef,
    mentionItemsRef,
    selectedIndexRef,
    isKeyboardNavRef,
    editorRef,
    wrapperRef,
    popupRef,
    bubbleRef,
    setTrigger,
    setSelectedIndex,
    setInTable,
    setInCodeBlock,
    setBubbleRect,
    setBlockActions,
    executeSlashCommand,
    executeMention,
    syncFloatingOverlays,
  });

  const {
    openQuickInsert,
    browseAllInsertCommands,
    handleSurfaceMouseDown,
    handleContextMenu,
    popupBounds,
  } = useRichEditorSurfaceActions({
    editor,
    compact,
    trigger,
    wrapperRef,
    editorRef,
    contextSelectionRef,
    setTrigger,
    setSelectedIndex,
    setInsertRecents,
    setBlockActions,
    setBubbleRect,
    setContextMenu,
  });

  return {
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
  };
}

export type RichMarkdownEditorState = ReturnType<typeof useRichMarkdownEditor>;
