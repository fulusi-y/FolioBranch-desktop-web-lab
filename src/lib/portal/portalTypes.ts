import type { DesktopReleaseChannel } from '../../config/releases';

export interface PortalReleasesManifest {
  version: string;
  extensionDownloadUrl: string;
  channels: DesktopReleaseChannel[];
  source: 'portal-api' | 'static-config';
}

export interface PortalPlan {
  code: string;
  tier: string;
  term: string;
  durationDays: number | null;
  priceCents: number | null;
  currency: string;
  maxDevices: number;
  label: string;
  features: Record<string, boolean>;
  limits: Record<string, unknown>;
}

export interface PortalCheckoutSession {
  orderId: string;
  status: string;
  email: string;
  planCode: string;
  plan: PortalPlan | null;
  licenseCode: string | null;
  amountCents: number;
  currency: string;
  client: string | null;
  devMode: boolean;
  paidAt: string | null;
  fulfilledAt: string | null;
}

export interface CreatedPortalCheckoutSession {
  orderId: string;
  checkoutToken: string;
  checkoutUrl: string;
  email: string;
  plan: PortalPlan;
}

export interface PortalUser {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
  emailVerifiedAt?: string | null;
}

export interface PortalMembership {
  id: string;
  tier: string;
  plan: string;
  status: string;
  isPro: boolean;
  source: string;
  startedAt: string | null;
  expiresAt: string | null;
  graceUntil: string | null;
  maxDevices: number;
  label: string;
}

export interface PortalMe {
  authenticated: boolean;
  user: PortalUser | null;
  membership: PortalMembership | null;
  entitlements: {
    tier: string;
    plan: string;
    status: string;
    isPro: boolean;
    trialUsed: boolean;
    trialEligible: boolean;
    trialEligibilityReason: string | null;
    trialEndsAt: string | null;
    expiresAt: string | null;
    graceUntil: string | null;
    maxDevices: number;
    licenseLabel: string;
    features: Record<string, boolean>;
    limits: Record<string, unknown>;
  };
}

export interface PortalMagicLinkSession {
  token: string;
  user: PortalUser;
  membership: PortalMembership | null;
  entitlements: PortalMe['entitlements'];
}

export interface PortalDevice {
  id: string;
  machineId: string;
  deviceName: string;
  activatedAt: string | null;
  lastSeenAt: string | null;
  seatExpiresAt: string | null;
}

export interface PortalOrder {
  id: string;
  email: string;
  planCode: string;
  provider: string;
  status: string;
  licenseCode: string | null;
  amountCents: number;
  currency: string;
  paidAt: string | null;
  createdAt: string;
  client: string | null;
}
