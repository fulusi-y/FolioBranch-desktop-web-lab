import React from 'react';
import { AccountLicenseBody } from './AccountLicenseBody';
import { AccountLicenseIntro } from './AccountLicenseIntro';
import type { AccountLicenseCardProps } from '../accountLicenseModel';
import { useAccountLicense } from '../useAccountLicense';

export type { AccountLicenseCardProps };

export const AccountLicenseCard: React.FC<AccountLicenseCardProps> = (props) => {
  const license = useAccountLicense(props);

  if (!license.isRow) {
    return (
      <div className="ui-account-section ui-account-card-compact space-y-3">
        <AccountLicenseIntro license={license} />
        <div className="border-t border-[var(--color-border-subtle)] pt-3">
          <AccountLicenseBody license={license} />
        </div>
      </div>
    );
  }

  return (
    <section
      id="account-license-section"
      className="ui-account-section ui-account-license grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,340px)] lg:gap-0"
    >
      <div className="min-w-0 lg:pr-8">
        <AccountLicenseIntro license={license} />
      </div>
      <div className="min-w-0 border-t border-[var(--color-border-subtle)] pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
        <AccountLicenseBody license={license} />
      </div>
    </section>
  );
};
