import React from 'react';
import { ChevronDown, Folder } from 'lucide-react';
import { FolderPickerPopover } from '../../../../components/ui/FolderPickerPopover';
import { LabelPickerPopover } from '../../../../components/ui/DocumentControls';
import {
  labelColorClass,
  type EntitlementFeatureKey,
  type FolderDTO,
  type LabelDTO,
} from '../../../../lib/gitkeep';
import { cn } from '../../../../lib/utils';
import type {
  NoteBranch,
  NoteDocumentState,
  NotePopoverKind,
} from '../noteWorkspaceTypes';
import type { NoteSaveActionsState } from '../useNoteSaveActions';
import { BranchSwitcher } from './BranchSwitcher';
import { NoteSaveStatus } from './NoteSaveStatus';

interface NoteToolbarLeftProps {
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
  save: NoteSaveActionsState;
}

export const NoteToolbarLeft: React.FC<NoteToolbarLeftProps> = ({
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
  save,
}) => (
    <div className="flex min-w-0 flex-1 items-center gap-1">
      {/* Folder Location & Move Switcher */}
      {doc.kindProfile.canFolder ? (
        <div className="relative min-w-0 max-w-[132px] shrink">
          <button
            type="button"
            disabled={readOnly}
            onClick={() => {
              if (!readOnly) setOpenPopover(openPopover === 'folder' ? 'none' : 'folder');
            }}
            title={readOnly ? '示例工作区只读' : '当前所属文件夹（点击可移动归属）'}
            className="flex h-7 w-full min-w-0 items-center gap-1 rounded-lg px-2 text-[var(--color-text-muted)] transition-colors enabled:hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] enabled:hover:text-[var(--color-text)] disabled:cursor-default"
          >
            <Folder className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
            <span className="truncate">
              {currentFolderTrail.length > 0
                ? currentFolderTrail.map((f) => f.name).join(' / ')
                : '未归夹'}
            </span>
            {!readOnly ? <ChevronDown className="h-3 w-3 shrink-0 opacity-55" /> : null}
          </button>
          {!readOnly && openPopover === 'folder' ? (
            <FolderPickerPopover
              folders={folders}
              selectedFolderId={doc.folderId}
              workspaceName={workspaceName}
              onSelectFolder={save.handleFolderMove}
            />
          ) : null}
        </div>
      ) : null}

      {/* Breadcrumb Separator + Inline Editable Document Filename */}
      <span className="shrink-0 select-none text-[var(--color-border-strong)]" aria-hidden="true">/</span>
      <button
        type="button"
        onClick={focusSheetTitle}
        title={`${displayTitle} · 点击定位到标题`}
        className={cn(
          'h-7 min-w-[60px] max-w-[200px] flex-1 truncate rounded-lg px-1.5 text-left text-xs font-medium text-[var(--color-text)] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-border-strong)] 2xl:max-w-[260px]',
          readOnly
            ? 'cursor-default'
            : 'hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)]'
        )}
      >
        {displayTitle}
      </button>

      <BranchSwitcher
        doc={doc}
        readOnly={readOnly}
        openPopover={openPopover}
        setOpenPopover={setOpenPopover}
        activeBranch={activeBranch}
        entitlements={entitlements}
        guardProFeature={guardProFeature}
        save={save}
      />

      {/* Tags in Slim Workspace Bar: compact icon+count below 2xl, inline links on 2xl+ */}
      <div className="flex shrink-0 items-center gap-1.5">
        <span className="h-3.5 w-px shrink-0 bg-[color-mix(in_srgb,var(--color-border)_60%,transparent)]" aria-hidden="true" />
        {!readOnly ? (
          <LabelPickerPopover
            selectedNames={doc.labelNames}
            allLabels={allLabels}
            onChange={doc.updateLabels}
            placement="bottom-left"
            showText={doc.labelNames.length === 0}
            count={doc.labelNames.length}
          />
        ) : null}
        {doc.labelNames.length > 0 ? (
          <div className="hidden 2xl:flex max-w-[180px] items-center gap-2 overflow-hidden">
            {doc.labelNames.slice(0, 2).map((name) => (
              <button
                key={name}
                type="button"
                disabled={readOnly}
                onClick={() => {
                  if (!readOnly) doc.updateLabels(doc.labelNames.filter((n) => n !== name));
                }}
                className={cn(
                  'max-w-[78px] truncate whitespace-nowrap text-2xs font-medium transition-opacity',
                  !readOnly && 'hover:opacity-70',
                  readOnly && 'cursor-default',
                  labelColorClass(name)
                )}
                title={readOnly ? `#${name}` : `点击移除标签 #${name}`}
              >
                #{name}
              </button>
            ))}
            {doc.labelNames.length > 2 ? (
              <span className="shrink-0 text-2xs text-[var(--color-text-faint)] tabular-nums">
                +{doc.labelNames.length - 2}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      <NoteSaveStatus
        doc={doc}
        charCount={charCount}
        openPopover={openPopover}
        setOpenPopover={setOpenPopover}
        executeDiscard={save.executeDiscard}
      />
    </div>
  );
