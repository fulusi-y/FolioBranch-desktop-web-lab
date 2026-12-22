import React from 'react';
import { Check, ChevronDown, Lock, Table2 } from 'lucide-react';
import { useAuthEntitlements } from '../../../hooks/useAuthEntitlements';
import type { EntitlementFeatureKey } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import { PLAN_MATRIX, SHARED_PLAN_CAPABILITIES } from '../plan';

interface AccountPlanMatrixProps {
  highlightedFeature?: EntitlementFeatureKey | null;
  limit?: number;
  collapsible?: boolean;
}

export const AccountPlanMatrix: React.FC<AccountPlanMatrixProps> = ({
  highlightedFeature,
  limit,
  collapsible = false,
}) => {
  const { entitlements } = useAuthEntitlements();
  const rows = typeof limit === 'number' ? PLAN_MATRIX.slice(0, limit) : PLAN_MATRIX;

  const matrix = (
    <div>
      <p className="mb-3 max-w-[72ch] text-xs leading-relaxed text-[var(--color-text-muted)]">
        Free 与 Pro 均包含{SHARED_PLAN_CAPABILITIES}。
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] table-fixed border-collapse text-left align-top">
          <thead>
            <tr className="border-b border-[var(--color-border-subtle)]">
              <th scope="col" className="ui-account-eyebrow w-[36%] pb-3 text-left">
                能力
              </th>
              <th scope="col" className="ui-account-eyebrow w-[26%] pb-3 pr-4 text-left">
                Free 免费版
              </th>
              <th
                scope="col"
                className="ui-account-eyebrow ui-account-eyebrow-warm w-[38%] pb-3 text-left"
              >
                Pro 专业版
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isHighlighted = Boolean(row.featureKey && row.featureKey === highlightedFeature);
              const unlocked = row.featureKey ? entitlements.features[row.featureKey] : true;
              return (
                <tr
                  key={row.label}
                  className={cn(
                    'border-t border-[var(--color-border-subtle)] first:border-t-0',
                    isHighlighted && 'bg-[color-mix(in_srgb,var(--color-highlight)_6%,transparent)]',
                  )}
                >
                  <th
                    scope="row"
                    className="py-3 pr-4 text-left text-xs font-medium leading-relaxed text-[var(--color-text)]"
                  >
                    {row.label}
                  </th>
                  <td className="py-3 pr-4 align-top text-xs leading-relaxed text-[var(--color-text-muted)]">
                    {row.freeDesc}
                  </td>
                  <td className="py-3 align-top text-xs font-medium leading-relaxed text-[var(--color-text)]">
                    <span className="flex items-start gap-2">
                      {unlocked ? (
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" />
                      ) : (
                        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-highlight)]" />
                      )}
                      <span>{row.proDesc}</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (collapsible) {
    return (
      <details
        id="account-plan-matrix"
        className="ui-account-section ui-account-matrix group"
      >
        <summary className="flex cursor-pointer list-none items-start justify-between gap-4 [&::-webkit-details-marker]:hidden">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
              <Table2 className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
              <span>Free 与 Pro 能力对比</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
              {rows.length} 项差异 · 本地写作与工作台在两者中完全一致
            </p>
          </div>
          <span className="ui-account-disclosure">
            <span className="group-open:hidden">展开</span>
            <span className="hidden group-open:inline">收起</span>
            <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
          </span>
        </summary>
        <div className="mt-4 border-t border-[var(--color-border-subtle)] pt-4">
          {matrix}
        </div>
      </details>
    );
  }

  return (
    <div className="ui-account-section ui-account-card-compact ui-account-matrix">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
          <Table2 className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
          <span>Free 与 Pro 能力对比</span>
        </div>
        <span className="ui-account-eyebrow">Pro 解锁项</span>
      </div>
      <div className="mt-4 border-t border-[var(--color-border-subtle)] pt-4">
        {matrix}
      </div>
    </div>
  );
};
