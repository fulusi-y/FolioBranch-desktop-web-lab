import type { NoteListItemDTO } from '../../../lib/gitkeep';
import type { ViewActionId, ViewDefinition } from '../../contracts/view';
import { hasGrantedPermission } from '../../host/lifecycle';

export const VIEW_ACTION_LABELS: Record<
  ViewActionId,
  (note: NoteListItemDTO) => string
> = {
  pin: (note) => (note.pinned ? '取消置顶' : '置顶'),
  archive: (note) => (note.archived ? '取消归档' : '归档'),
  delete: () => '移除',
};

export interface ViewActionHandlers {
  onTogglePin: (note: NoteListItemDTO) => void;
  onToggleArchive: (note: NoteListItemDTO) => void;
  onDelete: (note: NoteListItemDTO) => void;
}

export function listViewActions(
  view: ViewDefinition,
  extensionId: string,
): ViewActionId[] {
  if (!hasGrantedPermission(extensionId, 'notes:write')) return [];
  return (view.actions ?? []).filter(
    (action): action is ViewActionId =>
      action === 'pin' || action === 'archive' || action === 'delete',
  );
}

/**
 * The only write surface a view gets. Views cannot call storage directly; the
 * host maps an allowlisted action id to the existing note controller.
 */
export function executeViewAction(
  action: ViewActionId,
  note: NoteListItemDTO,
  handlers: ViewActionHandlers,
): void {
  if (action === 'pin') {
    handlers.onTogglePin(note);
    return;
  }
  if (action === 'archive') {
    handlers.onToggleArchive(note);
    return;
  }
  if (action === 'delete') {
    handlers.onDelete(note);
  }
}
