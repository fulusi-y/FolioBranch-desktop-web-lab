import type { NoteDetailDTO, NoteType } from './notes';

export type PlanTier = 'free' | 'pro';
export type LicensePlan =
  | 'free'
  | 'trial'
  | 'pro'
  | 'pro_trial'
  | 'pro_monthly'
  | 'pro_yearly'
  | 'pro_lifetime';
export type MembershipStatus = 'free' | 'trialing' | 'active' | 'grace' | 'expired' | 'revoked';
export type EntitlementFeatureKey =
  | 'customWorkspaces'
  | 'unlimitedBranches'
  | 'customThemeCss'
  | 'markdownZipExport'
  | 'extensionNoteClip'
  | 'mcpIngestion'
  | 'ingestAuditLog';

export interface EntitlementsDTO {
  tier: PlanTier;
  plan: LicensePlan;
  status?: MembershipStatus;
  membershipTier?: string;
  isPro: boolean;
  trialUsed: boolean;
  trialEligible?: boolean;
  trialEligibilityReason?: string | null;
  trialEndsAt: string | null;
  expiresAt?: string | null;
  seatExpiresAt?: string | null;
  graceUntil?: string | null;
  membershipId?: string | null;
  maxDevices?: number;
  licenseLabel: string;
  licenseKeyMasked: string | null;
  machineId?: string;
  deviceName?: string;
  boundMachineId?: string | null;
  boundEmail?: string | null;
  cloudMode?: 'cloud-linked' | 'local-sim';
  demoKeyEnabled?: boolean;
  limits: {
    maxCustomWorkspaces: number | null;
    maxBranchesPerNote: number | null;
  };
  features: Record<EntitlementFeatureKey, boolean>;
}

export interface IngestAuditLogDTO {
  id: string;
  sourceKind: string;
  noteType: string;
  noteId: string;
  title: string;
  workspaceId: string;
  workspaceName: string;
  sourceUrl: string | null;
  sourceDomain: string | null;
  tokenId?: string | null;
  tokenLabel?: string | null;
  clientKind?: string | null;
  createdAt: string;
}

export interface AccessTokenDTO {
  id: string;
  label: string;
  clientKind: 'extension' | 'mcp' | 'api';
  scopes: string[];
  prefix: string;
  audience?: string;
  principalId?: string;
  isDefault: boolean;
  createdAt: string | null;
  lastUsedAt: string | null;
  expiresAt?: string | null;
  revokedAt?: string | null;
}

export interface IntegrationsInfoDTO {
  ingestToken: string;
  tokenSource: 'tokens' | 'env';
  tokenUpdatedAt: string;
  tokens?: AccessTokenDTO[];
  entitlements?: EntitlementsDTO;
  endpoints: {
    ingest: string;
    meta: string;
    context?: string;
    logs?: string;
    extensionDownload: string;
  };
  extension: {
    name: string;
    version: string;
    directory: string;
  };
}

export interface IngestCapabilitiesDTO {
  contextRead: boolean;
  ingestMemo: boolean;
  ingestNote: boolean;
  auditRead: boolean;
}

export interface IngestMetaDTO {
  ok: boolean;
  principal?: { id: string; kind: string; displayName: string };
  role?: PlanTier;
  tier?: PlanTier;
  isPro?: boolean;
  status?: string;
  audience?: string;
  token?: {
    id: string | null;
    label: string;
    clientKind: string;
    scopes: string[];
    prefix: string;
    createdAt: string | null;
    lastUsedAt: string | null;
  };
  capabilities?: IngestCapabilitiesDTO;
  activeWorkspaceId: string;
  targetWorkspaceId: string;
  workspaces: Array<{ id: string; name: string; kind: string; isActive: boolean }>;
  labels: Array<{ id: string; name: string; noteCount: number }>;
  folders: Array<{ id: string; name: string; parentId: string | null }>;
}

export interface IngestPayload {
  type?: NoteType;
  title?: string;
  content?: string;
  comment?: string;
  contentFormat?: 'quote' | 'raw';
  source?: {
    kind?: string;
    url?: string;
    title?: string;
    domain?: string;
  };
  labels?: string[];
  workspaceId?: string;
  folderId?: string | null;
  color?: string;
  pinned?: boolean;
  commitMessage?: string;
}

export interface IngestResponseDTO {
  ok: boolean;
  workspace: { id: string; name: string };
  source: { kind: string; url: string | null; title: string | null };
  note: NoteDetailDTO;
}
