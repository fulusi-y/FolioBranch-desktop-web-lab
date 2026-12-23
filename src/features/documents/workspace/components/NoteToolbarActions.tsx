import React from 'react';
import { Clock, Eye, Info, ListTree, Maximize2 } from 'lucide-react';
import { noteColorOf } from '../../../../lib/gitkeep';
import { cn } from '../../../../lib/utils';
import type { NoteDocumentState, NotePopoverKind } from '../noteWorkspaceTypes';
import type { NoteAiActionsState } from '../useNoteAiActions';
import type { NoteEditorModeState } from '../useNoteEditorMode';
import type { NoteExportActionsState } from '../useNoteExportActions';
import type { NoteHeaderActionsState } from '../useNoteHeaderActions';
import type { NoteLayoutState } from '../useNoteLayout';
import type { NoteSaveActionsState } from '../useNoteSaveActions';
import { NoteAiMenu } from './NoteAiMenu';
import { NoteMoreMenu } from './NoteMoreMenu';
import { SaveSplitButton } from './SaveSplitButton';

interface NoteToolbarActionsProps {
  doc: NoteDocumentState;
  editor: NoteEditorModeState;
  save: NoteSaveActionsState;
  exportActions: NoteExportActionsState;
  headerActions: NoteHeaderActionsState;
  ai: NoteAiActionsState;
  openPopover: NotePopoverKind;
  setOpenPopover: React.Dispatch<React.SetStateAction<NotePopoverKind>>;
  readOnly: boolean;
  rightDrawer: NoteLayoutState['rightDrawer'];
  setRightDrawer: NoteLayoutState['setRightDrawer'];
  outlineLength: number;
  onToggleZenMode: () => void;
}

export const NoteToolbarActions: React.FC<NoteToolbarActionsProps> = ({
  doc,
  editor,
  save,
  exportActions,
  headerActions,
  ai,
  openPopover,
  setOpenPopover,
  readOnly,
  rightDrawer,
  setRightDrawer,
  outlineLength,
  onToggleZenMode,
}) => {
  const {
    writingModes,
    activeWritingMode,
    selectWritingMode,
    activeEditorDef,
    editorId,
    canPreviewNotes,
    toggleReadingMode,
  } = editor;
  const { openInfoPopover } = headerActions;
  const { aiActions, runAIAction } = ai;
  const colorDef = noteColorOf(doc.color);

  return (
    <div className="flex shrink-0 items-center gap-1">
      {/* Writing view switch: document / source / split / preview */}
      <div
        className="flex shrink-0 items-center gap-0.5 rounded-lg bg-[color-mix(in_srgb,var(--color-text)_4.5%,transparent)] p-0.5 ring-1 ring-[color-mix(in_srgb,var(--color-border)_52%,transparent)]"
        role="group"
        aria-label="切换写作视图"
        title={`当前：${activeEditorDef.label}。切换写作视图`}
      >
        {writingModes.map((mode) => {
          const Icon = mode.icon;
          const current = activeWritingMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => selectWritingMode(mode.id)}
              className={cn(
                'flex h-6 items-center gap-1 rounded-md px-2 text-2xs font-medium transition-all duration-150 whitespace-nowrap',
                current
                  ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow-2xs ring-1 ring-[color-mix(in_srgb,var(--color-border)_55%,transparent)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
              )}
              title={mode.title}
              aria-label={mode.label}
              aria-pressed={current}
            >
              <Icon className="h-3 w-3" />
              <span className="hidden md:inline">{mode.label}</span>
            </button>
          );
        })}
      </div>
      {!readOnly ? (
        <span className="mx-0.5 h-3.5 w-px bg-[color-mix(in_srgb,var(--color-border)_55%,transparent)]" aria-hidden="true" />
      ) : null}

      {!readOnly ? (
        <SaveSplitButton
          doc={doc}
          save={save}
          openPopover={openPopover}
          setOpenPopover={setOpenPopover}
        />
      ) : null}
      {/* Version Timeline Toggle */}
      <button
        type="button"
        disabled={!doc.boundId}
        onClick={() => setRightDrawer((cur) => (cur === 'timeline' ? 'none' : 'timeline'))}
        className={cn(
          'flex h-7 shrink-0 items-center gap-1 rounded-lg px-2 transition-colors disabled:opacity-40',
          rightDrawer === 'timeline'
            ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] font-medium'
            : 'text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)]'
        )}
        title="版本历史与 Diff"
        aria-label="版本历史与 Diff"
      >
        <Clock className="h-3.5 w-3.5" />
        {doc.detail ? <span className="hidden md:inline tabular-nums text-2xs">{doc.detail.commits.length}</span> : null}
      </button>

      {/* Live Outline Toggle */}
      <button
        type="button"
        onClick={() => setRightDrawer((cur) => (cur === 'outline' ? 'none' : 'outline'))}
        className={cn(
          'flex h-7 shrink-0 items-center gap-1 rounded-lg px-2 text-2xs font-medium transition-colors',
          rightDrawer === 'outline'
            ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]'
            : 'text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)]'
        )}
        aria-label="文档大纲"
        aria-expanded={rightDrawer === 'outline'}
        aria-controls="note-outline-rail"
        title="文档大纲"
      >
        <ListTree className="h-3.5 w-3.5" />
        <span className="hidden lg:inline">大纲</span>
        {outlineLength > 0 ? (
          <span className="text-2xs tabular-nums text-[var(--color-text-muted)]">
            {outlineLength}
          </span>
        ) : null}
      </button>

      <span
        className="mx-0.5 h-3.5 w-px bg-[color-mix(in_srgb,var(--color-border)_55%,transparent)]"
        aria-hidden="true"
      />

      <NoteAiMenu
        doc={doc}
        readOnly={readOnly}
        aiActions={aiActions}
        runAIAction={runAIAction}
        openPopover={openPopover}
        setOpenPopover={setOpenPopover}
      />
      {/* Info Modal */}
      <button
        type="button"
        onClick={openInfoPopover}
        className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)]"
        title="文档信息 · 纸张边缘色"
        aria-label="文档信息"
      >
        <Info className="h-3.5 w-3.5" />
        {doc.color !== 'default' ? (
          <span
            aria-hidden="true"
            data-testid="note-color-dot"
            className={cn(
              'absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full ring-1 ring-[var(--color-bg)]',
              colorDef.edge
            )}
          />
        ) : null}
      </button>

      <NoteMoreMenu
        doc={doc}
        readOnly={readOnly}
        openPopover={openPopover}
        setOpenPopover={setOpenPopover}
        exportActions={exportActions}
        save={save}
      />
      <span
        className="mx-0.5 h-3.5 w-px bg-[color-mix(in_srgb,var(--color-border)_55%,transparent)]"
        aria-hidden="true"
      />
      {canPreviewNotes ? (
        <button
          type="button"
          onClick={toggleReadingMode}
          aria-pressed={editorId === 'preview'}
          aria-label={editorId === 'preview' ? '退出阅读模式' : '阅读模式'}
          title={
            editorId === 'preview'
              ? '退出阅读模式，回到编辑视图'
              : '阅读模式：只读预览当前文档'
          }
          className={cn(
            'inline-flex h-7 shrink-0 items-center gap-1 rounded-lg px-2 text-2xs font-medium transition-colors',
            editorId === 'preview'
              ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow-2xs ring-1 ring-[color-mix(in_srgb,var(--color-border)_55%,transparent)]'
              : 'text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)]'
          )}
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden 2xl:inline">
            {editorId === 'preview' ? '退出阅读' : '阅读'}
          </span>
        </button>
      ) : null}
      <button
        type="button"
        onClick={onToggleZenMode}
        className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg px-2 text-2xs font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)]"
        title="专注模式：隐藏界面 chrome (⌘.)"
        aria-label="专注写作模式"
      >
        <Maximize2 className="h-3.5 w-3.5" />
        <span className="hidden 2xl:inline">专注</span>
      </button>
    </div>
  );
};
