import { invoke } from '@tauri-apps/api/core';
import { browserSandbox } from '../browserSandbox';
import { ApiError } from '../errors';
import type { EntitlementsDTO } from '../gitkeep';
import { getPortalApiBaseUrl } from '../portalApi';
import { isTauriRuntime } from '../runtimeEngine';
import { isSandbox, request } from './core';

export const licenseApi = {
  async getEntitlements(): Promise<EntitlementsDTO> {
    if (await isSandbox()) return browserSandbox.getEntitlements();
    return request<EntitlementsDTO>('/api/entitlements');
  },

  async startProTrial(): Promise<{ ok: boolean; entitlements: EntitlementsDTO }> {
    if (await isSandbox()) return browserSandbox.startProTrial();
    return request<{ ok: boolean; entitlements: EntitlementsDTO }>('/api/license/trial', {
      method: 'POST',
    });
  },

  async refreshProLicense(): Promise<{ ok: boolean; entitlements: EntitlementsDTO }> {
    if (await isSandbox()) {
      return { ok: true, entitlements: browserSandbox.getEntitlements() };
    }
    return request<{ ok: boolean; entitlements: EntitlementsDTO }>('/api/license/refresh', {
      method: 'POST',
    });
  },

  async createCheckoutSession(payload: {
    email: string;
    planCode: string;
    machineId: string;
  }): Promise<{
    orderId: string;
    checkoutToken: string;
    checkoutUrl: string;
    email: string;
    plan: unknown;
  }> {
    if (isTauriRuntime()) {
      return invoke('create_checkout_session', payload);
    }
    const base = getPortalApiBaseUrl();
    const res = await fetch(`${base}/v1/checkout/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, client: 'desktop' }),
    });
    const data = (await res.json()) as Record<string, unknown>;
    if (!res.ok) {
      throw new ApiError(String(data.error || '创建结算会话失败'), {
        status: res.status,
        code: typeof data.code === 'string' ? data.code : undefined,
      });
    }
    return data as never;
  },

  async getCheckoutSession(token: string): Promise<{
    orderId: string;
    status: string;
    licenseCode: string | null;
    planCode: string;
    email: string;
  }> {
    if (isTauriRuntime()) {
      return invoke('get_checkout_session', { token });
    }
    const base = getPortalApiBaseUrl();
    const res = await fetch(
      `${base}/v1/checkout/sessions/${encodeURIComponent(token)}`
    );
    const data = (await res.json()) as Record<string, unknown>;
    if (!res.ok) {
      throw new ApiError(String(data.error || '查询订单失败'), { status: res.status });
    }
    return data as never;
  },

  async activateProLicense(
    licenseKey: string
  ): Promise<{ ok: boolean; entitlements: EntitlementsDTO }> {
    if (await isSandbox()) return browserSandbox.activateProLicense(licenseKey);
    return request<{ ok: boolean; entitlements: EntitlementsDTO }>('/api/license/activate', {
      method: 'POST',
      body: JSON.stringify({ licenseKey }),
    });
  },

  async deactivateProLicense(): Promise<{ ok: boolean; entitlements: EntitlementsDTO }> {
    if (await isSandbox()) return browserSandbox.deactivateProLicense();
    return request<{ ok: boolean; entitlements: EntitlementsDTO }>('/api/license/deactivate', {
      method: 'POST',
    });
  },
};
