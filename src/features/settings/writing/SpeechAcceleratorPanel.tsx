import React from 'react';
import { Check, Cpu, RefreshCw, Zap } from 'lucide-react';
import { type SpeechAccelerator, type SpeechAcceleratorStatus } from '../../../lib/speech';
import { cn } from '../../../lib/utils';

export interface SpeechAcceleratorOption {
  id: SpeechAccelerator;
  label: string;
  description: string;
}

interface SpeechAcceleratorPanelProps {
  accelerator: SpeechAcceleratorStatus | null;
  options: SpeechAcceleratorOption[];
  canSwitch: boolean;
  gpuDetail: string;
  onSelect: (accelerator: SpeechAccelerator) => void;
  onRefresh: () => void;
}

export const SpeechAcceleratorPanel: React.FC<SpeechAcceleratorPanelProps> = ({
  accelerator,
  options,
  canSwitch,
  gpuDetail,
  onSelect,
  onRefresh,
}) => (
    <div className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" />
          <div>
            <div className="text-xs font-medium text-[var(--color-text)]">推理设备</div>
            <p className="mt-0.5 text-2xs leading-relaxed text-[var(--color-text-faint)]">
              自动模式优先 GPU，失败回退 CPU；录音或转写进行中不能切换。
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--color-border)] px-2 py-1 text-2xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
        >
          <RefreshCw className="h-3 w-3" />
          重新探测
        </button>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {options.map((option) => {
          const selected = accelerator?.selected === option.id;
          const disabled =
            !canSwitch || (option.id === 'gpu' && accelerator ? !accelerator.gpuAvailable : false);
          return (
            <button
              key={option.id}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => onSelect(option.id)}
              className={cn(
                'rounded-lg border p-2.5 text-left transition-colors',
                selected
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent-faint)]/45'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-subtle)]',
                disabled && 'cursor-not-allowed opacity-55',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--color-text)]">
                  {option.label}
                </span>
                {selected ? (
                  <Check className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                ) : option.id === 'gpu' ? (
                  <Zap className="h-3.5 w-3.5 text-[var(--color-text-faint)]" />
                ) : null}
              </div>
              <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-faint)]">
                {option.description}
              </p>
            </button>
          );
        })}
      </div>
      <p className="text-2xs text-[var(--color-text-muted)]">{gpuDetail}</p>
    </div>
);
