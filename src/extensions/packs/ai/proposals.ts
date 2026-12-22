import { recordExtensionAudit } from '../../host/audit';
import type { ExtensionSource } from '../../host/types';

export type AIProposalStatus = 'pending' | 'applied' | 'rejected' | 'undone';

export interface AIProposal {
  id: string;
  actionKey: string;
  actionLabel: string;
  extensionId: string;
  extensionName: string;
  noteId: string;
  noteTitle: string;
  before: string;
  after: string;
  summary?: string;
  status: AIProposalStatus;
  createdAt: string;
  appliedAt?: string;
  commitHash?: string;
}

export interface CreateAIProposalInput {
  actionKey: string;
  actionLabel: string;
  extensionId: string;
  extensionName: string;
  noteId: string;
  noteTitle: string;
  before: string;
  after: string;
  summary?: string;
}

const proposals = new Map<string, AIProposal>();
let sequence = 0;

function audit(
  proposal: AIProposal,
  action: 'ai-propose' | 'ai-apply' | 'ai-reject' | 'ai-undo',
  detail?: string,
): void {
  const source: ExtensionSource = proposal.extensionId.startsWith(
    'com.foliobranch.',
  )
    ? 'builtin'
    : 'local';
  recordExtensionAudit({
    action,
    extensionId: proposal.extensionId,
    extensionName: proposal.extensionName,
    source,
    detail:
      detail ??
      `${proposal.actionLabel} · ${proposal.noteTitle || proposal.noteId}`,
  });
}

export function createAIProposal(
  input: CreateAIProposalInput,
): AIProposal {
  sequence += 1;
  const proposal: AIProposal = {
    id: `ai-${Date.now()}-${sequence}`,
    ...input,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  proposals.set(proposal.id, proposal);
  audit(proposal, 'ai-propose');
  return proposal;
}

export function getAIProposal(id: string): AIProposal | undefined {
  return proposals.get(id);
}

export function listAIProposals(): AIProposal[] {
  return [...proposals.values()];
}

export function markAIProposalApplied(
  id: string,
  commitHash?: string,
): AIProposal | null {
  const proposal = proposals.get(id);
  if (!proposal || proposal.status !== 'pending') return null;
  const next: AIProposal = {
    ...proposal,
    status: 'applied',
    appliedAt: new Date().toISOString(),
    commitHash,
  };
  proposals.set(id, next);
  audit(next, 'ai-apply', commitHash ? `提交 ${commitHash}` : undefined);
  return next;
}

export function rejectAIProposal(id: string): AIProposal | null {
  const proposal = proposals.get(id);
  if (!proposal || proposal.status !== 'pending') return null;
  const next: AIProposal = { ...proposal, status: 'rejected' };
  proposals.set(id, next);
  audit(next, 'ai-reject');
  return next;
}

export function markAIProposalUndone(id: string): AIProposal | null {
  const proposal = proposals.get(id);
  if (!proposal || proposal.status !== 'applied') return null;
  const next: AIProposal = { ...proposal, status: 'undone' };
  proposals.set(id, next);
  audit(next, 'ai-undo');
  return next;
}
