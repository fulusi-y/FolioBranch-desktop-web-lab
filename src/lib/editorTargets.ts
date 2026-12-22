/**
 * The editor currently focused by the user.
 *
 * Commands (command palette, keyboard shortcuts) need a target to insert text
 * into without knowing which React component mounted the editor. The editor
 * registers a target; features only talk to this small interface.
 */
export interface EditorTarget {
  id: string;
  insertText: (text: string) => void;
  focus: () => void;
  isFocused: () => boolean;
}

let activeTarget: EditorTarget | null = null;
const listeners = new Set<(target: EditorTarget | null) => void>();

function notifyTargetChanged(): void {
  for (const listener of listeners) listener(activeTarget);
}

/**
 * Subscribe to editor target identity changes (mount / unmount / focus move).
 * Focus changes inside the same editor do not notify; switching notes does.
 */
export function subscribeEditorTarget(listener: (target: EditorTarget | null) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setActiveEditorTarget(target: EditorTarget | null): void {
  if (activeTarget?.id === target?.id) {
    activeTarget = target;
    return;
  }
  activeTarget = target;
  notifyTargetChanged();
}

export function getActiveEditorTarget(): EditorTarget | null {
  return activeTarget;
}

export function registerEditorTarget(target: EditorTarget): () => void {
  if (!activeTarget) {
    activeTarget = target;
    notifyTargetChanged();
  }
  return () => {
    if (activeTarget?.id === target.id) {
      activeTarget = null;
      notifyTargetChanged();
    }
  };
}
