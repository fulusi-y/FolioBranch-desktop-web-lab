import { useEffect, useMemo, useRef, useState } from 'react';
import { Code2, Eye, FileText } from 'lucide-react';
import {
  loadEditorPref,
  saveEditorPref,
  usePrefs,
} from '../../../hooks/usePrefs';
import { getNoteEditor, listNoteEditors, noteOnlyEditorIds } from '../../../registries/noteEditors';
import type { NoteType } from '../../../lib/gitkeep';
import type { WritingMode, WritingModeOption } from './noteWorkspaceTypes';

interface UseNoteEditorModeOptions {
  initialNoteId: string | null;
  boundId: string | null;
  docType: NoteType;
  readOnly: boolean;
}

export function useNoteEditorMode({
  initialNoteId,
  boundId,
  docType,
  readOnly,
}: UseNoteEditorModeOptions) {
  const [prefs] = usePrefs();
  const [editorId, setEditorId] = useState<string>(() =>
    loadEditorPref(
      initialNoteId,
      'note',
      listNoteEditors('note').map((e) => e.id),
      noteOnlyEditorIds()
    )
  );
  const previousEditableEditorRef = useRef<'wysiwyg' | 'source'>(
    editorId === 'source' ? 'source' : 'wysiwyg'
  );
  const [splitPreview, setSplitPreview] = useState<boolean>(() => Boolean(prefs.sourceSplitDefault));
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const availableEditors = useMemo(() => listNoteEditors(docType), [docType]);

  // Sync per-document editor preference on note load or global preference change
  useEffect(() => {
    const validIds = availableEditors.map((e) => e.id);
    const syncEditor = () =>
      setEditorId(loadEditorPref(boundId, docType, validIds, noteOnlyEditorIds()));
    syncEditor();
    window.addEventListener('gitkeep:prefs-changed', syncEditor);
    return () => window.removeEventListener('gitkeep:prefs-changed', syncEditor);
  }, [boundId, docType, availableEditors]);

  const handleSelectEditor = (id: string) => {
    if (id === 'wysiwyg' || id === 'source') {
      previousEditableEditorRef.current = id;
    }
    setEditorId(id);
    saveEditorPref(boundId, id);
  };

  const handleSelectSourceLayout = (layout: 'source' | 'split') => {
    handleSelectEditor('source');
    setSplitPreview(layout === 'split');
  };

  const toggleReadingMode = () => {
    if (editorId === 'preview') {
      handleSelectEditor(previousEditableEditorRef.current);
      return;
    }
    handleSelectEditor('preview');
  };

  const activeEditorDef = getNoteEditor(editorId, docType);
  const EditorComponent = activeEditorDef.component;
  const titleReadOnly = readOnly || activeEditorDef.id === 'preview';

  const wysiwygEditor = availableEditors.find((editor) => editor.id === 'wysiwyg');
  const sourceEditor = availableEditors.find((editor) => editor.id === 'source');
  const previewEditor = availableEditors.find((editor) => editor.id === 'preview');
  const canPreviewNotes = Boolean(previewEditor);

  const writingModes: WritingModeOption[] = [
    {
      id: 'wysiwyg',
      label: wysiwygEditor?.label ?? '文档',
      icon: FileText,
      title: wysiwygEditor?.hint ?? '现代块级所见即所得写作',
    },
    {
      id: 'source',
      label: sourceEditor?.label ?? '源码',
      icon: Code2,
      title: sourceEditor?.hint ?? '纯 Markdown 源码编辑',
    },
  ];
  const activeWritingMode: WritingMode | null =
    editorId === 'wysiwyg' ? 'wysiwyg' : editorId === 'source' ? 'source' : null;

  const selectWritingMode = (mode: WritingMode) => {
    if (mode === 'wysiwyg') {
      handleSelectEditor('wysiwyg');
      return;
    }
    if (editorId === 'preview') setSplitPreview(false);
    handleSelectEditor('source');
  };

  const zenModeLabel =
    editorId === 'wysiwyg'
      ? (wysiwygEditor?.label ?? '文档')
      : editorId === 'preview'
        ? '阅读'
        : splitPreview
          ? '源码 · 分屏'
          : (sourceEditor?.label ?? '源码');
  const ZenModeIcon = editorId === 'wysiwyg' ? FileText : editorId === 'preview' ? Eye : Code2;

  return {
    editorId,
    setEditorId,
    splitPreview,
    setSplitPreview,
    textareaRef,
    availableEditors,
    activeEditorDef,
    EditorComponent,
    titleReadOnly,
    writingModes,
    activeWritingMode,
    selectWritingMode,
    canPreviewNotes,
    handleSelectEditor,
    handleSelectSourceLayout,
    toggleReadingMode,
    zenModeLabel,
    ZenModeIcon,
  };
}

export type NoteEditorModeState = ReturnType<typeof useNoteEditorMode>;
