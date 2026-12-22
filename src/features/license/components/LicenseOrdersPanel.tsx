import React from 'react';
import { Check, Copy, KeyRound } from 'lucide-react';
import { formatDateTime } from '../../../lib/gitkeep';
import { LICENSE_PLAN_LABELS } from '../licensePortalModel';
import type { LicensePortalState } from '../useLicensePortal';

interface LicenseOrdersPanelProps {
  portal: LicensePortalState;
}

export const LicenseOrdersPanel: React.FC<LicenseOrdersPanelProps> = ({ portal }) => {
  const { orders, copiedOrder, copyOrderCode } = portal;

  return (
    <section className="marketing-card p-6 md:p-7 lg:col-span-12">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="marketing-label">ARCHIVE · 授权档案</div>
          <div className="mt-2.5 flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[var(--mk-ink-soft)]" />
            <h2 className="text-[15px] font-semibold text-[var(--mk-ink)]">订单与授权找回</h2>
          </div>
        </div>
        <span className="font-mono text-2xs text-[var(--mk-muted)]">{orders.length} 条记录</span>
      </div>
      <p className="mt-2 max-w-[86ch] text-xs leading-6 text-[var(--mk-ink-soft)]">
        重装或更换设备时，可在购买记录中找回授权码。官网购买的 FB-KEY
        可在新设备上重新联网激活；从桌面端打开本页时，也可以用上方「当前桌面设备恢复」为本机重新签发离线证书。
      </p>
      {orders.length === 0 ? (
        <div className="mt-5 border border-dashed border-[var(--mk-line)] p-5 text-xs text-[var(--mk-ink-soft)]">
          暂无购买记录。
        </div>
      ) : (
        <ul className="mt-5 grid gap-3">
          {orders.map((order) => (
            <li
              key={order.id}
              className="mk-ticket-notch relative rounded-2xl border border-[var(--mk-line)] bg-[var(--mk-bg)]/60 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[var(--mk-ink)]">
                    {LICENSE_PLAN_LABELS[order.planCode] || order.planCode}
                  </div>
                  <div className="mt-1 break-all text-2xs leading-5 text-[var(--mk-muted)]">
                    {order.id} · {order.status === 'fulfilled' ? '已支付' : order.status} ·{' '}
                    {formatDateTime(order.createdAt)}
                  </div>
                </div>
                <span className="rounded-full border border-[var(--mk-line)] px-2.5 py-1 text-2xs font-medium text-[var(--mk-ink-soft)]">
                  {order.client || order.provider}
                </span>
              </div>
              {order.licenseCode ? (
                <div className="mt-3 border-t border-dashed border-[var(--mk-line-strong)] pt-3">
                  <code className="block max-h-24 overflow-y-auto break-all font-mono text-2xs leading-5 text-[var(--mk-ink)]">
                    {order.licenseCode}
                  </code>
                  <button
                    type="button"
                    onClick={() => void copyOrderCode(order)}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[var(--mk-line)] px-2.5 py-1 text-2xs font-medium text-[var(--mk-ink)] transition-colors hover:bg-[var(--mk-surface)]"
                  >
                    {copiedOrder === order.id ? (
                      <Check className="h-3 w-3 text-[var(--color-accent)]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copiedOrder === order.id ? '已复制' : '复制授权码'}
                  </button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
