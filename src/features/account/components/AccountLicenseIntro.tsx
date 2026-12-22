import React from 'react';
import { Check, Copy, Cpu, KeyRound } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { AccountLicenseState } from '../useAccountLicense';

interface AccountLicenseIntroProps {
  license: AccountLicenseState;
}

export const AccountLicenseIntro: React.FC<AccountLicenseIntroProps> = ({ license }) => {
  const {
    entitlements,
    isPurchased,
    isTrial,
    copiedMachine,
    handleCopyMachineId,
  } = license;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="ui-account-seal" data-tone="accent">
          <KeyRound className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-semibold text-[var(--color-text)]">授权与设备</h3>
        <span
          className={cn(
            'ui-account-chip',
            entitlements.isPro ? 'ui-account-chip-warm' : 'ui-account-chip-neutral',
          )}
        >
          {isPurchased ? '已绑定本机' : isTrial ? '试用中' : '未激活'}
        </span>
      </div>

      <p className="mt-3 max-w-[48ch] text-xs leading-relaxed text-[var(--color-text-muted)]">
        {isPurchased
          ? '当前授权已绑定本机，断网也能正常验证。更换设备前可先解绑。'
          : '购买后获得授权码；联网激活一次，之后断网可用。'}
      </p>

      {isPurchased && entitlements.boundEmail ? (
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
          授权邮箱：
          <span className="text-[var(--color-text-secondary)]">{entitlements.boundEmail}</span>
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-[var(--color-text-muted)]">
        <Cpu className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" />
        <span className="font-medium text-[var(--color-text-secondary)]">机器码</span>
        <span
          className="min-w-0 max-w-full truncate font-mono text-xs text-[var(--color-text-secondary)]"
          title={entitlements.machineId}
        >
          {entitlements.machineId || '读取中…'}
        </span>
        {entitlements.machineId ? (
          <button
            type="button"
            onClick={handleCopyMachineId}
            className="ui-account-link ui-account-link-muted"
          >
            {copiedMachine ? (
              <Check className="h-3.5 w-3.5 text-[var(--color-accent)]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copiedMachine ? '已复制' : '复制'}</span>
          </button>
        ) : null}
      </div>
    </div>
  );
};
