import React from 'react';
import { Check, Copy, Cpu } from 'lucide-react';
import type { LicensePortalState } from '../useLicensePortal';

interface LicenseRecoveryPanelProps {
  portal: LicensePortalState;
}

export const LicenseRecoveryPanel: React.FC<LicenseRecoveryPanelProps> = ({ portal }) => {
  const {
    targetMachineId,
    hasMembership,
    recovering,
    recoverCurrentDevice,
    recoveredCode,
    copiedRecovered,
    copyRecoveredCode,
  } = portal;

  return (
    <section className="marketing-card p-6 md:p-7 lg:col-span-12">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="marketing-label">RECOVER · 当前设备</div>
          <div className="mt-2.5 flex items-center gap-2">
            <Cpu className="h-4 w-4 text-[var(--mk-ink-soft)]" />
            <h2 className="text-[15px] font-semibold text-[var(--mk-ink)]">
              当前桌面设备恢复
            </h2>
          </div>
        </div>
        <span className="rounded-full border border-[var(--mk-line)] px-2.5 py-1 text-2xs text-[var(--mk-muted)]">
          本机机器码
        </span>
      </div>
      <p className="mt-2 max-w-[86ch] text-xs leading-6 text-[var(--mk-ink-soft)]">
        检测到桌面端机器码：
        <code className="break-all font-mono text-2xs text-[var(--mk-ink)]">
          {targetMachineId}
        </code>
        。可把当前会员重新签发为绑定该设备的离线授权证书（最多 3 台设备，席位已满时请先解绑旧设备）。
      </p>
      {hasMembership ? (
        <div className="mt-4 space-y-3">
          <button
            type="button"
            disabled={recovering}
            onClick={() => void recoverCurrentDevice()}
            className="marketing-primary disabled:opacity-50"
          >
            {recovering ? '正在签发…' : '为本机重新签发离线授权证书'}
          </button>
          {recoveredCode ? (
            <div className="mk-credential">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="max-w-[70ch] text-xs leading-6 text-[var(--mk-ink-soft)]">
                  离线授权证书已生成。复制后回到桌面端「授权与设备」粘贴激活，即可离线使用 Pro。
                </p>
                <span className="mk-issued-seal shrink-0" aria-hidden="true">
                  <Check className="h-4 w-4" />
                  <span>已签发</span>
                </span>
              </div>
              <div className="mk-perforation my-4" aria-hidden="true" />
              <code className="block max-h-28 overflow-y-auto break-all rounded-lg border border-[var(--mk-line)] bg-[var(--mk-bg)] p-3 font-mono text-2xs leading-5 text-[var(--mk-ink)]">
                {recoveredCode}
              </code>
              <button
                type="button"
                onClick={() => void copyRecoveredCode()}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--mk-line)] px-3 py-1.5 text-2xs font-medium text-[var(--mk-ink)] transition-colors hover:bg-[var(--mk-bg)]"
              >
                {copiedRecovered ? (
                  <Check className="h-3 w-3 text-[var(--color-accent)]" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {copiedRecovered ? '已复制' : '复制离线授权证书'}
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="mt-3 text-xs leading-6 text-[var(--mk-ink-soft)]">
          当前邮箱没有可恢复的 Pro 会员。请确认使用的是购买邮箱。
        </p>
      )}
    </section>
  );
};
