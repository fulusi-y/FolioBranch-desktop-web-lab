import React from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { RichMarkdownEditor } from '../../../components/ui/RichMarkdownEditor';
import {
  labelColorClass,
  shouldSuggestPromote,
} from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import { MemoDialogHistory } from './MemoDialogHistory';
import type { MemoDialogState } from './useMemoDialog';

interface MemoDialogBodyProps {
  dialog: MemoDialogState;
}

export const MemoDialogBody: React.FC<MemoDialogBodyProps> = ({ dialog }) => {
  const {
    doc,
    readOnly,
    showHistory,
    handleExplicitSave,
    handlePromote,
  } = dialog;
  return (
<div className="flex-1 overflow-y-auto px-5 py-4">
  {doc.loading ? (
    <div className="space-y-2 py-6">
      <div className="h-4 w-2/3 animate-pulse rounded bg-[var(--color-border)]" />
      <div className="h-4 w-full animate-pulse rounded bg-[var(--color-border)]" />
    </div>
  ) : (
    <RichMarkdownEditor
      value={doc.content}
      onChange={readOnly ? () => {} : doc.setContentValue}
      onSubmitRequest={readOnly ? undefined : () => handleExplicitSave(true)}
      compact
      autoFocus={!readOnly}
      editable={!readOnly}
      surfaceColor={doc.color}
      placeholder={
        readOnly
          ? '示例小记为只读内容。'
          : '编辑小记内容，键入 / 插入待办或引用，@ 引用笔记，⌘S 保存提交…'
      }
    />
  )}

  {/* Labels */}
  {doc.labelNames.length > 0 ? (
    <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs">
      {doc.labelNames.map((name) => (
        <button
          key={name}
          type="button"
          disabled={readOnly}
          onClick={() => {
            if (!readOnly) doc.updateLabels(doc.labelNames.filter((n) => n !== name));
          }}
          className={cn(
            'inline-flex items-center gap-0.5 font-medium',
            !readOnly && 'hover:opacity-75',
            readOnly && 'cursor-default',
            labelColorClass(name)
          )}
        >
          <span>#{name}</span>
          {!readOnly ? <X className="h-3 w-3 opacity-60" /> : null}
        </button>
      ))}
    </div>
  ) : null}

  {/* Promote prompt for long memos */}
  {!readOnly && shouldSuggestPromote(doc.content) ? (
    <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-[color-mix(in_srgb,var(--color-highlight)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-highlight)_5%,transparent)] px-3.5 py-2 text-xs text-[var(--color-highlight-strong)]">
      <span>这条小记已经很有深度了，可升级为笔记（保留全部提交历史）。</span>
      <button
        type="button"
        onClick={handlePromote}
        className="inline-flex items-center gap-1 font-medium text-[var(--color-accent-strong)] hover:underline whitespace-nowrap"
      >
        <span>升级为笔记</span>
        <ArrowUpRight className="h-3.5 w-3.5" />
      </button>
    </div>
  ) : null}

  {/* Compact History Drawer */}
          {showHistory && doc.detail ? (
            <MemoDialogHistory
              detail={doc.detail}
              readOnly={readOnly}
              onRestore={(commitId, hash) => void doc.restoreCommit(commitId, hash)}
            />
          ) : null}
        </div>
  );
};
