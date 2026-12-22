import { ApiError } from '../errors';
import type { EntitlementFeatureKey, EntitlementsDTO } from '../gitkeep';
import type { SandboxState } from './types';

export function computeEntitlements(state: SandboxState): EntitlementsDTO {
  let effectivePlan = state.plan;
  if (effectivePlan === 'trial' && state.trialEndsAt && new Date(state.trialEndsAt).getTime() < Date.now()) {
    effectivePlan = 'free';
  }
  const isPro = effectivePlan === 'pro' || effectivePlan === 'trial';
  const machineId = state.machineId || 'FB-DEV-DEMO-94C2-10A8';
  const trialEligible = !state.trialUsed && effectivePlan === 'free';
  const trialEligibilityReason = state.trialUsed
    ? 'already_used'
    : effectivePlan !== 'free'
      ? 'already_pro'
      : null;
  return {
    tier: isPro ? 'pro' : 'free',
    plan: effectivePlan,
    status: effectivePlan === 'pro' ? 'active' : effectivePlan === 'trial' ? 'trialing' : 'free',
    membershipTier: state.membershipTier || effectivePlan,
    isPro,
    trialUsed: state.trialUsed,
    trialEligible,
    trialEligibilityReason,
    trialEndsAt: effectivePlan === 'trial' ? state.trialEndsAt : null,
    expiresAt:
      effectivePlan === 'trial'
        ? state.trialEndsAt
        : effectivePlan === 'pro'
          ? state.licenseExpiresAt || null
          : null,
    graceUntil: null,
    membershipId: null,
    maxDevices: isPro ? 3 : 0,
    licenseLabel: state.licenseLabel,
    licenseKeyMasked: effectivePlan === 'pro' ? state.licenseKeyMasked : null,
    machineId,
    deviceName: 'Browser-Sandbox',
    boundMachineId: isPro ? state.boundMachineId || machineId : null,
    boundEmail: state.boundEmail || null,
    cloudMode: 'local-sim',
    demoKeyEnabled: true,
    limits: {
      maxCustomWorkspaces: isPro ? null : 0,
      maxBranchesPerNote: isPro ? null : 2,
    },
    features: {
      customWorkspaces: isPro,
      unlimitedBranches: isPro,
      customThemeCss: isPro,
      markdownZipExport: isPro,
      extensionNoteClip: isPro,
      mcpIngestion: isPro,
      ingestAuditLog: isPro,
    },
  };
}

export function requirePro(state: SandboxState, feature: EntitlementFeatureKey, message: string): void {
  const ent = computeEntitlements(state);
  if (!ent.features[feature]) {
    throw new ApiError(message, {
      status: 403,
      code: 'PRO_REQUIRED',
      feature,
      entitlements: ent,
    });
  }
}
