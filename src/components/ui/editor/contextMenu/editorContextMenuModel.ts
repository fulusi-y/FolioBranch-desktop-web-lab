import { toast } from 'sonner';
import type { Editor } from '@tiptap/react';
import { NodeSelection } from '@tiptap/pm/state';
import type { LucideIcon } from 'lucide-react';
import { editorHtmlToMarkdown } from '../../../../lib/markdownCodec';
import type { BlockTarget } from '../BlockActionsMenu';

export interface EditorContextMenuProps {
  editor: Editor;
  x: number;
  y: number;
  surfaceColor?: string;
  onClose: () => void;
}

export interface ActionItem {
  id: string;
  label: string;
  icon: LucideIcon;
  shortcut?: string;
  danger?: boolean;
  onSelect: () => void;
}

export function resolveBlockTarget(editor: Editor): BlockTarget | null {
  const { selection, doc } = editor.state;
  if (selection instanceof NodeSelection) {
    return { pos: selection.from, node: selection.node };
  }
  const { $from, from } = selection;
  if ($from.depth >= 1) {
    return { pos: $from.before(1), node: $from.node(1) };
  }
  const at = doc.nodeAt(from);
  if (at && at.isBlock) return { pos: from, node: at };
  const before = from > 0 ? doc.nodeAt(from - 1) : null;
  if (before && before.isBlock) return { pos: from - 1, node: before };
  return null;
}

export function copySelection(editor: Editor): void {
  editor.view.focus();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  if (copied) return;
  const { from, to, empty } = editor.state.selection;
  if (empty) return;
  const { text } = editor.view.serializeForClipboard(
    editor.state.doc.slice(from, to),
  );
  void navigator.clipboard.writeText(text).catch(() => {
    toast.error('复制失败，请使用 Ctrl+C');
  });
}

export function cutSelection(editor: Editor): void {
  editor.view.focus();
  let cut = false;
  try {
    cut = document.execCommand('cut');
  } catch {
    cut = false;
  }
  if (!cut) toast.error('剪切失败，请使用 Ctrl+X');
}

export async function copyMarkdown(editor: Editor, target?: BlockTarget): Promise<void> {
  const slice = target
    ? editor.state.doc.slice(target.pos, target.pos + target.node.nodeSize)
    : editor.state.doc.slice(editor.state.selection.from, editor.state.selection.to);
  if (slice.size === 0) return;
  const { dom } = editor.view.serializeForClipboard(slice);
  const markdown = editorHtmlToMarkdown(dom.innerHTML);
  if (!markdown.trim()) {
    toast.error('没有可复制的 Markdown');
    return;
  }
  try {
    await navigator.clipboard.writeText(markdown);
    toast.success('已复制为 Markdown');
  } catch {
    toast.error('复制失败，请使用 Ctrl+C');
  }
}

export async function readClipboard(): Promise<{ html: string; text: string } | null> {
  try {
    if (navigator.clipboard?.read) {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const html = item.types.includes('text/html')
          ? await (await item.getType('text/html')).text()
          : '';
        const text = item.types.includes('text/plain')
          ? await (await item.getType('text/plain')).text()
          : '';
        if (html || text) return { html, text };
      }
    }
  } catch {
    // Fall through to plain-text clipboard access.
  }
  try {
    const text = await navigator.clipboard.readText();
    if (text) return { html: '', text };
  } catch {
    // Clipboard permission denied or unavailable.
  }
  return null;
}

export function insertPlainText(editor: Editor, value: string): void {
  const text = value.replace(/\r\n?/g, '\n');
  if (!text) return;
  if (!text.includes('\n')) {
    editor.chain().focus().insertContent({ type: 'text', text }).run();
    return;
  }
  const content = text.split('\n').map((line) =>
    line
      ? { type: 'paragraph', content: [{ type: 'text', text: line }] }
      : { type: 'paragraph' },
  );
  editor.chain().focus().insertContent(content).run();
}

export async function pasteFromClipboard(editor: Editor, plain: boolean): Promise<void> {
  editor.view.focus();
  const payload = await readClipboard();
  if (!payload) {
    toast.error('无法读取剪贴板，请使用 Ctrl+V');
    return;
  }
  if (!plain && payload.html) {
    editor.chain().focus().insertContent(payload.html).run();
    return;
  }
  insertPlainText(editor, payload.text);
}

const isMacPlatform =
  typeof navigator !== 'undefined' &&
  /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent);
export const MOD = isMacPlatform ? '⌘' : 'Ctrl';
