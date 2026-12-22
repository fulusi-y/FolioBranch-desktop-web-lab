import React from 'react';
import { BookOpen, Crown } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { AccountPlanHeroProps } from '../accountPlanHeroModel';
import { useAccountPlanHero } from '../useAccountPlanHero';
import { AccountPlanHeroActions } from './AccountPlanHeroActions';
import { AccountPlanHeroMeta } from './AccountPlanHeroMeta';

export type { AccountPlanHeroProps };

export const AccountPlanHero: React.FC<AccountPlanHeroProps> = (props) => {
  const hero = useAccountPlanHero(props);
  const {
    isDialog,
    isFree,
    planTitle,
    planDesc,
    statusLabel,
    statusTone,
  } = hero;

  return (
    <section
      className={cn(
        'ui-account-section ui-account-hero',
        isDialog && 'ui-account-card-compact',
      )}
      data-dialog={isDialog ? 'true' : 'false'}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          <span
            className="ui-account-seal"
            data-tone={isFree ? 'accent' : 'warm'}
            data-size={isDialog ? 'md' : 'lg'}
          >
            {isFree ? <BookOpen className="h-[18px] w-[18px]" /> : <Crown className="h-[18px] w-[18px]" />}
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3
                className={cn(
                  'font-serif-editorial font-semibold leading-tight text-[var(--color-text)]',
                  isDialog ? 'text-lg' : 'text-xl',
                )}
              >
                {planTitle}
              </h3>
              <span className={cn('ui-account-chip', statusTone)}>{statusLabel}</span>
            </div>
            <p
              className="mt-1.5 max-w-[54ch] text-xs leading-relaxed text-[var(--color-text-secondary)]"
            >
              {planDesc}
            </p>
          </div>
        </div>
        <AccountPlanHeroActions hero={hero} />
      </div>

      {!isDialog ? <AccountPlanHeroMeta hero={hero} /> : null}
    </section>
  );
};
