import React from 'react';
import { ArrowRight, Check, Clock3, Sparkles } from 'lucide-react';
import { formatPortalPrice, type PortalPlan } from '../../../lib/portalApi';
import { cn } from '../../../lib/utils';
import type { PlanCopy } from '../pricingContent';

interface PricingPlanCardProps {
  copy: PlanCopy;
  plan: PortalPlan | undefined;
  onSelect: (plan: PortalPlan) => void;
}

export const PricingPlanCard: React.FC<PricingPlanCardProps> = ({ copy, plan, onSelect }) => {
  const price = formatPortalPrice(plan?.priceCents, plan?.currency);
  const available = Boolean(plan && plan.priceCents);
  return (
    <article
      className={cn(
        'relative flex h-full flex-col rounded-[1.25rem] border p-6',
        copy.featured
          ? 'border-[var(--mk-accent)] bg-[color-mix(in_srgb,var(--mk-accent)_4%,var(--mk-surface))] shadow-[var(--shadow-md)]'
          : 'border-[var(--mk-line)] bg-[var(--mk-surface)]'
      )}
    >
      {copy.featured ? (
        <span className="absolute -top-3 left-5 inline-flex items-center gap-1 rounded-full bg-[var(--mk-accent)] px-2.5 py-1 text-2xs font-semibold text-[var(--mk-on-accent)]">
          <Sparkles className="h-3 w-3" />
          推荐
        </span>
      ) : null}

      <div className="flex items-center justify-between">
        <span className="marketing-display marketing-index text-[20px] leading-none">
          {copy.index}
        </span>
        {copy.featured ? (
          <span className="text-2xs font-medium text-[var(--mk-accent)]">最受欢迎</span>
        ) : null}
      </div>

      <h2 className="marketing-display mt-3 text-[26px] leading-[1.15] text-[var(--mk-ink)]">
        {copy.name}
      </h2>
      <div className="mt-3 flex items-baseline gap-2">
        {available ? (
          <span className="marketing-display text-[40px] leading-none text-[var(--mk-ink)]">
            {price}
          </span>
        ) : (
          <span className="marketing-display text-[24px] leading-none text-[var(--mk-ink-soft)]">
            即将公布
          </span>
        )}
        <span className="text-2xs text-[var(--mk-muted)]">{copy.term}</span>
      </div>
      <p className="mt-2.5 text-sm leading-[1.75] text-[var(--mk-ink-soft)]">{copy.description}</p>

      <div className="mk-perforation mt-4" aria-hidden="true" />
      <ul className="mt-4 grid flex-1 content-start gap-2">
        {copy.features.map((feature) => (
          <li key={feature} className="flex items-center gap-2 text-xs leading-6 text-[var(--mk-ink-soft)]">
            <Check className="h-3.5 w-3.5 shrink-0 text-[var(--mk-accent)]" />
            {feature}
          </li>
        ))}
      </ul>

      {available ? (
        <button
          type="button"
          onClick={() => plan && onSelect(plan)}
          className={cn('mt-6 w-full', copy.featured ? 'marketing-primary' : 'marketing-secondary')}
        >
          选择{copy.name}
          <ArrowRight className="h-4 w-4" />
        </button>
      ) : (
        <div className="mt-6 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-dashed border-[var(--mk-line-strong)] px-4 text-xs font-medium text-[var(--mk-muted)]">
          <Clock3 className="h-3.5 w-3.5" />
          定价发布后开放购买
        </div>
      )}
    </article>
  );
};
