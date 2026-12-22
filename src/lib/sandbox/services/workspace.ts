import { ApiError } from '../../errors';
import { computeEntitlements, requirePro } from '../entitlements';
import { buildWorkspacesResponse } from '../workspaces';
import { loadState, saveState } from '../store';
import { uid } from '../utils';
import type {
  AppStateDTO,
  IconPackId,
  IntegrationsInfoDTO,
  WorkspacesResponse,
} from '../../gitkeep';

export const workspaceSandbox = {
  listWorkspaces(): WorkspacesResponse {
    return buildWorkspacesResponse(loadState());
  },

  createWorkspace(payload: { name: string; slug?: string; switchNow?: boolean }): WorkspacesResponse {
    const state = loadState();
    requirePro(
      state,
      'customWorkspaces',
      '创建自定义独立知识仓属于 Pro 专业版能力（免费版可使用当前演示库与示例库）'
    );
    const clean = payload.name.trim();
    if (!clean) throw new ApiError('工作区名称不能为空', { status: 400 });
    const id = (payload.slug?.trim() || uid('ws')).replace(/[^a-zA-Z0-9_-]/g, '-');
    state.workspaces.push({
      id,
      name: clean,
      kind: 'custom',
      description: 'Web 沙盒新建知识仓',
      createdAt: new Date().toISOString(),
      folders: [],
      labels: [],
      notes: [],
      branches: [],
      commits: [],
      tags: [],
      events: [],
    });
    if (payload.switchNow !== false) {
      state.activeWorkspaceId = id;
    }
    saveState(state);
    return buildWorkspacesResponse(state);
  },

  switchWorkspace(id: string): WorkspacesResponse {
    const state = loadState();
    if (!state.workspaces.some((w) => w.id === id)) {
      throw new ApiError('工作区不存在', { status: 404 });
    }
    state.activeWorkspaceId = id;
    saveState(state);
    return buildWorkspacesResponse(state);
  },

  getAppState(): AppStateDTO {
    return { ...loadState().appState };
  },

  updateAppState(patch: {
    isNewUser?: boolean;
    iconPack?: IconPackId;
    showRailLabels?: boolean;
  }): AppStateDTO {
    const state = loadState();
    if (patch.isNewUser !== undefined) state.appState.isNewUser = patch.isNewUser;
    if (patch.iconPack !== undefined) state.appState.iconPack = patch.iconPack;
    if (patch.showRailLabels !== undefined) state.appState.showRailLabels = patch.showRailLabels;
    saveState(state);
    return { ...state.appState };
  },

  getIntegrations(): IntegrationsInfoDTO {
    const state = loadState();
    const preview =
      state.ingestToken.length <= 18
        ? state.ingestToken
        : `${state.ingestToken.slice(0, 10)}••••${state.ingestToken.slice(-4)}`;
    return {
      ingestToken: state.ingestToken,
      tokenSource: 'tokens',
      tokenUpdatedAt: state.tokenUpdatedAt,
      tokens: [
        {
          id: 'tok_sandbox',
          label: '默认令牌',
          clientKind: 'api',
          scopes: ['context:read', 'ingest:memo', 'ingest:note', 'audit:read'],
          prefix: preview,
          audience: 'local-engine',
          principalId: 'local',
          isDefault: true,
          createdAt: state.tokenUpdatedAt,
          lastUsedAt: null,
          expiresAt: null,
          revokedAt: null,
        },
      ],
      entitlements: computeEntitlements(state),
      endpoints: {
        ingest: 'http://127.0.0.1:8001/api/ingest',
        meta: 'http://127.0.0.1:8001/api/ingest/meta',
        context: 'http://127.0.0.1:8001/api/ingest/context',
        logs: 'http://127.0.0.1:8001/api/ingest/logs',
        extensionDownload: '/downloads/foliobranch-browser-clipper.zip',
      },
      extension: {
        name: 'FolioBranch 网页速记',
        version: '1.1.0',
        directory: 'extensions/browser-clipper',
      },
    };
  },

  rotateIngestToken(): IntegrationsInfoDTO {
    const state = loadState();
    state.ingestToken = `fb_sandbox_${Math.random().toString(36).slice(2, 14)}`;
    state.tokenUpdatedAt = new Date().toISOString();
    saveState(state);
    return workspaceSandbox.getIntegrations();
  },
};
