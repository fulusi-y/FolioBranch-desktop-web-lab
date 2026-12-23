import React from 'react';
import type { EntitlementFeatureKey, FolderDTO, LabelDTO } from '../../../../lib/gitkeep';
import type {
  NoteBranch,
  NoteDocumentState,
  NotePopoverKind,
} from '../noteWorkspaceTypes';
import type { NoteAiActionsState } from '../useNoteAiActions';
import type { NoteEditorModeState } from '../useNoteEditorMode';
import type { NoteExportActionsState } from '../useNoteExportActions';
import type { NoteHeaderActionsState } from '../useNoteHeaderActions';
import type { NoteLayoutState } from '../useNoteLayout';
import type { NoteSaveActionsState } from '../useNoteSaveActions';
import { NoteToolbarActions } from './NoteToolbarActions';
import { NoteToolbarLeft } from './NoteToolbarLeft';

interface NoteToolbarProps {
  popoverRootRef: React.RefObject<HTMLDivElement | null>;
  doc: NoteDocumentState;
  readOnly: boolean;
  folders: FolderDTO[];
  workspaceName?: string;
  allLabels: LabelDTO[];
  displayTitle: string;
  charCount: number;
  currentFolderTrail: FolderDTO[];
  activeBranch: NoteBranch | undefined;
  entitlements: { features: { unlimitedBranches: boolean } };
  guardProFeature: (feature: EntitlementFeatureKey) => boolean;
  openPopover: NotePopoverKind;
  setOpenPopover: React.Dispatch<React.SetStateAction<NotePopoverKind>>;
  focusSheetTitle: () => void;
  editor: NoteEditorModeState;
  save: NoteSaveActionsState;
  exportActions: NoteExportActionsState;
  headerActions: NoteHeaderActionsState;
  ai: NoteAiActionsState;
  rightDrawer: NoteLayoutState['rightDrawer'];
  setRightDrawer: NoteLayoutState['setRightDrawer'];
  outlineLength: number;
  onToggleZenMode: () => void;
}

export const NoteToolbar: React.FC<NoteToolbarProps> = ({
  popoverRootRef,
  doc,
  readOnly,
  folders,
  workspaceName,
  allLabels,
  displayTitle,
  charCount,
  currentFolderTrail,
  activeBranch,
  entitlements,
  guardProFeature,
  openPopover,
  setOpenPopover,
  focusSheetTitle,
  editor,
  save,
  exportActions,
  headerActions,
  ai,
  rightDrawer,
  setRightDrawer,
  outlineLength,
  onToggleZenMode,
}) => (
  <div
    ref={popoverRootRef}
    data-testid="note-toolbar"
    className="ui-frosted-bar relative z-40 flex h-11 shrink-0 items-center justify-between gap-3 border-b border-[color-mix(in_srgb,var(--color-border)_50%,transparent)] px-4 text-xs"
  >
    <NoteToolbarLeft
      doc={doc}
      readOnly={readOnly}
      folders={folders}
      workspaceName={workspaceName}
      allLabels={allLabels}
      displayTitle={displayTitle}
      charCount={charCount}
      currentFolderTrail={currentFolderTrail}
      activeBranch={activeBranch}
      entitlements={entitlements}
      guardProFeature={guardProFeature}
      openPopover={openPopover}
      setOpenPopover={setOpenPopover}
      focusSheetTitle={focusSheetTitle}
      save={save}
    />
    <NoteToolbarActions
      doc={doc}
      editor={editor}
      save={save}
      exportActions={exportActions}
      headerActions={headerActions}
      ai={ai}
      openPopover={openPopover}
      setOpenPopover={setOpenPopover}
      readOnly={readOnly}
      rightDrawer={rightDrawer}
      setRightDrawer={setRightDrawer}
      outlineLength={outlineLength}
      onToggleZenMode={onToggleZenMode}
    />
  </div>
);
