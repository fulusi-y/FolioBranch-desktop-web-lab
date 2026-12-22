import React from 'react';
import { openDesktopDownloadModal } from '../features/distribution/DesktopDownloadDialog';
import {
  MarketingFooter,
  MarketingHeader,
  MarketingPage,
} from '../features/marketing/MarketingChrome';
import { WelcomeDownloadSection } from '../features/welcome/components/WelcomeDownloadSection';
import { WelcomeHeroSection } from '../features/welcome/components/WelcomeHeroSection';
import { WelcomeIntegrationsSection } from '../features/welcome/components/WelcomeIntegrationsSection';
import { WelcomeMechanismsSection } from '../features/welcome/components/WelcomeMechanismsSection';
import { WelcomeOwnershipSection } from '../features/welcome/components/WelcomeOwnershipSection';
import { WelcomePricingSection } from '../features/welcome/components/WelcomePricingSection';
import { WelcomeProductSection } from '../features/welcome/components/WelcomeProductSection';
import { WelcomeWorkbenchSection } from '../features/welcome/components/WelcomeWorkbenchSection';
import type { WelcomePageProps } from '../features/welcome/welcomeModel';
import { useWelcomePage } from '../features/welcome/useWelcomePage';

export type { WelcomePageProps };

export const WelcomePage: React.FC<WelcomePageProps> = (props) => {
  const { onOpenExtensionsSettings } = props;
  const welcome = useWelcomePage(props);

  return (
    <MarketingPage>
      <MarketingHeader
        current="home"
        onEnterWorkbench={welcome.handleEnterWorkbench}
        onDownload={() => openDesktopDownloadModal()}
      />

      <main>
        <WelcomeHeroSection
          isSandbox={welcome.isSandbox}
          isNewUser={welcome.isNewUser}
          enterLabel={welcome.enterLabel}
          onEnterWorkbench={welcome.handleEnterWorkbench}
        />

        <WelcomeProductSection />

        <WelcomeMechanismsSection />

        <WelcomeWorkbenchSection onEnterWorkbench={welcome.handleEnterWorkbench} />

        <WelcomeOwnershipSection />

        <WelcomeIntegrationsSection
          extensionDownloadUrl={welcome.extensionDownloadUrl}
          onOpenExtensionsSettings={onOpenExtensionsSettings}
        />

        <WelcomePricingSection />

        <WelcomeDownloadSection />
      </main>

      <MarketingFooter />
    </MarketingPage>
  );
};
