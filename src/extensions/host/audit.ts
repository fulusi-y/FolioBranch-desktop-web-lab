import type { ExtensionSource } from './types';

export type ExtensionAuditAction =
  | 'install'
  | 'update'
  | 'enable'
  | 'disable'
  | 'grant'
  | 'revoke'
  | 'uninstall'
  | 'rollback'
  | 'migrate'
  | 'ai-propose'
  | 'ai-apply'
  | 'ai-reject'
  | 'ai-undo';

export interface ExtensionAuditEvent {
  id: string;
  at: string;
  action: ExtensionAuditAction;
  extensionId: string;
  extensionName: string;
  source: ExtensionSource;
  detail?: string;
}

const AUDIT_KEY = 'gitkeep.extensionAudit.v1';
const MAX_EVENTS = 200;

let events: ExtensionAuditEvent[] = loadAudit();
let sequence = 0;
const listeners = new Set<() => void>();
let auditVersion = 0;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function loadAudit(): ExtensionAuditEvent[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(AUDIT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is ExtensionAuditEvent =>
        isRecord(entry) &&
        typeof entry.id === 'string' &&
        typeof entry.at === 'string' &&
        typeof entry.action === 'string' &&
        typeof entry.extensionId === 'string' &&
        typeof entry.extensionName === 'string' &&
        typeof entry.source === 'string',
    );
  } catch {
    return [];
  }
}

function persistAudit(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(AUDIT_KEY, JSON.stringify(events));
  } catch {
    // Audit persistence failure must not break the lifecycle operation.
  }
}

function emitAuditChanged(): void {
  auditVersion += 1;
  for (const listener of listeners) listener();
}

export interface AuditInput {
  action: ExtensionAuditAction;
  extensionId: string;
  extensionName: string;
  source: ExtensionSource;
  detail?: string;
}

export function recordExtensionAudit(input: AuditInput): void {
  sequence += 1;
  const event: ExtensionAuditEvent = {
    id: `${Date.now()}-${sequence}`,
    at: new Date().toISOString(),
    ...input,
  };
  events = [event, ...events].slice(0, MAX_EVENTS);
  persistAudit();
  emitAuditChanged();
}

export function listExtensionAudit(limit = 50): ExtensionAuditEvent[] {
  return events.slice(0, Math.max(0, limit));
}

export function subscribeExtensionAudit(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getExtensionAuditVersion(): number {
  return auditVersion;
}

export function clearExtensionAudit(): void {
  events = [];
  persistAudit();
  emitAuditChanged();
}

export function getExtensionAuditStorageKey(): string {
  return AUDIT_KEY;
}
