import { buildPersonalWorkspace } from './seedPersonal';
import { buildShowcaseWorkspace } from './seedShowcase';
import type { SandboxState } from './types';
import { hoursAgo } from './utils';

export function buildSeedState(): SandboxState {
  const personalWs = buildPersonalWorkspace();
  const showcaseWs = buildShowcaseWorkspace();

return {
  version: 1,
  activeWorkspaceId: 'personal',
  workspaces: [personalWs, showcaseWs],
  appState: {
    isNewUser: false,
    onboardingCompletedAt: null,
    iconPack: 'duotone-craft',
    showRailLabels: false,
  },
  ingestToken: 'fb_sandbox_demo_token_readonly_local',
  tokenUpdatedAt: hoursAgo(12),
  plan: 'free',
  membershipTier: 'free',
  trialUsed: false,
  trialEndsAt: null,
  licenseExpiresAt: null,
  licenseLabel: 'Web 演示沙盒（Free 体验）',
  licenseKeyMasked: null,
  machineId: 'FB-DEV-DEMO-94C2-10A8',
  boundMachineId: null,
  boundEmail: null,
  auditLogs: [],
};
}
