import React from 'react';
import { Eye, Lock, Save } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { DocumentReadOnlyNotice } from '../../DocumentReadOnlyBanner';
import { cn } from '../../../../lib/utils';
import type { NoteDocumentState, WritingMode, WritingModeOption } from '../noteWorkspaceTypes';

export const ZenReadOnlyPill: React.FC<{
  readOnly: boolean;
  readOnlyNotice?: DocumentReadOnlyNotice;
}> = ({ readOnly, readOnlyNotice }) =>
  readOnly ? (
    <span
      data-testid="document-readonly-compact"
      title={readOnlyNotice?.description ?? '当前文档处于只读模式，无法编辑'}
      className="inline-flex h-6 shrink-0 items-center gap-1 rounded-md bg-[var(--color-info-soft)] px-1.5 text-2xs font-semibold text-[var(--color-info)]"
    >
      <Lock className="h-3 w-3" />
      <span>只读</span>
    </span>
  ) : null;

interface ZenTriggerButtonProps {
  doc: NoteDocumentState;
  zenModeLabel: string;
  ZenModeIcon: LucideIcon;
  zenBarExpanded: boolean;
  setZenBarFocused: (focused: boolean) => void;
}

export const ZenTriggerButton: React.FC<ZenTriggerButtonProps> = ({
  doc,
  zenModeLabel,
  ZenModeIcon,
  zenBarExpanded,
  setZenBarFocused,
}) => (
  <button
    type="button"
    aria-expanded={zenBarExpanded}
    aria-label={`专注工具条：${zenModeLabel}${doc.isDirty ? '，未保存' : ''}`}
    title={`${zenModeLabel}${doc.isDirty ? ' · 未保存' : ''}`}
    onClick={() => setZenBarFocused(true)}
    className={cn(
      'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-subtle)]',
      zenBarExpanded ? 'px-1.5' : 'px-2'
    )}
  >
    <ZenModeIcon className="h-3.5 w-3.5 text-[var(--color-accent)]" />
    {!zenBarExpanded ? (
      <>
        <span>{zenModeLabel}</span>
        {doc.isDirty ? (
          <span className="inline-flex items-center gap-1 text-[var(--color-highlight-strong)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-highlight)]" />
            未保存
          </span>
        ) : null}
      </>
    ) : doc.isDirty ? (
      <span
        className="h-1.5 w-1.5 rounded-full bg-[var(--color-highlight)]"
        aria-hidden="true"
      />
    ) : null}
  </button>
);

interface ZenExpandedControlsProps {
  doc: NoteDocumentState;
  writingModes: WritingModeOption[];
  activeWritingMode: WritingMode | null;
  selectWritingMode: (mode: WritingMode) => void;
  canPreviewNotes: boolean;
  toggleReadingMode: () => void;
  editorId: string;
  executeQuickSave: () => Promise<void>;
}

export const ZenExpandedControls: React.FC<ZenExpandedControlsProps> = ({
  doc,
  writingModes,
  activeWritingMode,
  selectWritingMode,
  canPreviewNotes,
  toggleReadingMode,
  editorId,
  executeQuickSave,
}) => (
  <>
    {doc.isDirty ? (
      <>
        <button
          type="button"
          onClick={executeQuickSave}
          title="保存并提交至时间线 (⌘S)"
          className="inline-flex h-7 items-center gap-1 rounded-lg bg-[var(--color-accent)] px-2 font-medium text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-strong)]"
        >
          <Save className="h-3.5 w-3.5" />
          <span>保存</span>
          <kbd className="font-mono text-2xs opacity-75">⌘S</kbd>
        </button>
        <span className="mx-0.5 h-4 w-px bg-[var(--color-border)]" aria-hidden="true" />
      </>
    ) : null}

    <div
      role="group"
      aria-label="切换写作视图"
      className="flex items-center rounded-lg bg-[var(--color-bg-subtle)] p-0.5"
    >
      {writingModes.map((mode) => {
        const Icon = mode.icon;
        const current = activeWritingMode === mode.id;
        return (
          <button
            key={mode.id}
            type="button"
            onClick={() => selectWritingMode(mode.id)}
            title={mode.title}
            aria-label={mode.label}
            aria-pressed={current}
            className={cn(
              'inline-flex h-7 items-center gap-1 rounded-md px-1.5 font-medium transition-colors',
              current
                ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow-xs'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{mode.label}</span>
          </button>
        );
      })}
    </div>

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
          'inline-flex h-7 items-center gap-1 rounded-lg px-1.5 font-medium transition-colors',
          editorId === 'preview'
            ? 'bg-[var(--color-surface-subtle)] text-[var(--color-text)] shadow-xs'
            : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]'
        )}
      >
        <Eye className="h-3.5 w-3.5" />
        <span>{editorId === 'preview' ? '退出阅读' : '阅读'}</span>
      </button>
    ) : null}
  </>
);
