import React from 'react';
import { MemoPage } from '../../pages/MemoPage';
import { NotesPage } from '../../pages/NotesPage';
import { LabelsPage } from '../../pages/LabelsPage';
import { SettingsPage } from '../../pages/SettingsPage';
import { TimelinePage } from '../../pages/TimelinePage';
import { TodayPage } from '../../pages/TodayPage';
import { TrashPage } from '../../pages/TrashPage';
import { NoteWorkspace } from '../documents/NoteWorkspace';
import { StudioEmptyState } from '../documents/StudioEmptyState';
import type { AppShellState } from './useAppShell';

interface AppWorkspaceViewsProps {
  shell: AppShellState;
}

export const AppWorkspaceViews: React.FC<AppWorkspaceViewsProps> = ({ shell }) => {
  const { ws, caps, editableWorkspace, openWorkspaceSettings } = shell;

  return (
    <>
      {ws.layout.activeTab === 'today' ? (
        <TodayPage
          isLaunchpad={caps.todayIsLaunchpad}
          notes={ws.allNotes}
          labels={ws.labels}
          timeline={ws.timeline}
          memoCount={ws.memos.length}
          noteCount={ws.notes.length}
          onOpenMemo={(memo) => ws.setActiveMemoId(memo.id)}
          onOpenNote={ws.openNoteTab}
          onCreateDraftNote={() => ws.createDraftNoteTab(null)}
          onPromotedNote={(created) => ws.openNoteTab(created.id)}
          onOpenSpace={ws.selectSpace}
          onOpenLabel={ws.openLabelFilter}
          readOnly={ws.isSampleWorkspace}
        />
      ) : null}

      {ws.layout.activeTab === 'memo' ? (
        <MemoPage
          memos={ws.memos}
          archivedMemos={ws.archivedMemos}
          labels={ws.labels}
          presetLabelId={ws.memoLabelPreset}
          onClearPreset={() => ws.setMemoLabelPreset(null)}
          onOpenMemo={(memo) => ws.setActiveMemoId(memo.id)}
          onPromotedNote={(created) => ws.openNoteTab(created.id)}
          onTogglePin={ws.toggleNotePin}
          onToggleArchive={ws.toggleNoteArchive}
          onPromote={ws.promoteMemoItem}
          onDelete={ws.deleteNoteItem}
          onToggleChecklist={ws.toggleChecklistItem}
          readOnly={ws.isSampleWorkspace}
        />
      ) : null}

      {ws.layout.activeTab === 'notes' ? (
        caps.notesHasInlineFolders ? (
          <NotesPage
            showInlineFolderRail={caps.notesHasInlineFolders}
            notes={ws.notes}
            archivedNotes={ws.archivedOnlyNotes}
            labels={ws.labels}
            folders={ws.folders}
            rootNoteCount={ws.rootNoteCount}
            totalNoteCount={ws.totalNoteCount}
            trashCount={ws.trashCount}
            selectedFolderId={ws.layout.selectedFolderId}
            presetLabelId={ws.notesLabelPreset}
            onClearPreset={() => ws.setNotesLabelPreset(null)}
            displayMode={ws.layout.notesDisplayMode}
            displayModeExplicit={ws.layout.notesDisplayModeExplicit === true}
            onSelectFolder={ws.selectFolder}
            onChangeDisplayMode={(mode) =>
              ws.setLayout((prev) => ({
                ...prev,
                notesDisplayMode: mode,
                notesDisplayModeExplicit: true,
              }))
            }
            onOpenNote={ws.openNoteTab}
            onCreateDraftInFolder={ws.createDraftNoteTab}
            onDropNoteToFolder={ws.handleDropNoteToFolder}
            onOpenSpace={ws.selectSpace}
            onTogglePin={ws.toggleNotePin}
            onToggleArchive={ws.toggleNoteArchive}
            onDelete={ws.deleteNoteItem}
            readOnly={ws.isSampleWorkspace}
          />
        ) : (
          <StudioEmptyState
            notes={ws.notes}
            folders={ws.folders}
            sidebarCollapsed={ws.layout.sidebarCollapsed}
            onExpandSidebar={() => ws.setLayout((prev) => ({ ...prev, sidebarCollapsed: false }))}
            onCreateDraftNote={() => ws.createDraftNoteTab(null)}
            onOpenNote={ws.openNoteTab}
            onOpenCommandPalette={() => ws.setCommandOpen(true)}
          />
        )
      ) : null}

      {ws.layout.activeTab === 'labels' ? <LabelsPage labels={ws.labels} /> : null}

      {ws.layout.activeTab === 'timeline' ? (
        <TimelinePage
          entries={ws.timeline}
          onOpenNote={ws.openNoteTab}
          onOpenMemoById={(id) => ws.setActiveMemoId(id)}
        />
      ) : null}

      {ws.layout.activeTab === 'trash' ? <TrashPage /> : null}

      {ws.layout.activeTab === 'settings' ? (
        <SettingsPage
          section={ws.settingsSection}
          onChangeSection={ws.setSettingsSection}
          activeWorkspace={ws.activeWorkspace}
          workspaces={ws.workspaces}
          onSwitchWorkspace={ws.switchWorkspace}
          onCreateWorkspace={ws.createWorkspace}
          onResetDemo={ws.resetDemo}
          isNewUser={ws.isNewUser}
          onOpenWelcome={ws.openWelcome}
          onResetOnboarding={ws.resetOnboarding}
          labelCount={ws.labels.length}
          latestActivityAt={ws.timeline[0]?.createdAt ?? null}
          openCreatorRequest={shell.workspaceCreatorRequest}
          onCreatorRequestHandled={shell.resetWorkspaceCreatorRequest}
        />
      ) : null}

      {/* Keep open document workspaces mounted across tab switches to preserve drafts & undo state */}
      {ws.layout.extraTabs.map((tab) => (
        <NoteWorkspace
          key={tab.key}
          tabKey={tab.key}
          noteId={tab.noteId}
          initialFolderId={tab.folderId ?? null}
          initialOpenTimeline={tab.openTimeline}
          externalTitle={ws.externalTitles[tab.key]}
          active={ws.layout.activeTab === tab.key}
          zenMode={ws.effectiveZen}
          onToggleZenMode={() => ws.setZenMode((v) => !v)}
          folders={ws.folders}
          allLabels={ws.labels}
          workspaceName={ws.activeWorkspace?.name}
          readOnly={ws.isSampleWorkspace}
          readOnlyNotice={
            ws.isSampleWorkspace
              ? {
                  badge: '示例工作区',
                  description: '仅可阅读、复制与导出，不会保存修改。',
                  primaryAction: editableWorkspace
                    ? {
                        label: `切换到${editableWorkspace.name}`,
                        onClick: () => {
                          if (editableWorkspace) void ws.switchWorkspace(editableWorkspace.id);
                        },
                      }
                    : {
                        label: '工作区设置',
                        onClick: openWorkspaceSettings,
                      },
                }
              : undefined
          }
          onNoteBound={ws.handleNoteBound}
          onTitleSync={ws.handleTitleSync}
          onSaveState={ws.handleSaveState}
          onCloseTab={ws.closeDocTab}
        />
      ))}
    </>
  );
};
