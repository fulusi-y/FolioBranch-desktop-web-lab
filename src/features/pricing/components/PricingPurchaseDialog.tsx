import React from 'react';
import { CreditCard, Loader2, ShieldCheck, X } from 'lucide-react';
import { formatPortalPrice } from '../../../lib/portalApi';
import { PLAN_COPY } from '../pricingContent';
import type { PricingPageState } from '../usePricingPage';

interface PricingPurchaseDialogProps {
  pricing: PricingPageState;
}

export const PricingPurchaseDialog: React.FC<PricingPurchaseDialogProps> = ({ pricing }) => {
  const {
    selected,
    setSelected,
    buying,
    email,
    setEmail,
    emailRef,
    buyError,
    submitPurchase,
  } = pricing;

  if (!selected) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--color-overlay)] p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !buying) setSelected(null);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="purchase-dialog-title"
        className="w-full max-w-[480px] rounded-t-[1.5rem] border border-[var(--mk-line)] bg-[var(--mk-bg)] p-6 shadow-2xl sm:rounded-[1.5rem]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="marketing-label">Checkout</div>
            <h2
              id="purchase-dialog-title"
              className="marketing-display mt-2 text-[28px] leading-[1.1] text-[var(--mk-ink)]"
            >
              购买{PLAN_COPY.find((copy) => copy.code === selected.code)?.name || '会员'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => !buying && setSelected(null)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--mk-line)] text-[var(--mk-muted)] hover:text-[var(--mk-ink)]"
            aria-label="关闭购买对话框"
            title="关闭购买对话框"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-[var(--mk-line)] bg-[var(--mk-surface)] px-4 py-3 text-2xs">
          <span className="text-[var(--mk-muted)]">
            {PLAN_COPY.find((copy) => copy.code === selected.code)?.term}
          </span>
          <span className="marketing-display text-[22px] text-[var(--mk-ink)]">
            {formatPortalPrice(selected.priceCents, selected.currency)}
          </span>
        </div>

        <form onSubmit={submitPurchase} className="mt-5">
          <label htmlFor="purchase-email" className="text-2xs font-medium text-[var(--mk-ink)]">
            接收授权码的邮箱
          </label>
          <input
            ref={emailRef}
            id="purchase-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="marketing-input mt-2"
            required
          />
          <p className="mt-2 text-2xs leading-5 text-[var(--mk-muted)]">
            无需注册账户。邮箱用于绑定授权与订单查询，支付完成后授权码会直接显示在结算页。
          </p>

          {buyError ? (
            <p role="alert" className="mt-3 text-2xs leading-5 text-[var(--color-danger)]">
              {buyError}
            </p>
          ) : null}

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => !buying && setSelected(null)}
              className="marketing-secondary"
              disabled={buying}
            >
              取消
            </button>
            <button type="submit" className="marketing-primary" disabled={buying}>
              {buying ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
              {buying ? '正在创建订单…' : '前往官网收银台'}
            </button>
          </div>
        </form>

        <div className="mt-4 flex items-center gap-2 border-t border-[var(--mk-line)] pt-4 text-2xs text-[var(--mk-muted)]">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--mk-accent)]" />
          授权码在本地验证，不依赖持续联网
        </div>
      </div>
    </div>
  );
};
