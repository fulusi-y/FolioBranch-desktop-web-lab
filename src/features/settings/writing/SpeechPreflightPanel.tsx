import React from 'react';
import { RefreshCw } from 'lucide-react';
import type { SpeechPreflight } from '../../../lib/speech';

interface SpeechPreflightPanelProps {
  preflight: SpeechPreflight;
  onRefresh: () => void;
}

export const SpeechPreflightPanel: React.FC<SpeechPreflightPanelProps> = ({
  preflight,
  onRefresh,
}) => (
    <div className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-[var(--color-text)]">运行前检查</div>
          <p className="mt-0.5 text-2xs text-[var(--color-text-faint)]">
            内存、磁盘、CPU 指令集、麦克风等硬条件不满足时不会打开麦克风；阈值按当前模型计算。
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--color-border)] px-2 py-1 text-2xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
        >
          <RefreshCw className="h-3 w-3" />
          重新检查
        </button>
      </div>
      <div className="space-y-1">
        {preflight.checks.map((check) => (
          <div key={check.id} className="flex items-start gap-2 text-2xs leading-relaxed">
            <span
              className={
                check.level === 'block'
                  ? 'mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-danger)]'
                  : check.level === 'warn'
                    ? 'mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-highlight)]'
                    : 'mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]'
              }
            />
            <span className="min-w-0">
              <span className="font-medium text-[var(--color-text-secondary)]">
                {check.label}
              </span>
              <span className="ml-1 text-[var(--color-text-muted)]">{check.detail}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
);
