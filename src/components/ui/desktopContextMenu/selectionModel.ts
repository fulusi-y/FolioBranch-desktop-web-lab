export const TEXT_INPUT_TYPES = new Set(['text', 'search', 'url', 'tel', 'email']);

export type TextControl = HTMLInputElement | HTMLTextAreaElement | HTMLElement;

export interface SelectionSnapshot {
  element: TextControl;
  start: number | null;
  end: number | null;
  range: Range | null;
}

export interface TextSelectionMemory {
  text: string;
  range: Range;
  rects: Array<{ left: number; top: number; right: number; bottom: number }>;
}

export const isMacPlatform =
  typeof navigator !== 'undefined' &&
  /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent);
export const MOD = isMacPlatform ? '⌘' : 'Ctrl';

export function findTextControl(target: EventTarget | null): TextControl | null {
  if (!(target instanceof Element)) return null;
  const input = target.closest('input');
  if (input) {
    const type = (input.getAttribute('type') || 'text').toLowerCase();
    return TEXT_INPUT_TYPES.has(type) ? input : null;
  }
  const textarea = target.closest('textarea');
  if (textarea) return textarea;
  const editableHost = target.closest('[contenteditable]');
  if (editableHost instanceof HTMLElement && editableHost.isContentEditable) {
    return editableHost;
  }
  if (target instanceof HTMLElement && target.isContentEditable) return target;
  return null;
}

export function isTextControlEditable(control: TextControl): boolean {
  if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement) {
    return !control.readOnly && !control.disabled;
  }
  return control.isContentEditable;
}

export function isNativeTextControl(
  control: TextControl,
): control is HTMLInputElement | HTMLTextAreaElement {
  return control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement;
}

export function readSelection(control: TextControl): SelectionSnapshot {
  if (isNativeTextControl(control)) {
    let start: number | null = null;
    let end: number | null = null;
    try {
      start = control.selectionStart;
      end = control.selectionEnd;
    } catch {
      // Some input types (e.g. number/date) do not expose text selection APIs.
    }
    return { element: control, start, end, range: null };
  }
  const selection = window.getSelection();
  const range = selection && selection.rangeCount > 0 ? selection.getRangeAt(0).cloneRange() : null;
  return { element: control, start: null, end: null, range };
}

export function resolveSnapshot(
  control: TextControl,
  remembered: SelectionSnapshot | null,
): SelectionSnapshot {
  const current = readSelection(control);
  if (
    remembered &&
    remembered.element === control &&
    remembered.start !== null &&
    remembered.end !== null &&
    remembered.end > remembered.start
  ) {
    // WebView2 collapses a native selection on right-mousedown before firing
    // `contextmenu`; restore it only when the caret landed inside the old range.
    if (current.start !== null && current.end !== null && current.start === current.end) {
      if (current.start >= remembered.start && current.start <= remembered.end) {
        return remembered;
      }
    }
  }
  return current;
}

export function snapshotHasSelection(snapshot: SelectionSnapshot): boolean {
  if (isNativeTextControl(snapshot.element)) {
    return (
      snapshot.start !== null &&
      snapshot.end !== null &&
      snapshot.end > snapshot.start
    );
  }
  return Boolean(snapshot.range && !snapshot.range.collapsed);
}

export function selectedTextOf(snapshot: SelectionSnapshot): string {
  const el = snapshot.element;
  if (isNativeTextControl(el)) {
    if (
      snapshot.start === null ||
      snapshot.end === null ||
      snapshot.end <= snapshot.start
    ) {
      return '';
    }
    return el.value.slice(snapshot.start, snapshot.end);
  }
  return snapshot.range?.toString() ?? '';
}

export function restoreSnapshot(snapshot: SelectionSnapshot): void {
  const el = snapshot.element;
  el.focus({ preventScroll: true });
  if (isNativeTextControl(el)) {
    const start = snapshot.start ?? el.value.length;
    const end = snapshot.end ?? start;
    try {
      el.setSelectionRange(start, end);
    } catch {
      // Selection APIs are unavailable on a few input types.
    }
    return;
  }
  if (snapshot.range) {
    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
      selection.addRange(snapshot.range.cloneRange());
    }
  }
}
