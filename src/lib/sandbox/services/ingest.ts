import { computeEntitlements, requirePro } from '../entitlements';
import { activeWs, loadState, saveState } from '../store';
import { uid } from '../utils';
import type {
  IngestAuditLogDTO,
  IngestMetaDTO,
  IngestPayload,
  IngestResponseDTO,
  NoteType,
} from '../../gitkeep';
import { notesSandbox } from './notes';

const SANDBOX_TOKEN_SCOPES = ['context:read', 'ingest:memo', 'ingest:note', 'audit:read'];

function sandboxTokenPreview(token: string): string {
  if (token.length <= 18) return token;
  return `${token.slice(0, 10)}••••${token.slice(-4)}`;
}

export const ingestSandbox = {
  getIngestMeta(workspaceId?: string): IngestMetaDTO {
    const state = loadState();
    const ws = (workspaceId && state.workspaces.find((w) => w.id === workspaceId)) || activeWs(state);
    const ent = computeEntitlements(state);
    return {
      ok: true,
      principal: { id: 'local', kind: 'local', displayName: '本机用户' },
      role: ent.tier,
      tier: ent.tier,
      isPro: ent.isPro,
      status: ent.status,
      audience: 'local-engine',
      token: {
        id: 'tok_sandbox',
        label: '默认令牌',
        clientKind: 'api',
        scopes: SANDBOX_TOKEN_SCOPES,
        prefix: sandboxTokenPreview(state.ingestToken),
        createdAt: state.tokenUpdatedAt,
        lastUsedAt: null,
      },
      capabilities: {
        contextRead: true,
        ingestMemo: true,
        ingestNote: ent.features.extensionNoteClip,
        auditRead: ent.features.ingestAuditLog,
      },
      activeWorkspaceId: state.activeWorkspaceId,
      targetWorkspaceId: ws.id,
      workspaces: state.workspaces.map((w) => ({
        id: w.id,
        name: w.name,
        kind: w.kind,
        isActive: w.id === state.activeWorkspaceId,
      })),
      labels: ws.labels.map((l) => ({
        id: l.id,
        name: l.name,
        noteCount: ws.notes.filter((n) => !n.deletedAt && n.labelIds.includes(l.id)).length,
      })),
      folders: ws.folders
        .filter((f) => !f.deletedAt)
        .map((f) => ({ id: f.id, name: f.name, parentId: f.parentId })),
    };
  },

  ingestContent(payload: IngestPayload): IngestResponseDTO {
    const state = loadState();
    const noteType: NoteType = payload.type === 'note' ? 'note' : 'memo';
    const sourceKind = payload.source?.kind?.trim().toLowerCase() || 'api';

    if (noteType === 'note') {
      requirePro(
        state,
        'extensionNoteClip',
        '剪藏网页正文为结构化笔记并归档进目录属于 Pro 专业版能力（免费版支持快速小记）'
      );
    }

    const prevWsId = state.activeWorkspaceId;
    if (payload.workspaceId && state.workspaces.some((w) => w.id === payload.workspaceId)) {
      state.activeWorkspaceId = payload.workspaceId;
    }
    const targetWs = activeWs(state);
    const contentFormat = payload.contentFormat === 'raw' ? 'raw' : 'quote';
    const sourceUrl = payload.source?.url || '';
    const commentBlock = payload.comment?.trim() || '';
    let bodyBlock = (payload.content || '').trim();
    if (bodyBlock && noteType === 'memo' && sourceUrl && contentFormat !== 'raw') {
      bodyBlock = bodyBlock
        .split('\n')
        .map((line) => (line.trim() ? `> ${line}` : '>'))
        .join('\n');
    }
    const sourceLabel = payload.source?.title || payload.source?.domain || sourceUrl;
    const sourceBlock = sourceUrl
      ? `---\n来源：[${sourceLabel.replace('[', '\\[').replace(']', '\\]')}](${sourceUrl})`
      : '';
    const finalContent = [commentBlock, bodyBlock, sourceBlock].filter(Boolean).join('\n\n').trim();

    saveState(state);
    const commitMessage =
      payload.commitMessage ||
      (sourceKind === 'mcp'
        ? noteType === 'memo'
          ? '[新增] MCP 收藏速记'
          : '[新增] MCP 收藏笔记'
        : sourceKind === 'browser-clipper'
          ? '[新增] 网页速记'
          : '[新增] 外部采集');
    const detail = notesSandbox.createNote({
      type: noteType,
      title: noteType === 'note' ? payload.title || payload.source?.title || '' : '',
      content: finalContent,
      folderId: noteType === 'note' ? payload.folderId ?? null : null,
      color: payload.color || 'default',
      labelNames: payload.labels || [],
      commitMessage,
    });

    const refreshed = loadState();
    refreshed.auditLogs.unshift({
      id: uid('aud'),
      sourceKind,
      noteType,
      noteId: detail.id,
      title: detail.displayTitle,
      workspaceId: targetWs.id,
      workspaceName: targetWs.name,
      sourceUrl: sourceUrl || null,
      sourceDomain: payload.source?.domain || null,
      tokenId: 'tok_sandbox',
      tokenLabel: '默认令牌',
      clientKind: 'api',
      createdAt: new Date().toISOString(),
    });
    refreshed.activeWorkspaceId = prevWsId;
    saveState(refreshed);

    return {
      ok: true,
      workspace: { id: targetWs.id, name: targetWs.name },
      source: {
        kind: sourceKind,
        url: sourceUrl || null,
        title: payload.source?.title || null,
      },
      note: detail,
    };
  },

  getIngestLogs(limit = 30): IngestAuditLogDTO[] {
    const state = loadState();
    requirePro(state, 'ingestAuditLog', '外部采集与 MCP 写入审计日志属于 Pro 专业版能力');
    return state.auditLogs.slice(0, limit);
  },

};
