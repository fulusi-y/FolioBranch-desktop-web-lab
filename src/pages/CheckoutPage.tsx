import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CheckoutOrderSummary } from '../features/checkout/components/CheckoutOrderSummary';
import { CheckoutPaymentPanel } from '../features/checkout/components/CheckoutPaymentPanel';
import { useCheckoutPage } from '../features/checkout/useCheckoutPage';
import {
  MarketingFooter,
  MarketingHeader,
  MarketingPage,
  useMarketingTitle,
} from '../features/marketing/MarketingChrome';

export const CheckoutPage: React.FC = () => {
  useMarketingTitle('结算 · FolioBranch');
  const checkout = useCheckoutPage();
  const {
    session,
    loading,
    error,
    paying,
    licenseCode,
    copied,
    payMock,
    copyCode,
    isWeb,
    planName,
    price,
  } = checkout;

  return (
    <MarketingPage>
      <MarketingHeader minimal />

      <main className="mx-auto max-w-[1120px] px-5 py-10 md:px-8 md:py-12">
        <div className="mb-8 grid gap-5 border-b border-[var(--mk-line)] pb-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <div className="marketing-label">Checkout · 安全结算</div>
            <h1 className="marketing-display mt-3 text-[clamp(2rem,4vw,3rem)] leading-[1.08] text-[var(--mk-ink)]">
              确认购买 FolioBranch Pro
            </h1>
            <p className="mt-3 max-w-[62ch] text-pretty text-xs leading-[1.8] text-[var(--mk-ink-soft)] md:text-sm">
              {isWeb
                ? '支付完成后激活码会直接显示在本页，复制到桌面端「授权与设备」粘贴，首次激活联网绑定当前设备。'
                : '支付完成后保持本页打开，桌面应用会自动填入离线授权证书。'}
            </p>
          </div>
          <ol className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-2xs text-[var(--mk-muted)] md:col-span-4 md:justify-end">
            <li className="inline-flex items-center gap-1.5">
              <span className="text-[var(--mk-accent)]">01</span> 确认方案
            </li>
            <li className="inline-flex items-center gap-1.5">
              <span className="text-[var(--mk-accent)]">02</span> 支付
            </li>
            <li className="inline-flex items-center gap-1.5">
              <span className="text-[var(--mk-accent)]">03</span> 签发凭证
            </li>
          </ol>
        </div>

        {loading ? (
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="h-[380px] animate-pulse rounded-[1.5rem] border border-[var(--mk-line)] bg-[var(--mk-surface)] lg:col-span-7" />
            <div className="h-[300px] animate-pulse rounded-[1.5rem] border border-[var(--mk-line)] bg-[var(--mk-surface)] lg:col-span-5" />
          </div>
        ) : error && !session ? (
          <div className="mk-credential">
            <div className="text-sm font-semibold text-[var(--mk-ink)]">无法打开结算页</div>
            <p className="mt-2 max-w-[60ch] text-xs leading-[1.8] text-[var(--mk-ink-soft)]">
              {error}
            </p>
            <a href="/pricing" className="marketing-primary mt-5">
              返回定价
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        ) : session ? (
          <div className="grid gap-4 lg:grid-cols-12">
            <CheckoutOrderSummary
              session={session}
              licenseCode={licenseCode}
              isWeb={isWeb}
              planName={planName}
              price={price}
            />
            <CheckoutPaymentPanel
              session={session}
              licenseCode={licenseCode}
              copied={copied}
              paying={paying}
              error={error}
              isWeb={isWeb}
              onPayMock={payMock}
              onCopyCode={copyCode}
            />
          </div>
        ) : null}
      </main>

      <MarketingFooter compact />
    </MarketingPage>
  );
};
