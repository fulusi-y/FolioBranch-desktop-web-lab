import React from 'react';
import { Send } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import {
  ColorPickerPopover,
  LabelPickerPopover,
} from '../../../components/ui/DocumentControls';
import type { LabelDTO } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import type { MemoComposerState } from './useMemoComposer';

interface MemoComposerFooterProps {
  composer: MemoComposerState;
  labels: LabelDTO[];
}

export const MemoComposerFooter: React.FC<MemoComposerFooterProps> = ({
  composer,
  labels,
}) => {
  const {
    color,
    setColor,
    selectedLabelNames,
    setSelectedLabelNames,
    rawValue,
    submitting,
    handleSubmit,
    isDialog,
    editorial,
    colorDef,
  } = composer;

  return (
    <div
      className={cn(
        'relative flex items-center justify-between gap-2 border-t',
        isDialog ? 'border-[var(--color-border)] px-4 py-2.5' : 'px-3 py-2',
        !isDialog && colorDef.popoverDivider,
        editorial && !isDialog && 'border-[var(--color-border)] px-0'
      )}
    >
      <div className="flex items-center gap-1">
        <ColorPickerPopover value={color} onChange={setColor} placement="top-left" showDot />

        <LabelPickerPopover
          selectedNames={selectedLabelNames}
          allLabels={labels}
          onChange={setSelectedLabelNames}
          placement="top-left"
          showText
        />
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className="hidden shrink-0 whitespace-nowrap font-mono text-2xs text-[var(--color-text-faint)] sm:inline"
        >
          / 插入 · @ 引用
        </span>
        <Button
          variant="primary"
          size="md"
          disabled={submitting || !rawValue.trim()}
          onClick={handleSubmit}
          icon={<Send className="h-3.5 w-3.5" />}
        >
          {submitting ? '捕捉中…' : '捕捉'}
        </Button>
      </div>
    </div>
  );
};
