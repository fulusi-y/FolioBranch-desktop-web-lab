import React from 'react';
import { cn } from '../../lib/utils';
import { AIProposalDialog } from '../ai/AIProposalDialog';
import { DocumentReadOnlyBanner } from './DocumentReadOnlyBanner';
import { NoteEditorCanvas } from './workspace/components/NoteEditorCanvas';
import { NoteInfoModal } from './workspace/components/NoteInfoModal';
import { NoteOutlinePanel } from './workspace/components/NoteOutlinePanel';
import { NoteTimelineDrawer } from './workspace/components/NoteTimelineDrawer';
import { NoteToolbar } from './workspace/components/NoteToolbar';
import { ZenFloatingChrome } from './workspace/components/ZenFloatingChrome';
import { ZenToolbar } from './workspace/components/ZenToolbar';
import type { NoteWorkspaceProps } from './workspace/noteWorkspaceTypes';
import { useNoteWorkspace } from './workspace/useNoteWorkspace';

export const NoteWorkspace: React.FC<NoteWorkspaceProps> = (props) => {
  const {
    folders,
    allLabels,
    workspaceName,
    readOnly = false,
    readOnlyNotice,
    active,
    zenMode,
    onToggleZenMode,
  } = props;
  const workspace = useNoteWorkspace(props);
  const {
    entitlements,
    guardProFeature,
    openPopover,
    setOpenPopover,
    popoverRootRef,
    doc,
    editor,
    outline,
    layout,
    titleInputRef,
    save,
    headerActions,
    exportActions,
    ai,
    focusSheetTitle,
    insertSnippet,
    jumpToHeading,
    colorDef,
    paperCard,
    currentFolderTrail,
    activeBranch,
    charCount,
    lineCount,
    readMins,
    displayTitle,
    showSheetTitle,
    isWideCanvas,
  } = workspace;

  return (
    <div
      ref={layout.rootRef}
      className={cn(
        'relative flex h-full w-full overflow-hidden bg-transparent transition-colors',
        !active && 'hidden'
      )}
    >
      {/* Main Vertical Column: Non-Overlapping Slim Bar + Scrollable Paper Manuscript */}
      <div className="flex min-w-0 flex-1 flex-col h-full overflow-hidden">
        {!zenMode ? (
          <NoteToolbar
            popoverRootRef={popoverRootRef}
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
            editor={editor}
            save={save}
            exportActions={exportActions}
            headerActions={headerActions}
            ai={ai}
            rightDrawer={layout.rightDrawer}
            setRightDrawer={layout.setRightDrawer}
            outlineLength={outline.length}
            onToggleZenMode={onToggleZenMode}
          />
        ) : (
          <ZenToolbar
            doc={doc}
            readOnly={readOnly}
            readOnlyNotice={readOnlyNotice}
            editor={editor}
            save={save}
            layout={layout}
            outlineLength={outline.length}
            onToggleZenMode={onToggleZenMode}
          />
        )}

        {!zenMode && readOnly ? <DocumentReadOnlyBanner notice={readOnlyNotice} /> : null}

        <NoteEditorCanvas
          doc={doc}
          readOnly={readOnly}
          openPopover={openPopover}
          showSheetTitle={showSheetTitle}
          isWideCanvas={isWideCanvas}
          paperCard={paperCard}
          colorDef={colorDef}
          editorCanvasRef={layout.editorCanvasRef}
          sheetRef={layout.sheetRef}
          titleInputRef={titleInputRef}
          titleReadOnly={editor.titleReadOnly}
          displayTitle={displayTitle}
          textareaRef={editor.textareaRef}
          triggerSavePrompt={save.triggerSavePrompt}
          handleSelectEditor={editor.handleSelectEditor}
          EditorComponent={editor.EditorComponent}
          activeEditorDef={editor.activeEditorDef}
          splitPreview={editor.splitPreview}
          insertSnippet={insertSnippet}
          handleSelectSourceLayout={editor.handleSelectSourceLayout}
        />
      </div>

      <ZenFloatingChrome
        zenMode={zenMode}
        zenWideLayout={layout.zenWideLayout}
        onToggleZenMode={onToggleZenMode}
        rightDrawer={layout.rightDrawer}
        setRightDrawer={layout.setRightDrawer}
        outlineToggleLeft={layout.outlineToggleLeft}
        outlinePanelTop={layout.outlinePanelTop}
        outlineLength={outline.length}
      />

      <NoteTimelineDrawer
        doc={doc}
        readOnly={readOnly}
        rightDrawer={layout.rightDrawer}
        isWideViewport={layout.isWideViewport}
        zenMode={zenMode}
        setRightDrawer={layout.setRightDrawer}
      />

      <NoteOutlinePanel
        rightDrawer={layout.rightDrawer}
        setRightDrawer={layout.setRightDrawer}
        zenMode={zenMode}
        zenWideLayout={layout.zenWideLayout}
        outlineDock={layout.outlineDock}
        outlinePanelLeft={layout.outlinePanelLeft}
        outlinePanelTop={layout.outlinePanelTop}
        outline={outline}
        jumpToOutlineHeading={jumpToHeading}
        charCount={charCount}
        lineCount={lineCount}
        readMins={readMins}
      />

      <NoteInfoModal
        openPopover={openPopover}
        setOpenPopover={setOpenPopover}
        doc={doc}
        readOnly={readOnly}
        allLabels={allLabels}
        headerDraft={headerActions.headerDraft}
        setHeaderDraft={headerActions.setHeaderDraft}
        savingHeader={headerActions.savingHeader}
        savePageHeader={headerActions.savePageHeader}
        activeBranch={activeBranch}
        charCount={charCount}
        lineCount={lineCount}
      />

      {ai.aiProposal ? (
        <AIProposalDialog
          proposal={ai.aiProposal}
          onCancel={ai.cancelAIProposal}
          onApply={ai.applyAIProposal}
        />
      ) : null}
    </div>
  );
};
