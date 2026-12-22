import React from 'react';
import { Toaster } from 'sonner';
import {
  DesktopDownloadDialog,
  openDesktopDownloadModal,
} from '../features/distribution/DesktopDownloadDialog';
import {
  MarketingFooter,
  MarketingHeader,
  MarketingPage,
  useMarketingTitle,
} from '../features/marketing/MarketingChrome';
import { PricingCompareSection } from '../features/pricing/components/PricingCompareSection';
import { PricingDownloadSection } from '../features/pricing/components/PricingDownloadSection';
import { PricingFaqSection } from '../features/pricing/components/PricingFaqSection';
import { PricingHeroSection } from '../features/pricing/components/PricingHeroSection';
import { PricingPlansSection } from '../features/pricing/components/PricingPlansSection';
import { PricingPurchaseDialog } from '../features/pricing/components/PricingPurchaseDialog';
import { usePricingPage } from '../features/pricing/usePricingPage';

export const PricingPage: React.FC = () => {
  useMarketingTitle('定价 · FolioBranch');
  const pricing = usePricingPage();

  return (
    <MarketingPage>
      <Toaster
        position="bottom-right"
        theme={pricing.isDark ? 'dark' : 'light'}
        toastOptions={{
          classNames: {
            toast:
              'border border-[var(--mk-line)] bg-[var(--mk-surface)] text-[var(--mk-ink)] shadow-lg text-xs',
          },
        }}
      />
      <DesktopDownloadDialog />
      <MarketingHeader
        current="pricing"
        onDownload={() => openDesktopDownloadModal()}
      />

      <main>
        <PricingHeroSection />

        <PricingPlansSection
          loading={pricing.loading}
          loadError={pricing.loadError}
          loadPlans={pricing.loadPlans}
          byCode={pricing.byCode}
          onSelect={pricing.setSelected}
        />

        <PricingCompareSection />

        <PricingFaqSection />

        <PricingDownloadSection />
      </main>

      <MarketingFooter />

      {pricing.selected ? <PricingPurchaseDialog pricing={pricing} /> : null}
    </MarketingPage>
  );
};
