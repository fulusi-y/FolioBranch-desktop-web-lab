import { ApiError } from '../../errors';
import { computeEntitlements } from '../entitlements';
import { loadState, saveState } from '../store';
import type { EntitlementsDTO } from '../../gitkeep';

export const licenseSandbox = {
  getEntitlements(): EntitlementsDTO {
    return computeEntitlements(loadState());
  },

  startProTrial(): { ok: boolean; entitlements: EntitlementsDTO } {
    const state = loadState();
    if (state.trialUsed) {
      throw new ApiError('演示沙盒已使用过试用，可重置沙盒后重试', { status: 400 });
    }
    if (state.plan === 'pro') {
      throw new ApiError('当前已是 Pro 演示授权', { status: 400 });
    }
    const machineId = state.machineId || 'FB-DEV-DEMO-94C2-10A8';
    state.plan = 'trial';
    state.membershipTier = 'pro_trial';
    state.licenseExpiresAt = null;
    state.trialUsed = true;
    state.trialEndsAt = new Date(Date.now() + 14 * 86400 * 1000).toISOString();
    state.boundMachineId = machineId;
    state.licenseLabel = '14 天 Pro 沙盒演示试用';
    saveState(state);
    return { ok: true, entitlements: computeEntitlements(state) };
  },

  activateProLicense(licenseKey: string): { ok: boolean; entitlements: EntitlementsDTO } {
    const state = loadState();
    const clean = licenseKey.trim();
    if (!clean.startsWith('FB-PRO-')) {
      throw new ApiError('授权码格式无效（需以 FB-PRO- 开头）', { status: 400 });
    }
    let payload: Record<string, unknown> = {};
    try {
      const body = clean.slice('FB-PRO-'.length).split('.')[0];
      payload = JSON.parse(decodeURIComponent(escape(atob(body)))) as Record<string, unknown>;
    } catch {
      payload = {};
    }
    const tier = typeof payload.tier === 'string' ? payload.tier : 'pro_lifetime';
    const expiresAt = typeof payload.expiresAt === 'string' ? payload.expiresAt : null;
    const boundEmail =
      typeof payload.email === 'string' && payload.email.trim()
        ? payload.email.trim().toLowerCase()
        : state.boundEmail || null;
    const label =
      tier === 'pro_monthly'
        ? 'Pro 月度会员'
        : tier === 'pro_yearly'
          ? 'Pro 年度会员'
          : 'Pro 永久会员';
    const machineId = state.machineId || 'FB-DEV-DEMO-94C2-10A8';
    state.plan = 'pro';
    state.membershipTier = tier;
    state.licenseExpiresAt = expiresAt;
    state.boundMachineId = machineId;
    state.boundEmail = boundEmail;
    state.licenseLabel = `${label} · 沙盒演示`;
    state.licenseKeyMasked = `${clean.slice(0, 12)}••••••${clean.slice(-6)}`;
    saveState(state);
    return { ok: true, entitlements: computeEntitlements(state) };
  },

  deactivateProLicense(): { ok: boolean; entitlements: EntitlementsDTO } {
    const state = loadState();
    state.plan = 'free';
    state.membershipTier = 'free';
    state.licenseExpiresAt = null;
    state.boundMachineId = null;
    state.boundEmail = null;
    state.licenseLabel = 'Web 演示沙盒（Free 体验）';
    state.licenseKeyMasked = null;
    saveState(state);
    return { ok: true, entitlements: computeEntitlements(state) };
  },
};
