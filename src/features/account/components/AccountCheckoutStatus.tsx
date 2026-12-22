import React from 'react';
import { Check, Loader2, RefreshCw } from 'lucide-react';
import type { AccountCheckoutPhase } from '../useAccountCheckout';

interface AccountCheckoutStatusProps {
  checkoutState: AccountCheckoutPhase;
  onReopen: () => void;
  onRefresh: () => void;
}

export const AccountCheckoutStatus: React.FC<AccountCheckoutStatusProps> = ({
  checkoutState,
  onReopen,
  onRefresh,
}) => {
  return (
    <div
      className="ui-account-callout mt-5"
      data-tone={checkoutState === 'paid' ? 'success' : 'neutral'}
    >
      {checkoutState === 'paid' ? (
        <div className="flex items-start gap-2.5">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" />
          <div>
            <p className="text-xs font-medium leading-relaxed text-[var(--color-text)]">
              支付成功，授权码已自动填入下方激活框。
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
              点击「激活」完成设备绑定；激活后即可断网使用 Pro。
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs leading-relaxed text-[var(--color-text)]">
            {checkoutState === 'timeout' ? (
              <RefreshCw className="h-3.5 w-3.5 shrink-0 text-[var(--color-highlight)]" />
            ) : (
              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--color-accent)]" />
            )}
            <span>
              {checkoutState === 'timeout'
                ? '尚未确认支付，可重新打开收银台或刷新订单。'
                : '已打开官网收银台，正在等待支付完成…'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onReopen}
              className="ui-account-btn ui-account-btn-outline ui-account-btn-sm"
            >
              重新打开收银台
            </button>
            <button
              type="button"
              onClick={() => void onRefresh()}
              className="ui-account-btn ui-account-btn-accent ui-account-btn-sm"
            >
              我已完成支付
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
