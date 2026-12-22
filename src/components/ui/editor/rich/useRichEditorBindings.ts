import { useEffect } from 'react';
import type { Editor } from '@tiptap/react';
import {
  getActiveEditorTarget,
  registerEditorTarget,
  setActiveEditorTarget,
  type EditorTarget,
} from '../../../../lib/editorTargets';
import { markdownToEditorHtml } from '../../../../lib/markdownCodec';
import type { BlockActionsTarget } from '../BlockActionsMenu';
import type { InsertCommand } from '../insertCommands';
import type { MentionOption } from '../FloatingCommandMenus';
import type { TriggerState } from './richEditorTriggers';

interface UseRichEditorBindingsOptions {
  editor: Editor | null;
  editorTargetId: string;
  editorTargetRef: { current: EditorTarget | null };
  editable: boolean;
  editableRef: { current: boolean };
  value: string;
  lastEmittedMdRef: { current: string | null };
  hydratedRef: { current: boolean };
  trigger: TriggerState | null;
  triggerRef: { current: TriggerState | null };
  slashItemsRef: { current: InsertCommand[] };
  mentionItemsRef: { current: MentionOption[] };
  selectedIndexRef: { current: number };
  isKeyboardNavRef: { current: boolean };
  editorRef: { current: Editor | null };
  wrapperRef: React.RefObject<HTMLDivElement | null>;
  popupRef: React.RefObject<HTMLDivElement | null>;
  bubbleRef: React.RefObject<HTMLDivElement | null>;
  setTrigger: React.Dispatch<React.SetStateAction<TriggerState | null>>;
  setSelectedIndex: React.Dispatch<React.SetStateAction<number>>;
  setInTable: React.Dispatch<React.SetStateAction<boolean>>;
  setInCodeBlock: React.Dispatch<React.SetStateAction<boolean>>;
  setBubbleRect: React.Dispatch<React.SetStateAction<{ top: number; left: number } | null>>;
  setBlockActions: React.Dispatch<React.SetStateAction<BlockActionsTarget | null>>;
  executeSlashCommand: (item: InsertCommand) => void;
  executeMention: (item: MentionOption) => void;
  syncFloatingOverlays: (editor: Editor) => void;
}

export function useRichEditorBindings(options: UseRichEditorBindingsOptions) {
  const {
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
  } = options;

useEffect(() => {
  if (!editor) return;
  const target: EditorTarget = {
    id: editorTargetId,
    insertText: (text) => {
      if (!editableRef.current) return;
      const trimmed = text.trim();
      if (!trimmed) return;
      const chain = editor.chain().focus();
      if (!editor.state.selection.empty) chain.deleteSelection();
      chain.insertContent(trimmed).run();
    },
    focus: () => editor.commands.focus(),
    isFocused: () => editor.isFocused,
  };
  editorTargetRef.current = target;
  const unregister = registerEditorTarget(target);
  return () => {
    unregister();
    if (getActiveEditorTarget()?.id === target.id) setActiveEditorTarget(null);
    if (editorTargetRef.current?.id === target.id) editorTargetRef.current = null;
  };
}, [editor, editorTargetId]);

useEffect(() => {
  if (!editor) return;
  editor.setEditable(editable);
  if (!editable) {
    setTrigger(null);
    setBubbleRect(null);
    setInTable(false);
    setInCodeBlock(false);
    setBlockActions(null);
  }
}, [editor, editable]);

// ProseMirror emits an initial update while normalizing the content HTML.
// That is hydration, not a user edit; only accept updates after the first
// paint so a freshly opened note stays clean.
useEffect(() => {
  if (!editor) return;
  hydratedRef.current = false;
  const frame = window.requestAnimationFrame(() => {
    hydratedRef.current = true;
  });
  return () => window.cancelAnimationFrame(frame);
}, [editor]);

// IME composition: onUpdate skips floating-overlay sync while composing;
// recompute once the composition commits so the menu never flickers mid-input.
useEffect(() => {
  if (!editor) return;
  const dom = editor.view.dom;
  const onCompositionEnd = () => syncFloatingOverlays(editor);
  dom.addEventListener('compositionend', onCompositionEnd);
  return () => dom.removeEventListener('compositionend', onCompositionEnd);
}, [editor, syncFloatingOverlays]);



// Capture-phase keyboard routing whenever `/` or `@` menu is open.
// Runs BEFORE ProseMirror keymap plugins (Enter/Arrow) and BEFORE Dialog Escape handlers.
useEffect(() => {
  if (!trigger) return;
  const onCaptureKeyDown = (event: KeyboardEvent) => {
    const curTrigger = triggerRef.current;
    if (!curTrigger || event.isComposing) return;
    const list = curTrigger.mode === 'slash' ? slashItemsRef.current : mentionItemsRef.current;

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setTrigger(null);
      editorRef.current?.commands.focus();
      return;
    }

    if (event.key === 'ArrowDown' && list.length > 0) {
      event.preventDefault();
      event.stopPropagation();
      isKeyboardNavRef.current = true;
      setSelectedIndex((i) => (i + 1) % list.length);
      return;
    }

    if (event.key === 'ArrowUp' && list.length > 0) {
      event.preventDefault();
      event.stopPropagation();
      isKeyboardNavRef.current = true;
      setSelectedIndex((i) => (i - 1 + list.length) % list.length);
      return;
    }

    if ((event.key === 'Enter' || event.key === 'Tab') && list.length > 0) {
      event.preventDefault();
      event.stopPropagation();
      const picked = list[Math.min(selectedIndexRef.current, list.length - 1)];
      if (curTrigger.mode === 'slash') {
        executeSlashCommand(picked as InsertCommand);
      } else {
        executeMention(picked as MentionOption);
      }
    }
  };

  window.addEventListener('keydown', onCaptureKeyDown, true);
  return () => window.removeEventListener('keydown', onCaptureKeyDown, true);
}, [trigger !== null, executeSlashCommand, executeMention]);

// Outside-click dismissal (never closes when clicking/dragging scrollbar inside floating menus)
useEffect(() => {
  const onDocMouseDown = (event: MouseEvent) => {
    const target = event.target as Node | null;
    if (!target) return;
    if (popupRef.current?.contains(target)) return;
    if (bubbleRef.current?.contains(target)) return;
    if (wrapperRef.current?.contains(target)) return;
    setTrigger(null);
    setBubbleRect(null);
  };
  document.addEventListener('mousedown', onDocMouseDown, true);
  return () => document.removeEventListener('mousedown', onDocMouseDown, true);
}, []);

// Sync external value changes (mount, branch switch, commit restore, discard,
// source-mode edit). The first run after mount is intentional: Tiptap's
// `useEditor({ content })` path can drop empty directive leaves, while
// `setContent` preserves them.
useEffect(() => {
  if (!editor) return;
  if (value === lastEmittedMdRef.current) return;
  lastEmittedMdRef.current = value;
  const nextHtml = markdownToEditorHtml(value);
  editor.commands.setContent(nextHtml, { emitUpdate: false });
}, [value, editor]);

// Dismiss floating popups ONLY when an external scroll container scrolls —
// NEVER when scrolling inside the Slash/Mention popup list itself!
useEffect(() => {
  const handleScroll = (event: Event) => {
    const target = event.target as Node | null;
    if (target && (popupRef.current?.contains(target) || bubbleRef.current?.contains(target))) {
      return;
    }
    if (triggerRef.current) setTrigger(null);
    setBubbleRect(null);
  };
  window.addEventListener('scroll', handleScroll, true);
  return () => window.removeEventListener('scroll', handleScroll, true);
}, []);
}
