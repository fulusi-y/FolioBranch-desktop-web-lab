import React from 'react';
import { ArrowRight, Check, Copy, Download, Eye, EyeOff, RefreshCw } from 'lucide-react';
import type { WorkspaceDTO } from '../../../../lib/gitkeep';
import { cn } from '../../../../lib/utils';
import { openDesktopDownloadModal } from '../../../distribution/DesktopDownloadDialog';
import { ICON_BUTTON_CLASS } from '../constants';
import type { ExtensionIntegrationsState } from '../hooks/useExtensionIntegrations';

interface ConnectionCredentialsCardProps {
  originUrl: string;
  integrations: ExtensionIntegrationsState;
  activeWorkspace: WorkspaceDTO | null;
  isSandbox: boolean;
}

/**
 * Shared local connection card placed above the fold so both Browser Extension
 * and MCP / Agent users can copy the exact endpoint and Access Token immediately.
 */
export const ConnectionCredentialsCard: React.FC<ConnectionCredentialsCardProps> = ({
  originUrl,
  integrations,
  activeWorkspace,
  isSandbox,
}) => {
  const {
    info,
    loading,
    loadError,
    showToken,
    setShowToken,
    confirmRotate,
    setConfirmRotate,
    rotating,
    copiedKey,
    handleCopy,
    handleRotateToken,
    fetchInfo,
  } = integrations;

  const maskedToken = info?.ingestToken
    ? `${info.ingestToken.slice(0, 10)}${'•'.repeat(16)}${info.ingestToken.slice(-4)}`
    : '••••••••••••••••';

  return (
    <div
      data-integration-topology
      className="overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--color-border)_72%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_86%,transparent)] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.5),0_4px_18px_-12px_rgb(0_0_0_/_0.08)] backdrop-blur-sm"
    >
      {/* Service URL Row */}
      <div className="grid gap-2 px-4 py-3 sm:grid-cols-[120px_minmax(0,1fr)] sm:items-center">
        <div>
          <div className="text-xs font-medium text-[var(--color-text)]">本机地址</div>
          <div className="mt-0.5 text-2xs text-[var(--color-text-faint)]">仅限 loopback</div>
        </div>
        <div className="flex min-w-0 items-center gap-1 rounded-xl border border-[color-mix(in_srgb,var(--color-border)_78%,transparent)] bg-[var(--color-bg)] py-1 pl-3 pr-1">
          <code className="min-w-0 flex-1 truncate font-mono text-xs text-[var(--color-text)]">
            {originUrl}
          </code>
          <button
            type="button"
            onClick={() => handleCopy('origin', originUrl, '本机地址')}
            title="复制本机地址"
            aria-label="复制本机地址"
            className={ICON_BUTTON_CLASS}
          >
            {copiedKey === 'origin' ? (
              <Check className="h-3.5 w-3.5 text-[var(--color-accent)]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Bearer Token Row */}
      <div className="grid gap-2 border-t border-[var(--color-border-subtle)] px-4 py-3 sm:grid-cols-[120px_minmax(0,1fr)] sm:items-center">
        <div>
          <div className="text-xs font-medium text-[var(--color-text)]">Access Token</div>
          <div className="mt-0.5 text-2xs text-[var(--color-text-faint)]">
            {info?.tokenSource === 'env' ? '环境变量托管' : '本机自动生成'}
          </div>
        </div>
        <div className="flex min-w-0 items-center gap-1 rounded-xl border border-[color-mix(in_srgb,var(--color-border)_78%,transparent)] bg-[var(--color-bg)] py-1 pl-3 pr-1">
          {loading ? (
            <span className="h-4 flex-1 animate-pulse rounded bg-[var(--color-surface-subtle)]" />
          ) : loadError ? (
            <span className="min-w-0 flex-1 truncate text-2xs text-[var(--color-danger)]">
              {loadError}
            </span>
          ) : (
            <code className="min-w-0 flex-1 truncate font-mono text-xs text-[var(--color-text-secondary)]">
              {showToken ? info?.ingestToken : maskedToken}
            </code>
          )}
          <div className="flex shrink-0 items-center gap-0.5">
            {confirmRotate ? (
              <>
                <span className="hidden px-1 text-2xs text-[var(--color-danger)] whitespace-nowrap sm:inline">
                  旧 Token 将失效
                </span>
                <button
                  type="button"
                  disabled={rotating}
                  onClick={() => void handleRotateToken()}
                  className="h-7 whitespace-nowrap rounded-md bg-[var(--color-danger)] px-2 text-2xs font-medium text-[var(--color-on-danger)] transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {rotating ? '轮换中…' : '确认'}
                </button>
                <button
                  type="button"
                  disabled={rotating}
                  onClick={() => setConfirmRotate(false)}
                  className="h-7 rounded-md px-1.5 text-2xs text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)] disabled:opacity-50"
                >
                  取消
                </button>
              </>
            ) : loadError ? (
              <button
                type="button"
                onClick={() => void fetchInfo()}
                className="h-7 rounded-md px-2 text-2xs font-medium text-[var(--color-accent-strong)] transition-colors hover:bg-[var(--color-surface-subtle)]"
              >
                重试
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={!info?.ingestToken}
                  onClick={() => setShowToken((v) => !v)}
                  title={showToken ? '隐藏 Token' : '显示 Token'}
                  aria-label={showToken ? '隐藏 Token' : '显示 Token'}
                  aria-pressed={showToken}
                  className={ICON_BUTTON_CLASS}
                >
                  {showToken ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  disabled={!info?.ingestToken}
                  onClick={() =>
                    info?.ingestToken && handleCopy('token', info.ingestToken, 'Access Token')
                  }
                  title="复制 Token"
                  aria-label="复制 Token"
                  className={ICON_BUTTON_CLASS}
                >
                  {copiedKey === 'token' ? (
                    <Check className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  disabled={rotating || info?.tokenSource === 'env' || !info?.ingestToken}
                  onClick={() => setConfirmRotate(true)}
                  title={
                    info?.tokenSource === 'env'
                      ? '环境变量托管时请修改 FOLIOBRANCH_INGEST_TOKEN'
                      : '使旧 Token 失效并生成新 Token'
                  }
                  aria-label="轮换 Token"
                  className={ICON_BUTTON_CLASS}
                >
                  <RefreshCw className={cn('h-3.5 w-3.5', rotating && 'animate-spin')} />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Compact Data-Flow Footer (replaces cramped 3-column topology card) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] bg-[color-mix(in_srgb,var(--color-bg-subtle)_55%,transparent)] px-4 py-2.5 text-2xs text-[var(--color-text-muted)]">
        <div className="flex flex-wrap items-center gap-1.5" data-topology-workspace>
          <span>扩展 / MCP</span>
          <ArrowRight className="h-3 w-3 text-[var(--color-text-faint)]" />
          <code className="font-mono text-[var(--color-text-secondary)]">127.0.0.1:8001</code>
          <ArrowRight className="h-3 w-3 text-[var(--color-text-faint)]" />
          <span className="font-medium text-[var(--color-text)]">
            {activeWorkspace?.name ?? '当前工作区'}
          </span>
          {activeWorkspace ? (
            <span className="text-[var(--color-text-faint)]">
              （{activeWorkspace.stats.noteCount} 笔记 · {activeWorkspace.stats.memoCount} 小记）
            </span>
          ) : null}
        </div>

        {isSandbox ? (
          <button
            type="button"
            onClick={() => openDesktopDownloadModal()}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium text-[var(--color-accent-strong)] transition-colors hover:underline"
          >
            <Download className="h-3 w-3" />
            <span>沙盒预览 · 实际写入需桌面版</span>
          </button>
        ) : (
          <span className="text-[var(--color-text-faint)]">本机直连 · 不经过云端</span>
        )}
      </div>
    </div>
  );
};
