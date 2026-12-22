import React, { useCallback, useState } from 'react';
import { Crown } from 'lucide-react';
import type { EntitlementFeatureKey } from '../../../lib/gitkeep';
import { AccountLicenseCard } from './AccountLicenseCard';
import { AccountPlanHero } from './AccountPlanHero';
import { AccountPlanMatrix } from './AccountPlanMatrix';
import { AccountPlans } from './AccountPlans';
import { FEATURE_LABELS } from '../plan';

interface AccountProContentProps {
  highlightedFeature?: EntitlementFeatureKey | null;
  variant?: 'page' | 'dialog';
}

export const AccountProContent: React.FC<AccountProContentProps> = ({
  highlightedFeature,
  variant = 'page',
}) => {
  const isDialog = variant === 'dialog';
  const [licensePrefill, setLicensePrefill] = useState<string | null>(null);

  const revealLicense = useCallback(() => {
    const selector = isDialog
      ? '[data-account-license-input-dialog]'
      : '[data-account-license-input]';
    const input = document.querySelector<HTMLInputElement>(selector);
    const section = isDialog ? input : document.getElementById('account-license-section');
    (section ?? input)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      input?.focus({ preventScroll: true });
    }, 280);
  }, [isDialog]);

  const openComparison = useCallback(() => {
    const details = document.getElementById('account-plan-matrix');
    if (details instanceof HTMLDetailsElement) details.open = true;
    details?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const alert = highlightedFeature ? (
    <div className="ui-account-alert">
      <Crown className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-highlight)]" />
      <p>
        <span className="font-semibold">「{FEATURE_LABELS[highlightedFeature]}」</span>{' '}
        属于 Pro 能力。可开启 14 天试用，或输入授权码立即解锁。
      </p>
    </div>
  ) : null;

  if (isDialog) {
    return (
      <div className="ui-account-scope space-y-4">
        {alert}
        <AccountPlanHero variant="dialog" onManageLicense={revealLicense} />
        <AccountLicenseCard layout="card" />
        <AccountPlanMatrix highlightedFeature={highlightedFeature} limit={4} />
      </div>
    );
  }

  return (
    <div className="ui-account-scope ui-account-stack">
      {alert}
      <AccountPlanHero
        onManageLicense={revealLicense}
        onCompare={openComparison}
      />

      <AccountPlans
        onExistingCode={revealLicense}
        onPurchased={(licenseCode) => {
          setLicensePrefill(licenseCode);
          window.setTimeout(revealLicense, 150);
        }}
      />

      <AccountLicenseCard layout="row" prefillLicenseKey={licensePrefill} />

      <AccountPlanMatrix collapsible highlightedFeature={highlightedFeature} />
    </div>
  );
};
