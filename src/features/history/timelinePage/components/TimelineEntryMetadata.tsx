import React from 'react';
import { Folder, GitBranch } from 'lucide-react';
import { labelColorClass, type TimelineEntryDTO } from '../../../../lib/gitkeep';
import { cn } from '../../../../lib/utils';

interface TimelineEntryMetadataProps {
  item: TimelineEntryDTO;
  isCommit: boolean;
}

export const TimelineEntryMetadata: React.FC<TimelineEntryMetadataProps> = ({
  item,
  isCommit,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-x-1.5 text-2xs text-[var(--color-text-faint)]">
      {isCommit ? (
        <span>{item.noteType === 'memo' ? '小记' : '笔记'}</span>
      ) : (
        <span>工作区结构</span>
      )}

      {item.folderPath ? (
        <>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 max-w-[220px] truncate">
            <Folder className="h-3 w-3 shrink-0 opacity-75" />
            <span className="truncate">{item.folderPath}</span>
          </span>
        </>
      ) : isCommit && item.noteType === 'note' ? (
        <>
          <span aria-hidden="true">·</span>
          <span>根目录</span>
        </>
      ) : null}

      {isCommit && item.branchName && item.branchName !== 'main' ? (
        <>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-0.5 font-mono text-2xs">
            <GitBranch className="h-3 w-3" />
            <span>{item.branchName}</span>
          </span>
        </>
      ) : null}

      {isCommit && item.noteLabels && item.noteLabels.length > 0 ? (
        <>
          <span aria-hidden="true">·</span>
          <span className="inline-flex flex-wrap items-center gap-1.5">
            {item.noteLabels.slice(0, 3).map((lb) => (
              <span key={lb} className={cn('font-medium', labelColorClass(lb))}>
                #{lb}
              </span>
            ))}
            {item.noteLabels.length > 3 ? (
              <span className="tabular-nums">+{item.noteLabels.length - 3}</span>
            ) : null}
          </span>
        </>
      ) : null}

      {isCommit && item.noteDeleted ? (
        <>
          <span aria-hidden="true">·</span>
          <span className="text-[color-mix(in_srgb,var(--color-danger)_80%,transparent)] dark:text-[color-mix(in_srgb,var(--color-danger)_80%,transparent)]">已在回收站</span>
        </>
      ) : null}
    </div>
  );
};
