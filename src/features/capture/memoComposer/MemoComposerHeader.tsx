import React from 'react';
import { X } from 'lucide-react';
import { Tabs } from '../../../components/ui/Tabs';
import { cn } from '../../../lib/utils';
import type { MemoComposerState } from './useMemoComposer';

interface MemoComposerHeaderProps {
  composer: MemoComposerState;
  onRequestClose?: () => void;
}

export const MemoComposerHeader: React.FC<MemoComposerHeaderProps> = ({
  composer,
  onRequestClose,
}) => {
  const {
    isDialog,
    editorial,
    colorDef,
    surfaces,
    activeSurface,
    handleSelectSurface,
  } = composer;

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-2 border-b',
        isDialog ? 'px-5 py-2.5' : 'flex-wrap px-4 py-2',
        isDialog ? 'border-[var(--color-border)]' : colorDef.popoverDivider,
        editorial && !isDialog && 'border-[var(--color-border)] px-0'
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {isDialog ? (
          <span className="hidden shrink-0 text-[13px] font-semibold text-[var(--color-text)] sm:inline">
            快速捕捉
          </span>
        ) : null}
        <Tabs
          ariaLabel="捕捉模式"
          variant={editorial && !isDialog ? 'underline' : 'segmented'}
          value={activeSurface.id}
          onChange={handleSelectSurface}
          items={surfaces.map((surface) => {
            const Icon = surface.icon;
            return {
              id: surface.id,
              label: surface.label,
              title: surface.hint,
              icon: <Icon className="h-3.5 w-3.5" />,
            };
          })}
        />
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <span className="hidden whitespace-nowrap text-2xs text-[var(--color-text-faint)] md:inline">
          {activeSurface.submitHint}
        </span>
        {isDialog && onRequestClose ? (
          <button
            type="button"
            onClick={onRequestClose}
            className="rounded-lg p-1 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
            aria-label="关闭快速捕捉"
            title="关闭（Esc）"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
};
