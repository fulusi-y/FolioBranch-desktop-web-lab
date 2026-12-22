import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ApiError, api } from '../lib/api';
import type { EntitlementFeatureKey, EntitlementsDTO } from '../lib/gitkeep';

export const DEFAULT_FREE_ENTITLEMENTS: EntitlementsDTO = {
  tier: 'free',
  plan: 'free',
  status: 'free',
  membershipTier: 'free',
  isPro: false,
  trialUsed: false,
  trialEligible: false,
  trialEligibilityReason: null,
  trialEndsAt: null,
  expiresAt: null,
  seatExpiresAt: null,
  graceUntil: null,
  membershipId: null,
  maxDevices: 0,
  licenseLabel: 'Free 离线免费版',
  licenseKeyMasked: null,
  cloudMode: 'local-sim',
  limits: {
    maxCustomWorkspaces: 0,
    maxBranchesPerNote: 2,
  },
  features: {
    customWorkspaces: false,
    unlimitedBranches: false,
    customThemeCss: false,
    markdownZipExport: false,
    extensionNoteClip: false,
    mcpIngestion: false,
    ingestAuditLog: false,
  },
};

interface AuthEntitlementsContextValue {
  entitlements: EntitlementsDTO;
  loading: boolean;
  upgradeModalOpen: boolean;
  highlightedFeature: EntitlementFeatureKey | null;
  openUpgradeModal: (feature?: EntitlementFeatureKey) => void;
  closeUpgradeModal: () => void;
  isProFeatureAllowed: (feature: EntitlementFeatureKey) => boolean;
  guardProFeature: (feature: EntitlementFeatureKey) => boolean;
  handlePossibleProError: (err: unknown) => boolean;
  refreshEntitlements: () => Promise<void>;
  startTrial: () => Promise<void>;
  activateLicense: (licenseKey: string) => Promise<void>;
  deactivateLicense: () => Promise<void>;
}

const AuthEntitlementsContext = createContext<AuthEntitlementsContextValue | null>(null);

export const AuthEntitlementsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [entitlements, setEntitlements] = useState<EntitlementsDTO>(DEFAULT_FREE_ENTITLEMENTS);
  const [loading, setLoading] = useState<boolean>(true);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState<boolean>(false);
  const [highlightedFeature, setHighlightedFeature] = useState<EntitlementFeatureKey | null>(null);

  const refreshEntitlements = useCallback(async () => {
    try {
      const current = await api.getEntitlements();
      setEntitlements(current);
      if ((current.isPro || current.plan === 'pro') && current.cloudMode === 'cloud-linked') {
        try {
          const refreshed = await api.refreshProLicense();
          setEntitlements(refreshed.entitlements);
        } catch {
          // Keep the cached offline certificate when refresh fails.
        }
      }
    } catch {
      // Offline / backend unavailable gracefully falls back to Free entitlements.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshEntitlements();
  }, [refreshEntitlements]);

  const openUpgradeModal = useCallback((feature?: EntitlementFeatureKey) => {
    setHighlightedFeature(feature ?? null);
    setUpgradeModalOpen(true);
  }, []);

  const closeUpgradeModal = useCallback(() => {
    setUpgradeModalOpen(false);
    setHighlightedFeature(null);
  }, []);

  const isProFeatureAllowed = useCallback(
    (feature: EntitlementFeatureKey) => Boolean(entitlements.features[feature]),
    [entitlements.features]
  );

  const guardProFeature = useCallback(
    (feature: EntitlementFeatureKey) => {
      if (entitlements.features[feature]) return true;
      openUpgradeModal(feature);
      return false;
    },
    [entitlements.features, openUpgradeModal]
  );

  const handlePossibleProError = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.code === 'PRO_REQUIRED') {
        if (err.entitlements) setEntitlements(err.entitlements);
        openUpgradeModal((err.feature as EntitlementFeatureKey | undefined) ?? undefined);
        return true;
      }
      return false;
    },
    [openUpgradeModal]
  );

  const startTrial = useCallback(async () => {
    const res = await api.startProTrial();
    setEntitlements(res.entitlements);
  }, []);

  const activateLicense = useCallback(async (licenseKey: string) => {
    const res = await api.activateProLicense(licenseKey);
    setEntitlements(res.entitlements);
  }, []);

  const deactivateLicense = useCallback(async () => {
    const res = await api.deactivateProLicense();
    setEntitlements(res.entitlements);
  }, []);

  return (
    <AuthEntitlementsContext.Provider
      value={{
        entitlements,
        loading,
        upgradeModalOpen,
        highlightedFeature,
        openUpgradeModal,
        closeUpgradeModal,
        isProFeatureAllowed,
        guardProFeature,
        handlePossibleProError,
        refreshEntitlements,
        startTrial,
        activateLicense,
        deactivateLicense,
      }}
    >
      {children}
    </AuthEntitlementsContext.Provider>
  );
};

export function useAuthEntitlements(): AuthEntitlementsContextValue {
  const ctx = useContext(AuthEntitlementsContext);
  if (!ctx) {
    throw new Error('useAuthEntitlements must be used within AuthEntitlementsProvider');
  }
  return ctx;
}
