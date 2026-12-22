import React from 'react';
import type { AccountPlanHeroState } from '../useAccountPlanHero';

interface AccountPlanHeroMetaProps {
  hero: AccountPlanHeroState;
}

export const AccountPlanHeroMeta: React.FC<AccountPlanHeroMetaProps> = ({ hero }) => {
  const { meta } = hero;

  return (
    <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-[var(--color-border-subtle)] pt-4 sm:grid-cols-3 sm:gap-4">
      {meta.map((item) => (
        <div key={item.label} className="flex items-baseline justify-between gap-3 sm:block">
          <dt className="ui-account-eyebrow">{item.label}</dt>
          <dd className="text-xs font-medium text-[var(--color-text)] sm:mt-1.5">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
};
