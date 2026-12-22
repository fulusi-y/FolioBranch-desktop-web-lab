import { Code2, Eye, FileText } from 'lucide-react';
import { PreviewEditor } from '../features/documents/editors/PreviewEditor';
import { SourceEditor } from '../features/documents/editors/SourceEditor';
import { WysiwygEditor } from '../features/documents/editors/WysiwygEditor';
import type { EditorDefinition } from '../features/documents/editors/editorTypes';
import type { NoteType } from '../lib/gitkeep';

export type {
  EditorDefinition,
  EditorProps,
} from '../features/documents/editors/editorTypes';

const LEGACY_EDITOR_MAP: Record<string, string> = {
  live: 'wysiwyg',
  plain: 'source',
  split: 'source',
};

const registry: EditorDefinition[] = [];

export function registerNoteEditor(def: EditorDefinition): void {
  const idx = registry.findIndex((e) => e.id === def.id);
  if (idx >= 0) {
    registry[idx] = def;
  } else {
    registry.push(def);
  }
}

export function normalizeEditorId(id: string): string {
  return LEGACY_EDITOR_MAP[id] ?? id;
}

export function listNoteEditors(noteType?: NoteType): EditorDefinition[] {
  if (noteType === 'memo') {
    return registry.filter((e) => !e.noteOnly);
  }
  return [...registry];
}

export function getNoteEditor(id: string, noteType: NoteType = 'note'): EditorDefinition {
  const normalized = normalizeEditorId(id);
  const found = registry.find((e) => e.id === normalized);
  if (found && (!found.noteOnly || noteType === 'note')) {
    return found;
  }
  return registry.find((e) => e.id === 'wysiwyg') ?? registry[0];
}

export function noteOnlyEditorIds(): Set<string> {
  return new Set(registry.filter((e) => e.noteOnly).map((e) => e.id));
}

registerNoteEditor({
  id: 'wysiwyg',
  label: '文档',
  hint: '现代块级所见即所得写作（类语雀 / Notion），支持 / 插块、@ 引用与划词排版，底层存为纯 Markdown',
  icon: FileText,
  noteOnly: false,
  component: WysiwygEditor,
});

registerNoteEditor({
  id: 'source',
  label: '源码',
  hint: '原始 Markdown 纯文本编辑，支持在左上角一键开启分屏对照预览',
  icon: Code2,
  noteOnly: false,
  component: SourceEditor,
});

registerNoteEditor({
  id: 'preview',
  label: '预览',
  hint: '纯净只读 HTML + CSS 主题阅读视图，支持直接勾选待办',
  icon: Eye,
  noteOnly: true,
  component: PreviewEditor,
});
