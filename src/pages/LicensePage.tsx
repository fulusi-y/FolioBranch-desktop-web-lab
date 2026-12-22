import React from 'react';
import { Loader2 } from 'lucide-react';
import { LicenseAccountPanel } from '../features/license/components/LicenseAccountPanel';
import { LicenseDevicePanel } from '../features/license/components/LicenseDevicePanel';
import { LicenseOrdersPanel } from '../features/license/components/LicenseOrdersPanel';
import { LicenseRecoveryPanel } from '../features/license/components/LicenseRecoveryPanel';
import { LicenseRequestLinkPanel } from '../features/license/components/LicenseRequestLinkPanel';
import { useLicensePortal } from '../features/license/useLicensePortal';
import {
  MarketingFooter,
  MarketingHeader,
  MarketingPage,
  useMarketingTitle,
} from '../features/marketing/MarketingChrome';

export const LicensePage: React.FC = () => {
  useMarketingTitle('授权管理 · FolioBranch');
  const portal = useLicensePortal();
  const { error, notice, loading, sessionReady, me, targetMachineId } = portal;

  return (
    <MarketingPage>
      <MarketingHeader minimal />

      <main className="mx-auto max-w-[1120px] px-5 py-10 md:px-8 md:py-12">
        <div className="mb-8 grid gap-5 border-b border-[var(--mk-line)] pb-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <div className="marketing-label">License · 授权管理</div>
            <h1 className="marketing-display mt-3 text-balance text-[clamp(1.75rem,3.6vw,3rem)] leading-[1.08] text-[var(--mk-ink)]">
              管理你的 FolioBranch 授权
            </h1>
            <p className="mt-3 max-w-[62ch] text-pretty text-xs leading-[1.8] text-[var(--mk-ink-soft)] md:text-sm">
              用购买邮箱接收一次性管理链接。登录后可查看会员状态与已绑定设备，并远程解绑旧设备。
            </p>
          </div>
          <ol className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-2xs text-[var(--mk-muted)] md:col-span-4 md:justify-end">
            <li>01 凭证</li>
            <li>02 设备</li>
            <li>03 订单</li>
          </ol>
        </div>

        {error ? (
          <div
            role="alert"
            className="marketing-card mb-4 border-[color-mix(in_srgb,var(--color-danger)_30%,transparent)] p-4 text-xs text-[var(--color-danger)]"
          >
            {error}
          </div>
        ) : null}
        {notice ? (
          <div
            role="status"
            className="marketing-card mb-4 border-[color-mix(in_srgb,var(--color-accent)_30%,transparent)] p-4 text-xs text-[var(--mk-ink)]"
          >
            {notice}
          </div>
        ) : null}

        {loading && !sessionReady ? (
          <div className="marketing-card flex items-center gap-3 p-6 text-xs text-[var(--mk-ink-soft)]">
            <Loader2 className="h-4 w-4 animate-spin" />
            正在验证授权管理链接…
          </div>
        ) : sessionReady && me ? (
          <div className="grid gap-4 lg:grid-cols-12">
            <LicenseAccountPanel portal={portal} me={me} />
            <LicenseDevicePanel portal={portal} />
            {targetMachineId ? <LicenseRecoveryPanel portal={portal} /> : null}
            <LicenseOrdersPanel portal={portal} />
          </div>
        ) : (
          <LicenseRequestLinkPanel portal={portal} />
        )}
      </main>

      <MarketingFooter compact />
    </MarketingPage>
  );
};
