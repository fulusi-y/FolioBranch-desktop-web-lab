import type { NoteType } from '../../lib/gitkeep';
import {
  EVT_PREFS,
  KEY_EDITOR_PREFS,
  LEGACY_EDITOR_MAP,
} from './prefsConstants';

// ---------- Editor Prefs (per note + __default) ----------
export function loadEditorPrefsMap(): Record<string, string> {
  try {
    const raw = localStorage.getItem(KEY_EDITOR_PREFS);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function loadEditorPref(
  noteId: string | null,
  noteType: NoteType,
  validIds: string[],
  noteOnlyIds: Set<string>
): string {
  const map = loadEditorPrefsMap();
  const raw = (noteId && map[noteId]) || map.__default || 'wysiwyg';
  const candidate = LEGACY_EDITOR_MAP[raw] ?? raw;
  if (!validIds.includes(candidate)) return 'wysiwyg';
  if (noteType === 'memo' && noteOnlyIds.has(candidate)) return 'wysiwyg';
  return candidate;
}

export function saveEditorPref(noteId: string | null, editorId: string): void {
  const map = loadEditorPrefsMap();
  const normalized = LEGACY_EDITOR_MAP[editorId] ?? editorId;
  if (noteId) {
    map[noteId] = normalized;
  } else {
    map.__default = normalized;
  }
  try {
    localStorage.setItem(KEY_EDITOR_PREFS, JSON.stringify(map));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(EVT_PREFS));
}

export function loadDefaultEditorPref(): string {
  const map = loadEditorPrefsMap();
  const raw = map.__default || 'wysiwyg';
  return LEGACY_EDITOR_MAP[raw] ?? raw;
}

export function saveDefaultEditorPref(editorId: string): void {
  saveEditorPref(null, editorId);
}
