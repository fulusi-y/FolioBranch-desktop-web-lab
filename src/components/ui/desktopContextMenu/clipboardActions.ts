import { toast } from 'sonner';
import {
  isNativeTextControl,
  restoreSnapshot,
  selectedTextOf,
  type SelectionSnapshot,
} from './selectionModel';

export function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const proto =
    el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) setter.call(el, value);
  else el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

export function replaceNativeSelection(
  el: HTMLInputElement | HTMLTextAreaElement,
  start: number,
  end: number,
  text: string,
): void {
  const insert =
    el instanceof HTMLInputElement ? text.replace(/\r?\n/g, ' ') : text;
  const next = `${el.value.slice(0, start)}${insert}${el.value.slice(end)}`;
  setNativeValue(el, next);
  const caret = start + insert.length;
  try {
    el.setSelectionRange(caret, caret);
  } catch {
    // ignore selection restore failures
  }
}

export async function writeClipboardText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the DOM copy command.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    area.style.pointerEvents = 'none';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export async function readClipboardText(): Promise<string | null> {
  try {
    if (navigator.clipboard?.readText) {
      return await navigator.clipboard.readText();
    }
  } catch {
    // Clipboard permission denied or unavailable.
  }
  return null;
}

export async function copySnapshot(snapshot: SelectionSnapshot): Promise<void> {
  const text = selectedTextOf(snapshot);
  if (!text) return;
  const ok = await writeClipboardText(text);
  if (!ok) toast.error('复制失败，请使用快捷键');
}

export async function copyPlainText(text: string): Promise<void> {
  if (!text) return;
  const ok = await writeClipboardText(text);
  if (!ok) toast.error('复制失败，请使用快捷键');
}

export async function cutSnapshot(snapshot: SelectionSnapshot): Promise<void> {
  const text = selectedTextOf(snapshot);
  if (!text) return;
  const ok = await writeClipboardText(text);
  if (!ok) {
    toast.error('剪切失败，请使用快捷键');
    return;
  }
  const el = snapshot.element;
  restoreSnapshot(snapshot);
  if (isNativeTextControl(el)) {
    const start = snapshot.start ?? 0;
    const end = snapshot.end ?? start;
    replaceNativeSelection(el, start, end, '');
    return;
  }
  if (!document.execCommand('delete') && snapshot.range) {
    snapshot.range.deleteContents();
  }
}

export async function pasteSnapshot(snapshot: SelectionSnapshot): Promise<void> {
  const text = await readClipboardText();
  if (text === null) {
    toast.error('无法读取剪贴板，请使用快捷键');
    return;
  }
  if (!text) return;
  const el = snapshot.element;
  restoreSnapshot(snapshot);
  if (isNativeTextControl(el)) {
    const start = snapshot.start ?? el.selectionStart ?? el.value.length;
    const end = snapshot.end ?? el.selectionEnd ?? start;
    replaceNativeSelection(el, start, end, text);
    return;
  }
  if (!document.execCommand('insertText', false, text)) {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(document.createTextNode(text));
      selection.collapseToEnd();
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

export function runHistoryCommand(snapshot: SelectionSnapshot, command: 'undo' | 'redo'): void {
  restoreSnapshot(snapshot);
  document.execCommand(command);
}

export function selectAllSnapshot(snapshot: SelectionSnapshot): void {
  const el = snapshot.element;
  el.focus({ preventScroll: true });
  if (isNativeTextControl(el)) {
    el.select();
    return;
  }
  selectElementContents(el);
}

export function selectElementContents(element: Element): void {
  const range = document.createRange();
  range.selectNodeContents(element);
  const selection = window.getSelection();
  if (selection) {
    selection.removeAllRanges();
    selection.addRange(range);
  }
}
