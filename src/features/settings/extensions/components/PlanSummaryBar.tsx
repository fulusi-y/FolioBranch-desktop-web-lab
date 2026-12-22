import React from 'react';
import { Check, ChevronRight, Lock } from 'lucide-react';
import type { EntitlementFeatureKey } from '../../../../lib/gitkeep';
import { cn } from '../../../../lib/utils';

interface PlanSummaryBarProps {
  isPro: boolean;
  noteUnlocked: boolean;
  auditUnlocked: boolean;
  onUpgrade: (feature?: EntitlementFeatureKey) => void;
}

/**
 * Calm single-line capability summary strip showing current plan and unlocked
 * integration permissions without loud warning-tinted pills.
 */
export const PlanSummaryBar: React.FC<PlanSummaryBarProps> = ({
  isPro,
  noteUnlocked,
  auditUnlocked,
  onUpgrade,
}) => {
  const capabilityItems: {
    key: string;
    label: string;
    unlocked: boolean;
    feature?: EntitlementFeatureKey;
  }[] = [
    { key: 'memo', label: '快速小记', unlocked: true },
    { key: 'note', label: '正文剪藏', unlocked: noteUnlocked, feature: 'extensionNoteClip' },
    { key: 'audit', label: '写入日志', unlocked: auditUnlocked, feature: 'ingestAuditLog' },
  ];

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-[color-mix(in_srgb,var(--color-border)_68%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_76%,transparent)] px-4 py-2.5 text-xs backdrop-blur-sm">
      <span
        className={cn(
          'shrink-0 font-semibold',
          isPro ? 'text-[var(--color-accent-strong)]' : 'text-[var(--color-text)]',
        )}
      >
        {isPro ? 'Pro 版' : 'Free 版'}
      </span>

      <span aria-hidden="true" className="hidden h-3.5 w-px bg-[var(--color-border)] sm:block" />

      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
        {capabilityItems.map((item) =>
          item.unlocked ? (
            <span
              key={item.key}
              className="inline-flex items-center gap-1 whitespace-nowrap text-[var(--color-text-secondary)]"
            >
              <Check className="h-3.5 w-3.5 text-[var(--color-accent)]" strokeWidth={2.5} />
              <span>{item.label}</span>
            </span>
          ) : (
            <button
              key={item.key}
              type="button"
              onClick={() => onUpgrade(item.feature)}
              title={`${item.label}需要 Pro，点击查看`}
              aria-label={`解锁${item.label}`}
              className="inline-flex items-center gap-1 whitespace-nowrap text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]"
            >
              <Lock className="h-3 w-3 text-[var(--color-text-faint)]" />
              <span>{item.label}</span>
              <span className="font-mono text-2xs text-[var(--color-text-faint)]">Pro</span>
            </button>
          ),
        )}
      </div>

      <button
        type="button"
        onClick={() => onUpgrade()}
        className="ml-auto inline-flex items-center gap-0.5 whitespace-nowrap font-medium text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]"
      >
        <span>管理授权</span>
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
