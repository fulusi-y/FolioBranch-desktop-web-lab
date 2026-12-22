import React from 'react';
import { Check, Download, ShieldCheck } from 'lucide-react';
import type { PortalCheckoutSession } from '../../../lib/portalApi';
import { CHECKOUT_INCLUDED } from '../checkoutModel';

interface CheckoutOrderSummaryProps {
  session: PortalCheckoutSession;
  licenseCode: string | null;
  isWeb: boolean;
  planName: string;
  price: string;
}

export const CheckoutOrderSummary: React.FC<CheckoutOrderSummaryProps> = ({
  session,
  licenseCode,
  isWeb,
  planName,
  price,
}) => {
  const maxDevices = session.plan?.maxDevices || 3;
  return (
    <section className="marketing-card overflow-hidden lg:col-span-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--mk-line)] px-6 py-5 md:px-7">
        <div>
          <div className="marketing-label">ORDER SHEET · 订单图签</div>
          <h2 className="marketing-display mt-2 text-[28px] leading-[1.15] text-[var(--mk-ink)]">
            {planName}
          </h2>
          <p className="mt-1 text-2xs text-[var(--mk-muted)]">
            {session.plan?.term || 'Pro 会员'} · 最多 {maxDevices} 台设备
          </p>
        </div>
        <div className="text-right">
          <div className="font-mono text-2xs uppercase tracking-[0.12em] text-[var(--mk-muted)]">
            应付金额
          </div>
          <div className="marketing-display mt-1 text-[32px] leading-none text-[var(--mk-ink)]">
            {price}
          </div>
        </div>
      </div>

      <div className="px-6 pt-5 md:px-7">
        <dl className="mk-titleblock grid grid-cols-2 sm:grid-cols-4">
          <div className="mk-titleblock-cell col-span-2">
            <dt className="text-2xs text-[var(--mk-muted)]">购买邮箱</dt>
            <dd className="mt-1 break-all text-xs font-medium text-[var(--mk-ink)]">
              {session.email}
            </dd>
          </div>
          <div className="mk-titleblock-cell col-span-2">
            <dt className="text-2xs text-[var(--mk-muted)]">订单号</dt>
            <dd className="mt-1 break-all font-mono text-2xs text-[var(--mk-ink-soft)]">
              {session.orderId}
            </dd>
          </div>
          <div className="mk-titleblock-cell">
            <dt className="text-2xs text-[var(--mk-muted)]">订单状态</dt>
            <dd className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--mk-ink)]">
              {licenseCode ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--mk-accent)]" />
                  已支付
                </>
              ) : (
                '待支付'
              )}
            </dd>
          </div>
          <div className="mk-titleblock-cell">
            <dt className="text-2xs text-[var(--mk-muted)]">设备席位</dt>
            <dd className="mt-1 text-xs font-medium text-[var(--mk-ink)]">
              最多 {maxDevices} 台
            </dd>
          </div>
          <div className="mk-titleblock-cell col-span-2">
            <dt className="text-2xs text-[var(--mk-muted)]">授权方式</dt>
            <dd className="mt-1 text-xs font-medium leading-5 text-[var(--mk-ink)]">
              {isWeb ? '激活码（首次联网签发离线证书）' : 'Ed25519 离线证书'}
            </dd>
          </div>
        </dl>
      </div>

      <div className="px-6 pb-6 pt-5 md:px-7">
        <div className="marketing-label">包含</div>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {CHECKOUT_INCLUDED.map((item) => (
            <li key={item} className="flex items-center gap-2 text-xs text-[var(--mk-ink-soft)]">
              <Check className="h-3.5 w-3.5 shrink-0 text-[var(--mk-accent)]" />
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex items-start gap-2.5 border-t border-[var(--mk-line)] pt-4 text-2xs leading-5 text-[var(--mk-muted)]">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--mk-accent)]" />
          {isWeb
            ? '这份激活码首次在桌面端联网激活时占用 1 个设备席位并绑定当前机器码，之后可以离线使用。'
            : '授权码会绑定此桌面端的机器码。激活后可以断网使用，换机前请先解绑。'}
        </div>

        <a href="/#download" className="marketing-ghost mt-5 text-xs">
          <Download className="h-3.5 w-3.5" />
          还没有桌面版？先下载
        </a>
      </div>
    </section>
  );
};
