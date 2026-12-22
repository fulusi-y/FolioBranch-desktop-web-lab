import type { Editor } from '@tiptap/react';
import type { CaretPopupCoords } from '../FloatingCommandMenus';
import { isSupportedClipboardAsset } from '../../../../lib/mediaInsertion';

export interface RichMarkdownEditorProps {
  value: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
  compact?: boolean;
  /** Inherited note/memo paper color ID (default | red | orange | yellow | green | teal | violet | gray) */
  surfaceColor?: string;
  minHeightClass?: string;
  onFocusChange?: (focused: boolean) => void;
  onSubmitRequest?: () => void;
  className?: string;
  autoFocus?: boolean;
  /** Read-only presentation for shipped sample content. */
  editable?: boolean;
  /** Disable the in-editor dictation control (e.g. settings previews). */
  enableDictation?: boolean;
  /** Document recipe key used to surface recommended insert blocks. */
  recipe?: string | null;
}

export interface TriggerState {
  mode: 'slash' | 'mention';
  variant?: 'palette' | 'quick' | 'capture';
  /** Opened from the gutter `+` or “浏览全部”; no `/query` text exists in the editor. */
  manual?: boolean;
  query: string;
  from: number;
  to: number;
  coords: CaretPopupCoords;
}

export function formatDateOffset(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function clipboardAssetFiles(event: ClipboardEvent): File[] {
  const data = event.clipboardData;
  if (!data) return [];
  const files = Array.from(data.files).filter((file) =>
    isSupportedClipboardAsset(file.type)
  );
  if (files.length > 0) return files;
  for (const item of Array.from(data.items)) {
    if (item.kind !== 'file' || !isSupportedClipboardAsset(item.type)) continue;
    const file = item.getAsFile();
    if (file) files.push(file);
  }
  return files;
}

export function detectCaretTrigger(editor: Editor): TriggerState | null {
  const { state, view } = editor;
  const { selection } = state;
  if (!selection.empty) return null;
  if (editor.isActive('codeBlock') || editor.isActive('code')) return null;

  const $from = selection.$from;
  const textBefore = $from.parent.textBetween(0, $from.parentOffset, '\uFFFC', '\uFFFC');

  const slashMatch = /(?:^|\s)\/([^\s/]*)$/.exec(textBefore);
  if (slashMatch) {
    const query = slashMatch[1] ?? '';
    const to = $from.pos;
    const from = to - query.length - 1;
    const coords = view.coordsAtPos(to);
    return {
      mode: 'slash',
      query,
      from,
      to,
      coords: { caretTop: coords.top, caretBottom: coords.bottom, left: coords.left },
    };
  }

  const mentionMatch = /(?:^|\s)@([^\s@]*)$/.exec(textBefore);
  if (mentionMatch) {
    const query = mentionMatch[1] ?? '';
    const to = $from.pos;
    const from = to - query.length - 1;
    const coords = view.coordsAtPos(to);
    return {
      mode: 'mention',
      query,
      from,
      to,
      coords: { caretTop: coords.top, caretBottom: coords.bottom, left: coords.left },
    };
  }

  return null;
}
