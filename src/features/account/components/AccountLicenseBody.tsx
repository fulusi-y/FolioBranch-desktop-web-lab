import React from 'react';
import { CheckCircle2, KeyRound } from 'lucide-react';
import { formatDateTime } from '../../../lib/gitkeep';
import { openExternalUrl } from '../../../lib/openExternal';
import { ACCOUNT_LICENSE_INPUT_CLASS } from '../accountLicenseModel';
import type { AccountLicenseState } from '../useAccountLicense';

interface AccountLicenseBodyProps {
  license: AccountLicenseState;
}

export const AccountLicenseBody: React.FC<AccountLicenseBodyProps> = ({ license }) => {
  const {
    entitlements,
    isSandbox,
    inputId,
    manageUrl,
    licenseInput,
    setLicenseInput,
    licenseBusy,
    refreshing,
    licenseError,
    setLicenseError,
    isPurchased,
    isTrial,
    handleActivateKey,
    handleRefresh,
    handleDeactivate,
  } = license;

  if (isPurchased) {
    return (
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-medium text-[var(--color-text)]">
              {entitlements.licenseLabel}
            </div>
            <div className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
              {entitlements.licenseKeyMasked
                ? `授权码 ${entitlements.licenseKeyMasked}`
                : '本机离线授权'}
              {entitlements.expiresAt
                ? ` · 会员有效期至 ${formatDateTime(entitlements.expiresAt)}`
                : ' · 会员长期有效'}
            </div>
            {entitlements.seatExpiresAt ? (
              <div className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
                离线席位续期至 {formatDateTime(entitlements.seatExpiresAt)}（联网自动刷新）
              </div>
            ) : null}
          </div>
          <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[var(--color-accent)]" />
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {manageUrl ? (
            <button
              type="button"
              onClick={() => void openExternalUrl(manageUrl)}
              className="ui-account-link"
            >
              管理设备与授权
            </button>
          ) : null}
          <button
            type="button"
            disabled={refreshing}
            onClick={() => void handleRefresh()}
            className="ui-account-link ui-account-link-muted"
          >
            {refreshing ? '刷新中…' : '刷新授权'}
          </button>
          <button
            type="button"
            disabled={licenseBusy}
            onClick={handleDeactivate}
            className="ui-account-link ui-account-link-danger"
          >
            解绑本机并切回 Free
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {isTrial && entitlements.trialEndsAt ? (
        <p className="text-xs leading-relaxed text-[var(--color-text-muted)]">
          试用至 {formatDateTime(entitlements.trialEndsAt)}，可随时输入授权码转为正式版。
        </p>
      ) : null}

      <div>
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-[var(--color-text-secondary)]"
        >
          已有授权码
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            id={inputId}
            type="text"
            value={licenseInput}
            onChange={(e) => {
              setLicenseInput(e.target.value);
              if (licenseError) setLicenseError(null);
            }}
            placeholder="FB-PRO-... 或 FB-KEY-..."
            aria-invalid={licenseError ? true : undefined}
            data-account-license-input={license.isRow ? '' : undefined}
            data-account-license-input-dialog={license.isRow ? undefined : ''}
            className={ACCOUNT_LICENSE_INPUT_CLASS}
          />
          <button
            type="button"
            disabled={licenseBusy || !licenseInput.trim()}
            onClick={handleActivateKey}
            className="ui-account-btn ui-account-btn-accent shrink-0"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>{licenseBusy ? '处理中…' : '激活'}</span>
          </button>
        </div>
      </div>

      {licenseError ? (
        <p role="alert" className="text-xs leading-relaxed text-[var(--color-danger)]">
          {licenseError}
        </p>
      ) : null}

      <p className="max-w-[48ch] text-xs leading-relaxed text-[var(--color-text-muted)]">
        {isSandbox
          ? '演示环境：可粘贴 FB-PRO 演示码。'
          : 'FB-PRO 离线证书直接验签；FB-KEY 官网激活码首次联网绑定本机后签发离线证书，之后断网可用。'}
      </p>

      {manageUrl ? (
        <button
          type="button"
          onClick={() => void openExternalUrl(manageUrl)}
          className="ui-account-link"
        >
          已购买？管理设备与找回授权
        </button>
      ) : null}
    </div>
  );
};
