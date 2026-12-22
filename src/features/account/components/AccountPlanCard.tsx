import React from 'react';
import { Check, Loader2, Sparkles } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { AccountPlan } from '../accountPlansModel';

interface AccountPlanCardProps {
  plan: AccountPlan;
  current: boolean;
  busy: string | null;
  onBuy: (planCode: string) => void;
}

export const AccountPlanCard: React.FC<AccountPlanCardProps> = ({
  plan,
  current,
  busy,
  onBuy,
}) => {
  return (
    <div
      className="ui-account-plan-card"
      data-featured={plan.featured ? 'true' : 'false'}
      data-current={current ? 'true' : 'false'}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--color-text)]">
          {plan.name}
        </span>
        {plan.featured ? (
          <span className="ui-account-chip border-[color-mix(in_srgb,var(--color-accent)_26%,transparent)] bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)] text-[var(--color-accent-strong)]">推荐</span>
        ) : current ? (
          <span className="text-2xs font-medium text-[var(--color-accent-strong)]">
            当前方案
          </span>
        ) : null}
      </div>
      <div className="mt-2 font-serif-editorial text-xl leading-none text-[var(--color-text)]">
        {plan.term}
      </div>
      <p className="mt-2 flex-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
        {plan.description}
      </p>
      <ul className="mt-3 space-y-1.5 text-xs leading-snug text-[var(--color-text-secondary)]">
        <li className="flex items-start gap-2">
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" />
          <span>全部 Pro 能力</span>
        </li>
        <li className="flex items-start gap-2">
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" />
          <span>最多 3 台设备</span>
        </li>
      </ul>
      <button
        type="button"
        disabled={busy !== null}
        onClick={() => onBuy(plan.code)}
        className={cn(
          'ui-account-btn mt-4 w-full',
          plan.featured ? 'ui-account-btn-accent' : 'ui-account-btn-outline',
        )}
      >
        {busy === plan.code ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Sparkles className="h-3.5 w-3.5" />
        )}
        {busy === plan.code ? '正在创建订单…' : current ? '续费 / 升级' : '前往官网购买'}
      </button>
    </div>
  );
};
