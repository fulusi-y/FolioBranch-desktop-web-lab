import React from 'react';
import { Crown, KeyRound } from 'lucide-react';
import {
  ACCOUNT_PLANS,
  type AccountPlansProps,
} from '../accountPlansModel';
import { useAccountCheckout } from '../useAccountCheckout';
import { AccountCheckoutStatus } from './AccountCheckoutStatus';
import { AccountPlanCard } from './AccountPlanCard';

export type { AccountPlansProps };

export const AccountPlans: React.FC<AccountPlansProps> = (props) => {
  const { onExistingCode } = props;
  const emailId = React.useId();
  const {
    entitlements,
    busy,
    email,
    setEmail,
    checkout,
    checkoutState,
    error,
    setError,
    isLifetime,
    openCheckout,
    reopenCheckout,
    refreshCheckout,
  } = useAccountCheckout(props);

  if (isLifetime) return null;

  return (
    <section id="account-plans" className="ui-account-section ui-account-plans">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Crown className="h-4 w-4 text-[var(--color-accent)]" />
            <h3 className="text-sm font-semibold text-[var(--color-text)]">升级 Pro</h3>
          </div>
          <p className="mt-1.5 max-w-[60ch] text-xs leading-relaxed text-[var(--color-text-muted)]">
            在官网收银台完成支付后，授权码将自动填入下方激活框。
          </p>
        </div>
        {onExistingCode ? (
          <button
            type="button"
            onClick={onExistingCode}
            className="ui-account-link ui-account-link-muted shrink-0 self-start"
          >
            <KeyRound className="h-3.5 w-3.5" />
            已有授权码？直接激活
          </button>
        ) : null}
      </div>

      <div className="mt-5 max-w-md">
        <label
          htmlFor={emailId}
          className="block text-xs font-medium text-[var(--color-text-secondary)]"
        >
          接收授权码的邮箱
        </label>
        <input
          id={emailId}
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (error) setError(null);
          }}
          placeholder="writer@example.com"
          autoComplete="email"
          className="ui-account-input mt-2"
        />
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-faint)]">
          仅用于接收授权码与订单回执。
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ACCOUNT_PLANS.map((plan) => {
          const current =
            entitlements.isPro &&
            (entitlements.plan === plan.code || entitlements.membershipTier === plan.code);
          return (
            <AccountPlanCard
              key={plan.code}
              plan={plan}
              current={Boolean(current)}
              busy={busy}
              onBuy={(planCode) => void openCheckout(planCode)}
            />
          );
        })}
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-xs leading-relaxed text-[var(--color-danger)]">
          {error}
        </p>
      ) : null}

      {checkout ? (
        <AccountCheckoutStatus
          checkoutState={checkoutState}
          onReopen={reopenCheckout}
          onRefresh={() => void refreshCheckout()}
        />
      ) : null}
    </section>
  );
};
