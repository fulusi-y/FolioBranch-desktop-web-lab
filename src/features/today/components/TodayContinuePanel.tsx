import React from 'react';
import { FileText, Hash, Pin, StickyNote } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import type { MainNavView } from '../../../hooks/usePrefs';
import {
  labelColorClass,
  timeAgo,
  type LabelDTO,
  type NoteListItemDTO,
} from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';

interface TodayContinuePanelProps {
  recentMemos: NoteListItemDTO[];
  recentNotes: NoteListItemDTO[];
  labels: LabelDTO[];
  isLaunchpad: boolean;
  onOpenMemo: (note: NoteListItemDTO) => void;
  onOpenNote: (noteId: string, openTimeline?: boolean) => void;
  onOpenSpace: (space: MainNavView) => void;
  onOpenLabel?: (label: LabelDTO) => void;
}

export const TodayContinuePanel: React.FC<TodayContinuePanelProps> = ({
  recentMemos,
  recentNotes,
  labels,
  isLaunchpad,
  onOpenMemo,
  onOpenNote,
  onOpenSpace,
  onOpenLabel,
}) => {
  return (
    <section className="lg:col-span-5 space-y-4">
      <div className="flex items-baseline gap-2">
        <h2 className="text-sm font-semibold text-[var(--color-text)]">最近编辑</h2>
        <span className="text-2xs text-[var(--color-text-faint)]">接着写</span>
      </div>

      <div className="space-y-4">
        <Card>
          <div className="mb-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-highlight-strong)]">
              <StickyNote className="h-3.5 w-3.5" />
              <span>小记</span>
            </span>
            <button
              type="button"
              onClick={() => onOpenSpace('memo')}
              className="text-xs text-[var(--color-text-faint)] hover:text-[var(--color-text)]"
            >
              全部
            </button>
          </div>

          {recentMemos.length === 0 ? (
            <p className="py-3 text-xs text-[var(--color-text-faint)]">暂无小记</p>
          ) : (
            <div className="divide-y divide-[var(--color-surface-subtle)]">
              {recentMemos.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onOpenMemo(m)}
                  className="flex w-full items-center justify-between gap-2.5 py-2.5 text-left transition-colors hover:text-[var(--color-highlight-strong)] dark:hover:text-[var(--color-highlight)]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <StickyNote className="h-3.5 w-3.5 shrink-0 text-[color-mix(in_srgb,var(--color-highlight)_80%,transparent)]" />
                    <span className="truncate text-xs text-[var(--color-text)]">
                      {m.displayTitle}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5 text-2xs text-[var(--color-text-faint)] tabular-nums">
                    {m.pinned ? <Pin className="h-3 w-3 text-[var(--color-highlight)]" /> : null}
                    <span>{timeAgo(m.updatedAt)}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-accent-strong)]">
              <FileText className="h-3.5 w-3.5" />
              <span>笔记</span>
            </span>
            {isLaunchpad ? (
              <button
                type="button"
                onClick={() => onOpenSpace('notes')}
                className="text-xs text-[var(--color-text-faint)] hover:text-[var(--color-text)]"
              >
                全部
              </button>
            ) : null}
          </div>

          {recentNotes.length === 0 ? (
            <p className="py-3 text-xs text-[var(--color-text-faint)]">暂无笔记</p>
          ) : (
            <div className="divide-y divide-[var(--color-surface-subtle)]">
              {recentNotes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onOpenNote(n.id)}
                  className="flex w-full items-center justify-between gap-2.5 py-2.5 text-left transition-colors hover:text-[var(--color-accent-strong)] dark:hover:text-[var(--color-accent)]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <FileText className="h-3.5 w-3.5 shrink-0 text-[color-mix(in_srgb,var(--color-accent)_80%,transparent)] dark:text-[color-mix(in_srgb,var(--color-accent)_80%,transparent)]" />
                    <span className="truncate text-xs text-[var(--color-text)]">
                      {n.displayTitle}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5 text-2xs text-[var(--color-text-faint)] tabular-nums">
                    {n.pinned ? <Pin className="h-3 w-3 text-[var(--color-accent)]" /> : null}
                    <span>{timeAgo(n.updatedAt)}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </Card>

        {labels.length > 0 ? (
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-info)]">
                <Hash className="h-3.5 w-3.5" />
                <span>标签管理</span>
                <span className="font-normal text-[var(--color-text-faint)] tabular-nums">{labels.length}</span>
              </span>
              <button
                type="button"
                onClick={() => onOpenSpace('labels')}
                className="text-xs text-[var(--color-text-faint)] hover:text-[var(--color-text)]"
              >
                管理标签
              </button>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1.5">
              {labels.slice(0, 14).map((lb) => (
                <button
                  key={lb.id}
                  type="button"
                  onClick={() => (onOpenLabel ? onOpenLabel(lb) : onOpenSpace('labels'))}
                  title={`在笔记或小记中筛选 #${lb.name}`}
                  className="group inline-flex items-baseline gap-1 text-xs transition-opacity hover:opacity-75"
                >
                  <span className={cn('font-medium', labelColorClass(lb.name))}>#{lb.name}</span>
                  <span className="text-2xs text-[var(--color-text-faint)] tabular-nums">{lb.noteCount}</span>
                </button>
              ))}
            </div>
          </Card>
        ) : null}
      </div>
    </section>
  );
};
