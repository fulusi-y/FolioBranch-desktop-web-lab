import React, { Fragment, useMemo, useSyncExternalStore } from 'react';
import type { Editor } from '@tiptap/react';

/**
 * Declarative editor action slots.
 *
 * The editor renders slot containers; features register actions with a `when`
 * predicate instead of importing their widget into RichMarkdownEditor. This is
 * the presentation-side contract that keeps a capability from hardcoding its
 * own placement.
 */
export type EditorActionSlot = 'floating-actions' | 'toolbar';

export interface EditorActionContext {
  editor: Editor;
  editable: boolean;
  compact: boolean;
}

export interface EditorActionDefinition {
  id: string;
  slot: EditorActionSlot;
  /** Lower numbers render first. */
  order: number;
  when?: (context: EditorActionContext) => boolean;
  render: (context: EditorActionContext) => React.ReactNode;
}

const actions = new Map<string, EditorActionDefinition>();
const listeners = new Set<() => void>();
let version = 0;

function emit(): void {
  version += 1;
  listeners.forEach((listener) => listener());
}

export function registerEditorAction(action: EditorActionDefinition): () => void {
  actions.set(action.id, action);
  emit();
  return () => {
    if (actions.get(action.id) === action) {
      actions.delete(action.id);
      emit();
    }
  };
}

export function listEditorActions(
  slot: EditorActionSlot,
  context: EditorActionContext,
): EditorActionDefinition[] {
  return [...actions.values()]
    .filter((action) => action.slot === slot && (!action.when || action.when(context)))
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

export function getEditorActionsVersion(): number {
  return version;
}

export function subscribeEditorActions(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

interface EditorActionsSlotProps {
  slot: EditorActionSlot;
  context: EditorActionContext;
  className?: string;
}

export const EditorActionsSlot: React.FC<EditorActionsSlotProps> = ({
  slot,
  context,
  className,
}) => {
  const actionsVersion = useSyncExternalStore(
    subscribeEditorActions,
    getEditorActionsVersion,
    getEditorActionsVersion,
  );
  const visible = useMemo(
    () => listEditorActions(slot, context),
    // The version is the registry trigger; the context fields are the when()
    // inputs. Using the fields (not the object) avoids recomputing every render.
    [slot, context.editor, context.editable, context.compact, actionsVersion],
  );

  if (visible.length === 0) return null;

  return (
    <div className={className}>
      {visible.map((action) => (
        <Fragment key={action.id}>{action.render(context)}</Fragment>
      ))}
    </div>
  );
};
