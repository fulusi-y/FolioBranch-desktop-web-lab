import React from 'react';
import { useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { TaskList } from '@tiptap/extension-task-list';
import { TaskItem } from '@tiptap/extension-task-item';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import { FolioImage } from '../assetImageNode';
import {
  setActiveEditorTarget,
  type EditorTarget,
} from '../../../../lib/editorTargets';
import { editorHtmlToMarkdown, markdownToEditorHtml } from '../../../../lib/markdownCodec';
import { isTauriRuntime } from '../../../../lib/runtimeEngine';
import { FolioDirectiveBlock, FolioDirectiveLeaf } from '../directiveNodes';
import { FolioMathBlock, FolioMathInline } from '../mathNodes';
import { FolioFootnoteDef, FolioFootnoteRef } from '../footnoteNodes';
import { dispatchOpenNoteRef, parseNoteRefHref } from '../mentionStore';
import { getCspNonce } from '../../../../lib/cspNonce';
import { clipboardAssetFiles, type TriggerState } from './richEditorTriggers';

interface UseRichEditorInstanceOptions {
  effectivePlaceholder: string;
  value: string;
  editable: boolean;
  autoFocus: boolean;
  valueRef: { current: string };
  onChangeRef: { current: (markdown: string) => void };
  onSubmitRef: { current: (() => void) | undefined };
  onFocusChangeRef: { current: ((focused: boolean) => void) | undefined };
  editableRef: { current: boolean };
  triggerRef: { current: TriggerState | null };
  lastEmittedMdRef: { current: string | null };
  hydratedRef: { current: boolean };
  editorTargetRef: { current: EditorTarget | null };
  importClipboardFiles: (files: File[]) => Promise<void>;
  syncFloatingOverlays: (editor: Editor) => void;
  setTrigger: React.Dispatch<React.SetStateAction<TriggerState | null>>;
  setSelectedIndex: React.Dispatch<React.SetStateAction<number>>;
}

export function useRichEditorInstance(options: UseRichEditorInstanceOptions) {
  const {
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
  } = options;

const editor = useEditor({
  extensions: [
    StarterKit.configure({
      heading: { levels: [1, 2, 3, 4] },
      link: {
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          rel: 'noopener noreferrer',
        },
      },
    }),
    Placeholder.configure({
      placeholder: effectivePlaceholder,
    }),
    TaskList,
    TaskItem.configure({
      nested: true,
    }),
    Table.configure({
      resizable: false,
    }),
    TableRow,
    TableHeader,
    TableCell,
    FolioImage.configure({ inline: true, allowBase64: false }),
    FolioDirectiveBlock,
    FolioDirectiveLeaf,
    FolioMathInline,
    FolioMathBlock,
    FolioFootnoteRef,
    FolioFootnoteDef,
  ],
  content: markdownToEditorHtml(value),
  editable,
  injectNonce: getCspNonce(),
  autofocus: autoFocus ? 'end' : false,
  editorProps: {
    handleDOMEvents: {
      mousedown: (view, event) => {
        const target = event.target;
        if (!(target instanceof Element)) return false;
        // NodeView chrome controls must not pull DOM focus/selection into a
        // React NodeView. Tiptap's ReactNodeViewSelectionTracker reacts to
        // the resulting selection transactions by re-rendering portals,
        // which can make ProseMirror re-read the flipped DOM selection in an
        // infinite loop (seen as a frozen WebView2 renderer).
        // Guideline: docs/editor-nodeview-focus-isolation.md
        if (target.closest('button, summary')) {
          event.preventDefault();
          return false;
        }
        // Read-only zoomable images stay clickable for the lightbox, but
        // should not take focus away from the document.
        if (!view.editable && target.closest('img[role="button"]')) {
          event.preventDefault();
        }
        return false;
      },
    },
    handleClick: (_view, _pos, event) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return false;
      const href = anchor.getAttribute('href');
      const noteId = parseNoteRefHref(href);
      if (noteId) {
        event.preventDefault();
        dispatchOpenNoteRef(noteId);
        return true;
      }
      return false;
    },
    handlePaste: (_view, event) => {
      if (!editableRef.current || !isTauriRuntime()) return false;
      const files = clipboardAssetFiles(event);
      if (files.length === 0) return false;
      event.preventDefault();
      void importClipboardFiles(files);
      return true;
    },
    handleKeyDown: (_view, event) => {
      if (!editableRef.current) return false;
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter' && onSubmitRef.current) {
        event.preventDefault();
        onSubmitRef.current();
        return true;
      }
      return false;
    },
  },
  onUpdate: ({ editor: ed }) => {
    const md = editorHtmlToMarkdown(ed.getHTML());
    if (!hydratedRef.current) {
      // The first transaction is ProseMirror normalizing the initial HTML.
      // Treat it as hydration, not an edit, so opening a note does not
      // immediately mark it dirty. Keep the stored markdown untouched.
      lastEmittedMdRef.current = valueRef.current;
      return;
    }
    lastEmittedMdRef.current = md;
    onChangeRef.current(md);
    if (triggerRef.current?.manual) {
      triggerRef.current = null;
      setTrigger(null);
      setSelectedIndex(0);
    }
    if (ed.view.composing) return;
    syncFloatingOverlays(ed);
  },
  onSelectionUpdate: ({ editor: ed }) => {
    syncFloatingOverlays(ed);
  },
  onFocus: ({ editor: ed }) => {
    setActiveEditorTarget(editorTargetRef.current);
    onFocusChangeRef.current?.(true);
    syncFloatingOverlays(ed);
  },
  onBlur: () => {
    onFocusChangeRef.current?.(false);
  },
});
  return editor;
}
