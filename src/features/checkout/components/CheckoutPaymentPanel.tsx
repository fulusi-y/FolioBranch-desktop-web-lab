import React from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Loader2,
  LockKeyhole,
  QrCode,
  Wallet,
} from 'lucide-react';
import type { PortalCheckoutSession } from '../../../lib/portalApi';

interface CheckoutPaymentPanelProps {
  session: PortalCheckoutSession;
  licenseCode: string | null;
  copied: boolean;
  paying: boolean;
  error: string | null;
  isWeb: boolean;
  onPayMock: () => void;
  onCopyCode: () => void;
}

export const CheckoutPaymentPanel: React.FC<CheckoutPaymentPanelProps> = ({
  session,
  licenseCode,
  copied,
  paying,
  error,
  isWeb,
  onPayMock,
  onCopyCode,
}) => {
  const planName = session.plan?.label || session.planCode || 'Pro 会员';
  const term = session.plan?.term || 'Pro 会员';
  const maxDevices = session.plan?.maxDevices || 3;

  return (
    <aside className={licenseCode ? 'lg:col-span-5' : 'marketing-card p-6 md:p-7 lg:col-span-5'}>
      {licenseCode ? (
        <div className="mk-credential h-full">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="marketing-label">ISSUED LICENSE · 授权凭证</div>
              <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-[var(--mk-ink)]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--mk-accent-soft)]">
                  <Check className="h-3.5 w-3.5 text-[var(--mk-accent)]" />
                </span>
                支付成功，授权码已生成
              </div>
              <p className="mt-2 text-xs leading-[1.8] text-[var(--mk-ink-soft)]">
                {isWeb
                  ? '复制激活码，在桌面端“授权与设备”中粘贴激活。首次激活需要联网，之后可离线使用。'
                  : '桌面应用会自动填入离线授权证书。你也可以先复制保存，防止页面关闭。'}
              </p>
            </div>
            <div className="mk-issued-seal" aria-hidden="true">
              <Check className="h-4 w-4" />
              <span>已签发</span>
            </div>
          </div>

          <div className="mk-perforation my-4" aria-hidden="true" />

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-2xs">
            <div>
              <dt className="text-[var(--mk-muted)]">方案与期限</dt>
              <dd className="mt-1 text-xs font-medium text-[var(--mk-ink)]">
                {planName} · {term}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--mk-muted)]">设备席位</dt>
              <dd className="mt-1 text-xs font-medium text-[var(--mk-ink)]">
                最多 {maxDevices} 台设备
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[var(--mk-muted)]">绑定邮箱</dt>
              <dd className="mt-1 break-all text-xs font-medium text-[var(--mk-ink)]">
                {session.email}
              </dd>
            </div>
          </dl>

          <div className="mt-4 rounded-xl border border-[var(--mk-line-strong)] bg-[var(--mk-bg)] p-3.5">
            <div className="flex items-center justify-between gap-2 font-mono text-2xs text-[var(--mk-muted)]">
              <span>授权码</span>
              <span>{isWeb ? 'FB-KEY' : 'FB-CERT'}</span>
            </div>
            <code className="mt-2 block max-h-28 overflow-y-auto break-all font-mono text-2xs leading-5 text-[var(--mk-ink)]">
              {licenseCode}
            </code>
          </div>

          <button type="button" onClick={onCopyCode} className="marketing-secondary mt-3 w-full">
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[var(--mk-accent)]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? '已复制授权码' : '复制授权码'}
          </button>

          <div className="mt-4 border-t border-[var(--mk-line)] pt-4">
            <div className="marketing-label">下一步</div>
            <ol className="mt-3 grid gap-2.5 text-xs leading-[1.65] text-[var(--mk-ink-soft)]">
              <li className="flex gap-2">
                <span className="font-mono text-2xs text-[var(--mk-muted)]">01</span>
                {isWeb ? '打开桌面端“账户与 Pro 授权”。' : '回到桌面应用，授权码会自动填入激活框。'}
              </li>
              <li className="flex gap-2">
                <span className="font-mono text-2xs text-[var(--mk-muted)]">02</span>
                在“授权与设备”中粘贴授权码并激活。
              </li>
              <li className="flex gap-2">
                <span className="font-mono text-2xs text-[var(--mk-muted)]">03</span>
                激活后即可断网使用 Pro。
              </li>
            </ol>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="marketing-label">PAYMENT · 支付通道</div>
              <h2 className="mt-2 text-sm font-semibold text-[var(--mk-ink)]">选择支付方式</h2>
            </div>
            <span className="rounded-full border border-[var(--mk-line)] px-2.5 py-1 text-2xs text-[var(--mk-muted)]">
              待支付
            </span>
          </div>
          <p className="mt-2 text-xs leading-6 text-[var(--mk-muted)]">
            {session.devMode ? '当前开发环境启用 Mock 渠道。' : '正式支付渠道正在接入。'}
          </p>

          <div className="mt-4 grid gap-2.5">
            {session.devMode ? (
              <button
                type="button"
                onClick={onPayMock}
                disabled={paying}
                className="mk-pay-primary"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2.5">
                    <QrCode className="h-4 w-4" />
                    <span>
                      <span className="block text-sm font-semibold">Mock 支付</span>
                      <small>开发渠道 · 即时履约</small>
                    </span>
                  </span>
                  {paying ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </span>
              </button>
            ) : null}

            {['微信支付', '支付宝'].map((channel) => (
              <div
                key={channel}
                className="flex items-center justify-between rounded-xl border border-[var(--mk-line)] px-3.5 py-3 text-xs text-[var(--mk-muted)]"
              >
                <span className="flex items-center gap-2.5">
                  <Wallet className="h-4 w-4" />
                  {channel}
                </span>
                <span className="text-2xs">即将开放</span>
              </div>
            ))}
          </div>

          {error ? (
            <p role="alert" className="mt-4 text-xs leading-5 text-[var(--color-danger)]">
              {error}
            </p>
          ) : null}

          <div className="mt-5 flex items-start gap-2 border-t border-[var(--mk-line)] pt-4 text-2xs leading-5 text-[var(--mk-muted)]">
            <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--mk-accent)]" />
            支付在本页完成。桌面端不会接触支付信息，只接收最终的离线授权证书。
          </div>
        </div>
      )}
    </aside>
  );
};
