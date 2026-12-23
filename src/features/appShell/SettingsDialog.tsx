import React, { useEffect } from 'react';
import { useAuthEntitlements } from '../../hooks/useAuthEntitlements';
import { cn } from '../../lib/utils';
import { SettingsPage } from '../../pages/SettingsPage';
import type { AppShellState } from './useAppShell';

interface SettingsDialogProps {
  shell: AppShellState;
}

export const SettingsDialog: React.FC<SettingsDialogProps> = ({ shell }) => {
  const {
    ws,
    settingsDialogOpen,
    closeSettingsDialog,
    openSettingsAsPage,
    workspaceCreatorRequest,
    resetWorkspaceCreatorRequest,
  } = shell;
  const { upgradeModalOpen } = useAuthEntitlements();

  const hasHigherOverlay =
    upgradeModalOpen || ws.commandOpen || ws.quickCaptureOpen || Boolean(ws.activeMemoId);

  useEffect(() => {
    if (!settingsDialogOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !hasHigherOverlay) {
        e.preventDefault();
        closeSettingsDialog();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [settingsDialogOpen, hasHigherOverlay, closeSettingsDialog]);

  if (!settingsDialogOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[45] flex items-center justify-center bg-[var(--color-overlay)] p-2.5 backdrop-blur-[3px] sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeSettingsDialog();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="偏好设置"
    >
      <div
        className={cn(
          'flex h-[min(86vh,780px)] w-full flex-col overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--color-border)_76%,transparent)] bg-[color-mix(in_srgb,var(--color-bg)_92%,transparent)] shadow-[0_24px_80px_-16px_rgb(0_0_0_/_0.30)] backdrop-blur-xl transition-[max-width] duration-200',
          ws.settingsSection === 'theme' ? 'max-w-[1220px]' : 'max-w-[1040px]',
        )}
      >
        <SettingsPage
          variant="dialog"
          section={ws.settingsSection}
          onChangeSection={ws.setSettingsSection}
          activeWorkspace={ws.activeWorkspace}
          workspaces={ws.workspaces}
          onSwitchWorkspace={ws.switchWorkspace}
          onCreateWorkspace={ws.createWorkspace}
          onResetDemo={ws.resetDemo}
          isNewUser={ws.isNewUser}
          onOpenWelcome={() => {
            closeSettingsDialog();
            ws.openWelcome();
          }}
          onResetOnboarding={() => {
            closeSettingsDialog();
            void ws.resetOnboarding();
          }}
          labelCount={ws.labels.length}
          latestActivityAt={ws.timeline[0]?.createdAt ?? null}
          openCreatorRequest={workspaceCreatorRequest}
          onCreatorRequestHandled={resetWorkspaceCreatorRequest}
          onClose={closeSettingsDialog}
          onOpenFullPage={openSettingsAsPage}
        />
      </div>
    </div>
  );
};
