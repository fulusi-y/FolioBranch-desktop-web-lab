import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { AppearanceProvider, migrateLegacyAppearancePreferences } from './appearance';
import { DesktopContextMenuHost } from './components/ui/DesktopContextMenuHost';
import { bootstrapExtensions } from './extensions';
import { bootstrapDictation } from './features/dictation/register';
import { DesktopMemoWidget } from './features/capture/DesktopMemoWidget.tsx';
import { TrayMenu } from './features/layout/TrayMenu.tsx';
import { AuthEntitlementsProvider } from './hooks/useAuthEntitlements.tsx';
import { CheckoutPage } from './pages/CheckoutPage.tsx';
import { LicensePage } from './pages/LicensePage.tsx';
import { PricingPage } from './pages/PricingPage.tsx';
import { applyNativeWindowTheme } from './lib/windowTheme';
import './index.css';
import 'katex/dist/katex.min.css';

bootstrapExtensions();
migrateLegacyAppearancePreferences();

const surface = (window as Window & { __FOLIOBRANCH_SURFACE__?: string }).__FOLIOBRANCH_SURFACE__;

if (surface === 'memo-widget') {
  // The desktop memo widget is a transparent frameless Tauri window; keep the
  // document background transparent so only the rounded panel/icon is visible.
  document.documentElement.classList.add('desktop-widget-surface');
  createRoot(document.getElementById('root')!).render(
    <>
      <AppearanceProvider>
        <DesktopMemoWidget />
      </AppearanceProvider>
      <DesktopContextMenuHost />
    </>
  );
} else if (surface === 'tray-menu') {
  document.documentElement.classList.add('desktop-tray-surface');
  createRoot(document.getElementById('root')!).render(
    <>
      <AppearanceProvider>
        <TrayMenu />
      </AppearanceProvider>
      <DesktopContextMenuHost />
    </>
  );
} else {
  // public/theme-init.js has already resolved the saved light/dark mode on <html>.
  // Sync the native title bar before React renders to minimize the initial mismatch.
  applyNativeWindowTheme(document.documentElement.classList.contains('dark'));

  bootstrapDictation();

  const route = window.location.pathname.replace(/\/+$/, '');
  const isCheckoutPage = route === '/checkout';
  const isLicensePage = route === '/license';
  const isPricingPage = route === '/pricing';

  createRoot(document.getElementById('root')!).render(
    <>
      {isCheckoutPage ? (
        <CheckoutPage />
      ) : isLicensePage ? (
        <LicensePage />
      ) : isPricingPage ? (
        <PricingPage />
      ) : (
        <AuthEntitlementsProvider>
          <App />
        </AuthEntitlementsProvider>
      )}
      <DesktopContextMenuHost />
    </>
  );
}
