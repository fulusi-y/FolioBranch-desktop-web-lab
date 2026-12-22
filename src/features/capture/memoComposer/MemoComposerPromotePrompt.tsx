import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { MemoComposerState } from './useMemoComposer';

interface MemoComposerPromotePromptProps {
  composer: MemoComposerState;
}

export const MemoComposerPromotePrompt: React.FC<MemoComposerPromotePromptProps> = ({
  composer,
}) => {
  const {
    suggestPromote,
    submitting,
    isDialog,
    editorial,
    handleCreateAsNote,
  } = composer;

  if (!suggestPromote) return null;

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 border-t border-[color-mix(in_srgb,var(--color-highlight)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-highlight)_5%,transparent)] py-2 text-xs text-[var(--color-highlight-strong)]',
        isDialog ? 'px-5' : 'px-4',
        editorial && !isDialog && 'px-0'
      )}
    >
      <span className="min-w-0">篇幅已较长，建议直接升级为笔记以便文件夹归档与多分支管理。</span>
      <button
        type="button"
        disabled={submitting}
        onClick={handleCreateAsNote}
        className="inline-flex items-center gap-1 font-medium text-[var(--color-accent-strong)] hover:underline whitespace-nowrap shrink-0"
      >
        <span>升级为笔记</span>
        <ArrowUpRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
