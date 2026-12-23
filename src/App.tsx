/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Toaster } from 'sonner';
import { AppearanceProvider } from './appearance';
import { AccountProDialog } from './features/account/AccountProDialog';
import { AppWorkspaceShell } from './features/appShell/AppWorkspaceShell';
import { SettingsDialog } from './features/appShell/SettingsDialog';
import { useAppShell } from './features/appShell/useAppShell';
import { DesktopDownloadDialog } from './features/distribution/DesktopDownloadDialog';
import { SandboxHud } from './features/distribution/SandboxHud';
import { SampleWorkspaceNotice } from './features/distribution/SampleWorkspaceNotice';
import { SpeechProvider } from './features/dictation/SpeechProvider';
import { DesktopWelcomePage } from './pages/DesktopWelcomePage';
import { WelcomePage } from './pages/WelcomePage';

export default function App() {
  const shell = useAppShell();
  const {
    isDark,
    ws,
    desktopShell,
    editableWorkspace,
    switchToEditableWorkspace,
    openSettingsDialog,
    openWorkspaceSettings,
    openAccountSettings,
  } = shell;
  const openExtensionsSettings = () => {
    ws.closeWelcome();
    openSettingsDialog('extensions');
  };

  return (
    <AppearanceProvider>
      <SpeechProvider>
        <div
          className={`w-screen bg-[var(--color-bg)] text-[var(--color-text)] ${
            ws.welcomeOpen && !desktopShell
              ? 'min-h-screen overflow-x-hidden'
              : 'h-screen overflow-hidden'
          }`}
        >
          <Toaster
            position="bottom-right"
            theme={isDark ? 'dark' : 'light'}
            toastOptions={{
              classNames: {
                toast:
                  'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-lg text-xs',
              },
            }}
          />

          {ws.welcomeOpen ? (
            desktopShell ? (
              <DesktopWelcomePage
                isNewUser={ws.isNewUser}
                onComplete={ws.closeWelcome}
                onOpenExtensionsSettings={openExtensionsSettings}
              />
            ) : (
              <WelcomePage
                isNewUser={ws.isNewUser}
                onComplete={ws.closeWelcome}
                onOpenExtensionsSettings={openExtensionsSettings}
              />
            )
          ) : (
            <div className="flex h-full w-full flex-col overflow-hidden">
              <SandboxHud onReturnToSite={ws.openWelcome} onResetDemo={ws.resetDemo} />
              {ws.isSampleWorkspace ? (
                <SampleWorkspaceNotice
                  workspaceName={ws.activeWorkspace?.name ?? '示例工作区'}
                  editableWorkspaceName={editableWorkspace?.name ?? null}
                  onSwitchToEditable={switchToEditableWorkspace}
                  onOpenWorkspaceSettings={openWorkspaceSettings}
                />
              ) : null}
              <div className="min-h-0 flex-1 overflow-hidden">
                <AppWorkspaceShell shell={shell} />
              </div>
            </div>
          )}

          <SettingsDialog shell={shell} />
          <AccountProDialog onOpenAccountSettings={openAccountSettings} />
          <DesktopDownloadDialog onEnterDemoWorkspace={ws.closeWelcome} />
        </div>
      </SpeechProvider>
    </AppearanceProvider>
  );
}
