import React from 'react';
import { X } from 'lucide-react';
import { labelColorClass } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import type { MemoComposerState } from './useMemoComposer';

interface MemoComposerLabelsProps {
  composer: MemoComposerState;
}

export const MemoComposerLabels: React.FC<MemoComposerLabelsProps> = ({ composer }) => {
  const {
    selectedLabelNames,
    setSelectedLabelNames,
    isDialog,
    editorial,
  } = composer;

  if (selectedLabelNames.length === 0) return null;

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-2.5 pb-2 text-xs',
        isDialog ? 'px-5' : 'px-4',
        editorial && !isDialog && 'px-0'
      )}
    >
      {selectedLabelNames.map((name) => (
        <button
          key={name}
          type="button"
          onClick={() => setSelectedLabelNames((prev) => prev.filter((n) => n !== name))}
          className={cn(
            'inline-flex items-center gap-0.5 font-medium hover:opacity-75 transition-opacity',
            labelColorClass(name)
          )}
          title="点击移除标签"
        >
          <span>#{name}</span>
          <X className="h-3 w-3 opacity-60" />
        </button>
      ))}
    </div>
  );
};
