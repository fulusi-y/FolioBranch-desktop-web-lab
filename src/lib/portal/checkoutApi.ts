import { portalRequest } from './portalClient';
import type {
  CreatedPortalCheckoutSession,
  PortalCheckoutSession,
} from './portalTypes';

export async function createPortalCheckoutSession(payload: {
  email: string;
  planCode: string;
  client: 'web' | 'desktop';
  machineId?: string;
}): Promise<CreatedPortalCheckoutSession> {
  return portalRequest<CreatedPortalCheckoutSession>('/v1/checkout/sessions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchPortalCheckoutSession(
  token: string
): Promise<PortalCheckoutSession> {
  return portalRequest<PortalCheckoutSession>(
    `/v1/checkout/sessions/${encodeURIComponent(token)}`
  );
}

export async function payPortalCheckoutSession(
  token: string,
  channel: string
): Promise<{ status: string; licenseCode: string | null; plan?: string; alreadyProcessed?: boolean }> {
  return portalRequest<{
    status: string;
    licenseCode: string | null;
    plan?: string;
    alreadyProcessed?: boolean;
  }>(`/v1/checkout/sessions/${encodeURIComponent(token)}/pay`, {
    method: 'POST',
    body: JSON.stringify({ channel }),
  });
}

export function formatPortalPrice(
  priceCents: number | null | undefined,
  currency: string | null | undefined
): string {
  if (!priceCents || !currency) return '价格待定';
  try {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(priceCents / 100);
  } catch {
    return `${currency} ${(priceCents / 100).toFixed(2)}`;
  }
}
