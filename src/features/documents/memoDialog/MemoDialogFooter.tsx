import React from 'react';
import {
  Archive,
  ArrowUpRight,
  Clock,
  Save,
  Trash2,
} from 'lucide-react';
import {
  ColorPickerPopover,
  LabelPickerPopover,
} from '../../../components/ui/DocumentControls';
import { noteColorOf } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import type { MemoDialogState } from './useMemoDialog';

interface MemoDialogFooterProps {
  dialog: MemoDialogState;
}

export const MemoDialogFooter: React.FC<MemoDialogFooterProps> = ({ dialog }) => {
  const {
    doc,
    readOnly,
    allLabels,
    showHistory,
    setShowHistory,
    handleClose,
    handleExplicitSave,
    handlePromote,
    handleDelete,
  } = dialog;
  const colorDef = noteColorOf(doc.color);
  return (
<div className={cn('relative flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5', colorDef.popoverDivider)}>
  <div className="flex items-center gap-1">
    {!readOnly ? (
      <>
        <ColorPickerPopover value={doc.color} onChange={doc.setColorValue} placement="top-left" />

        <LabelPickerPopover
          selectedNames={doc.labelNames}
          allLabels={allLabels}
          onChange={doc.updateLabels}
          placement="top-left"
        />
      </>
    ) : null}

    <button
      type="button"
      onClick={() => setShowHistory((v) => !v)}
      className={cn(
        'flex h-8 items-center gap-1 rounded-lg px-2 text-xs transition-colors hover:bg-[var(--color-surface-subtle)]',
        showHistory ? 'text-[var(--color-accent-strong)]' : 'text-[var(--color-text-muted)]'
      )}
      title="查看历史版本"
      aria-label="查看历史版本"
    >
      <Clock className="h-3.5 w-3.5" />
      <span className="tabular-nums">{doc.detail?.commits.length ?? 0}</span>
    </button>

    {!readOnly ? (
      <>
        <button
          type="button"
          onClick={handlePromote}
          className="flex h-8 items-center gap-1 rounded-lg px-2 text-xs text-[var(--color-accent-strong)] hover:bg-[var(--color-surface-subtle)] whitespace-nowrap"
          title="升级为笔记（保留仓库与历史）"
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
          <span>升级为笔记</span>
        </button>

        <button
          type="button"
          onClick={doc.toggleArchive}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
          title={doc.archived ? '取消归档' : '归档'}
          aria-label={doc.archived ? '取消归档' : '归档'}
        >
          <Archive className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={handleDelete}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)] hover:text-[var(--color-danger)]"
          title="移入回收站"
          aria-label="移入回收站"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </>
    ) : null}
  </div>

  <div className="flex items-center gap-2">
    {!readOnly && doc.isDirty ? (
      <button
        type="button"
        onClick={() => handleExplicitSave(true)}
        title="保存修改并提交版本记录 (⌘S)"
        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-3 text-xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)] whitespace-nowrap"
      >
        <Save className="h-3.5 w-3.5" />
        <span>保存</span>
      </button>
    ) : null}
    <button
      type="button"
      onClick={handleClose}
      title={doc.isDirty ? '暂不提交时间线，保留草稿并关闭' : '关闭弹窗'}
      className="h-8 rounded-lg px-3 text-xs font-medium text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] whitespace-nowrap"
    >
      {doc.isDirty ? '暂存关闭' : '关闭'}
    </button>
  </div>
</div>
  );
};
