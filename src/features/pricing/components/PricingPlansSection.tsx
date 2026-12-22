import React from 'react';
import type { PortalPlan } from '../../../lib/portalApi';
import { PLAN_COPY } from '../pricingContent';
import { PricingPlanCard } from './PricingPlanCard';

interface PricingPlansSectionProps {
  loading: boolean;
  loadError: string | null;
  loadPlans: () => void;
  byCode: Map<string, PortalPlan>;
  onSelect: (plan: PortalPlan) => void;
}

export const PricingPlansSection: React.FC<PricingPlansSectionProps> = ({
  loading,
  loadError,
  loadPlans,
  byCode,
  onSelect,
}) => {
  return (
    <section className="mx-auto max-w-[1240px] px-5 pb-14 md:px-8 md:pb-20">
      {loading ? (
        <div className="grid gap-5 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-[420px] animate-pulse rounded-[1.25rem] border border-[var(--mk-line)] bg-[var(--mk-surface)]"
            />
          ))}
        </div>
      ) : loadError ? (
        <div className="marketing-card flex flex-wrap items-center justify-between gap-4 p-5 md:p-6">
          <div>
            <div className="text-sm font-semibold text-[var(--mk-ink)]">套餐暂时无法加载</div>
            <p className="mt-1 text-xs text-[var(--mk-muted)]">{loadError}</p>
          </div>
          <button type="button" onClick={loadPlans} className="marketing-secondary">
            重新加载
          </button>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-3">
          {PLAN_COPY.map((copy) => (
            <PricingPlanCard
              key={copy.code}
              copy={copy}
              plan={byCode.get(copy.code)}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}

      <p className="mt-5 text-center text-2xs leading-5 text-[var(--mk-muted)]">
        价格以结算页为准。购买即表示你同意授权码与设备绑定规则；到期后可手动续费或重新购买。
      </p>
    </section>
  );
};
