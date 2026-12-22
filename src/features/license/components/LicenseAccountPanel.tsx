import React from 'react';
import { ArrowRight, LogOut, ShieldCheck } from 'lucide-react';
import { formatDateTime } from '../../../lib/gitkeep';
import type { PortalMe } from '../../../lib/portalApi';
import type { LicensePortalState } from '../useLicensePortal';

interface LicenseAccountPanelProps {
  portal: LicensePortalState;
  me: PortalMe;
}

export const LicenseAccountPanel: React.FC<LicenseAccountPanelProps> = ({ portal, me }) => {
  const { membership, hasMembership, devices, logout } = portal;

  return (
    <section className="mk-credential lg:col-span-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="marketing-label">LICENSE CERTIFICATE · 授权凭证</div>
          <div className="mt-2.5 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[var(--mk-accent)]" />
            <h2 className="text-[18px] font-semibold leading-tight text-[var(--mk-ink)]">
              {hasMembership ? membership?.label || 'Pro 会员' : 'Free 免费版'}
            </h2>
          </div>
          <p className="mt-1.5 break-all text-xs leading-6 text-[var(--mk-ink-soft)]">
            {me.user?.email}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-[var(--mk-line)] px-2.5 py-1 text-2xs font-medium text-[var(--mk-ink-soft)]">
            {hasMembership ? membership?.status || 'active' : 'free'}
          </span>
          {hasMembership ? (
            <div className="mk-issued-seal" aria-hidden="true">
              <ShieldCheck className="h-4 w-4" />
              <span>已签发</span>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mk-perforation my-4" aria-hidden="true" />

      <dl className="grid grid-cols-2 gap-x-5 gap-y-4 text-2xs sm:grid-cols-4">
        <div>
          <dt className="text-[var(--mk-muted)]">授权方式</dt>
          <dd className="mt-1 text-xs font-medium leading-5 text-[var(--mk-ink)]">
            {hasMembership ? membership?.label || 'Pro 会员' : '本机免费版'}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--mk-muted)]">有效期</dt>
          <dd className="mt-1 text-xs font-medium leading-5 text-[var(--mk-ink)]">
            {membership?.expiresAt
              ? formatDateTime(membership.expiresAt)
              : hasMembership
                ? '长期有效'
                : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--mk-muted)]">设备席位</dt>
          <dd className="mt-1 text-xs font-medium leading-5 text-[var(--mk-ink)]">
            {devices.length} / {membership?.maxDevices ?? 0}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--mk-muted)]">试用资格</dt>
          <dd className="mt-1 text-xs font-medium leading-5 text-[var(--mk-ink)]">
            {me.entitlements.trialEligible ? '可领取' : '不可领取'}
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-wrap gap-3 border-t border-[var(--mk-line)] pt-4">
        <a href="/pricing" className="marketing-secondary">
          查看套餐
          <ArrowRight className="h-4 w-4" />
        </a>
        <button type="button" onClick={logout} className="marketing-secondary">
          <LogOut className="h-4 w-4" />
          退出管理
        </button>
      </div>
    </section>
  );
};
