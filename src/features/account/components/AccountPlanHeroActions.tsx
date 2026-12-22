import React from 'react';
import { ChevronDown, KeyRound, Sparkles } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { AccountPlanHeroState } from '../useAccountPlanHero';

interface AccountPlanHeroActionsProps {
  hero: AccountPlanHeroState;
}

export const AccountPlanHeroActions: React.FC<AccountPlanHeroActionsProps> = ({ hero }) => {
  const {
    isDialog,
    isFree,
    isTrialActive,
    isExpired,
    trialEligible,
    trialHint,
    onManageLicense,
    onCompare,
    trialBusy,
    handleStartTrial,
  } = hero;

  return (
    <div
      className={cn(
        'flex w-full shrink-0 flex-col gap-2 sm:w-[224px]',
        isDialog && 'sm:w-[200px]',
      )}
    >
      {isFree && trialEligible ? (
        <button
          type="button"
          disabled={trialBusy}
          onClick={handleStartTrial}
          className="ui-account-btn ui-account-btn-accent w-full"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{trialBusy ? '正在开启…' : '开启 14 天 Pro 试用'}</span>
        </button>
      ) : isFree ? (
        <button
          type="button"
          onClick={onManageLicense}
          className="ui-account-btn ui-account-btn-accent w-full"
        >
          <KeyRound className="h-3.5 w-3.5" />
          <span>输入授权码激活</span>
        </button>
      ) : isTrialActive ? (
        <button
          type="button"
          onClick={onManageLicense}
          className="ui-account-btn ui-account-btn-accent w-full"
        >
          <KeyRound className="h-3.5 w-3.5" />
          <span>提前激活正式授权</span>
        </button>
      ) : isExpired ? (
        <button
          type="button"
          onClick={onManageLicense}
          className="ui-account-btn ui-account-btn-accent w-full"
        >
          <KeyRound className="h-3.5 w-3.5" />
          <span>输入授权码恢复 Pro</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onManageLicense}
          className="ui-account-btn ui-account-btn-outline w-full"
        >
          <KeyRound className="h-3.5 w-3.5" />
          <span>管理本机授权</span>
        </button>
      )}

      {trialHint ? (
        <p className="text-center text-xs leading-relaxed text-[var(--color-text-muted)]">
          {trialHint}
        </p>
      ) : null}

      {!isDialog && onCompare ? (
        <button
          type="button"
          onClick={onCompare}
          className="ui-account-link ui-account-link-muted self-center"
        >
          查看能力对比
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  );
};
