import { portalRequest } from './portalClient';
import type {
  PortalDevice,
  PortalMagicLinkSession,
  PortalMe,
  PortalMembership,
  PortalOrder,
  PortalPlan,
} from './portalTypes';

export async function fetchPortalPlans(): Promise<PortalPlan[]> {
  const data = await portalRequest<{ plans: PortalPlan[] }>('/v1/plans');
  return Array.isArray(data.plans) ? data.plans : [];
}

export async function requestPortalMagicLink(
  email: string,
  machineId?: string
): Promise<{ ok: boolean; expiresIn: number; devLink?: string | null }> {
  return portalRequest<{ ok: boolean; expiresIn: number; devLink?: string | null }>(
    '/v1/auth/magic-link',
    {
      method: 'POST',
      body: JSON.stringify(machineId ? { email, machineId } : { email }),
    }
  );
}

export async function verifyPortalMagicLink(token: string): Promise<PortalMagicLinkSession> {
  return portalRequest<PortalMagicLinkSession>('/v1/auth/magic-link/verify', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
}

export async function fetchPortalMe(token: string): Promise<PortalMe> {
  return portalRequest<PortalMe>('/v1/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function fetchPortalDevices(
  token: string
): Promise<{ devices: PortalDevice[] }> {
  return portalRequest<{ devices: PortalDevice[] }>('/v1/licenses/devices', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function fetchPortalOrders(
  token: string
): Promise<{ orders: PortalOrder[] }> {
  return portalRequest<{ orders: PortalOrder[] }>('/v1/orders', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function recoverPortalLicense(
  token: string,
  machineId: string,
  deviceName = 'Desktop'
): Promise<{
  certificate: string;
  membership: PortalMembership;
  seatExpiresAt: string;
  entitlements: PortalMe['entitlements'];
}> {
  return portalRequest<{
    certificate: string;
    membership: PortalMembership;
    seatExpiresAt: string;
    entitlements: PortalMe['entitlements'];
  }>('/v1/licenses/recover', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ machineId, deviceName }),
  });
}

export async function deactivatePortalDevice(
  token: string,
  machineId: string
): Promise<{ ok: boolean }> {
  return portalRequest<{ ok: boolean }>('/v1/licenses/deactivate', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ machineId }),
  });
}
