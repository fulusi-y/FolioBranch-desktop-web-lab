import React, { useEffect } from 'react';
import { ArrowRight, Crown, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useAuthEntitlements } from '../../hooks/useAuthEntitlements';
import { AccountProContent } from './components/AccountProContent';

interface AccountProDialogProps {
  onOpenAccountSettings?: () => void;
}

export const AccountProDialog: React.FC<AccountProDialogProps> = ({
  onOpenAccountSettings,
}) => {
  const { upgradeModalOpen, highlightedFeature, closeUpgradeModal } = useAuthEntitlements();

  useEffect(() => {
    if (!upgradeModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeUpgradeModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [upgradeModalOpen, closeUpgradeModal]);

  if (!upgradeModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-overlay)] p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeUpgradeModal();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Crown className="h-4 w-4 text-[var(--color-highlight)]" />
            <h2 className="font-serif-editorial text-base font-semibold text-[var(--color-text)]">
              解锁 FolioBranch Pro
            </h2>
          </div>
          <button
            type="button"
            onClick={closeUpgradeModal}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
            aria-label="关闭弹窗"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <AccountProContent
            highlightedFeature={highlightedFeature}
            variant="dialog"
          />
        </div>

        {onOpenAccountSettings ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-3">
            <span className="text-2xs text-[var(--color-text-muted)]">
              授权管理与完整能力对比在设置页
            </span>
            <Button
              size="sm"
              onClick={() => {
                closeUpgradeModal();
                onOpenAccountSettings();
              }}
            >
              前往授权设置
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
};
