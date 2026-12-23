import React from 'react';
import { MemoDialog } from '../documents/MemoDialog';
import { QuickCaptureDialog } from '../capture/QuickCaptureDialog';
import { CommandPalette } from '../layout/CommandPalette';
import type { AppShellState } from './useAppShell';

interface AppWorkspaceModalsProps {
  shell: AppShellState;
}

export const AppWorkspaceModals: React.FC<AppWorkspaceModalsProps> = ({ shell }) => {
  const { ws, openAccountSettings } = shell;

  return (
    <>
      {/* Modals */}
      <MemoDialog
        noteId={ws.activeMemoId}
        allLabels={ws.labels}
        readOnly={ws.isSampleWorkspace}
        onClose={() => ws.setActiveMemoId(null)}
        onPromoted={(created) => ws.openNoteTab(created.id)}
      />

      <QuickCaptureDialog
        open={ws.quickCaptureOpen}
        labels={ws.labels}
        onClose={() => ws.setQuickCaptureOpen(false)}
        onPromotedNote={(created) => ws.openNoteTab(created.id)}
      />

      <CommandPalette
        open={ws.commandOpen}
        notes={ws.allNotes}
        archivedNotes={ws.archivedNotes}
        labels={ws.labels}
        workspaces={ws.workspaces}
        activeWorkspaceId={ws.activeWorkspace?.id ?? null}
        onSwitchWorkspace={ws.switchWorkspace}
        onClose={() => ws.setCommandOpen(false)}
        onOpenNote={(id) => ws.openNoteTab(id)}
        onOpenMemo={(memo) => ws.setActiveMemoId(memo.id)}
        onOpenLabelFilter={ws.openLabelFilter}
        onCreateDraftNote={() => ws.createDraftNoteTab(null)}
        onOpenQuickCapture={ws.openQuickCapture}
        onSwitchSpace={ws.selectSpace}
        onOpenWelcome={ws.openWelcome}
        onOpenAccountSettings={openAccountSettings}
      />
    </>
  );
};
