import React from 'react';
import { Check, RotateCcw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ToggleButton } from '../../../components/ui/ToggleButton';
import {
  getExtensionActivationIssue,
  rollbackExtension,
  setExtensionEnabled,
} from '../../host/lifecycle';
import type { ExtensionRecord } from '../../host/types';
import {
  extensionCompatibilityMessage,
  isExtensionCompatible,
} from '../../host/version';
import { EXTENSION_SOURCE_LABELS, EXTENSION_TYPE_LABELS } from '../labels';
import { PackPermissionsSection } from './PackPermissionsSection';
import { USAGE, openUsage } from './packManagerModel';
import type { PackManagerState } from './usePackManager';

interface InstalledPackCardProps {
  record: ExtensionRecord;
  manager: PackManagerState;
}

export const InstalledPackCard: React.FC<InstalledPackCardProps> = ({ record, manager }) => {
  const { manifest } = record;
  const builtin = record.source === 'builtin';
  const pending = manager.pendingUninstall === manifest.id;
  const displayName = manifest.preview.label ?? manifest.name;
  const compatible = isExtensionCompatible(manifest);
  const compatibilityMessage = extensionCompatibilityMessage(manifest);
  const missingPermissions = manifest.permissions.filter(
    (permission) => !record.grantedPermissions.includes(permission),
  );
  const needsGrant = missingPermissions.length > 0;
  const activationIssue = getExtensionActivationIssue(manifest.id);

  return (
    <div
      data-extension-id={manifest.id}
      className="ui-settings-block space-y-3"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-[var(--color-text)]">
              {displayName}
            </span>
            <span className="rounded-full border border-[var(--color-border)] px-1.5 py-0.5 text-2xs font-medium text-[var(--color-text-muted)]">
              {EXTENSION_TYPE_LABELS[manifest.type]}
            </span>
            <span className="rounded-full bg-[var(--color-surface-subtle)] px-1.5 py-0.5 text-2xs font-medium text-[var(--color-text-faint)]">
              {EXTENSION_SOURCE_LABELS[record.source]}
            </span>
            {!compatible ? (
              <span
                title={compatibilityMessage ?? undefined}
                className="text-2xs font-medium text-[var(--color-danger)]"
              >
                版本不兼容
              </span>
            ) : needsGrant ? (
              <span className="text-2xs font-medium text-[var(--color-highlight-strong)]">
                需要授权
              </span>
            ) : !record.enabled ? (
              <span className="text-2xs font-medium text-[var(--color-highlight-strong)]">
                已停用
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-muted)]">
            {manifest.description}
          </p>
          <p className="mt-1 truncate font-mono text-2xs text-[var(--color-text-faint)]">
            {manifest.id} · v{manifest.version}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {builtin && record.required ? (
            <span className="inline-flex items-center gap-1 text-2xs font-medium text-[var(--color-text-faint)]">
              <Check className="h-3 w-3 text-[var(--color-accent)]" />
              核心 · 常驻
            </span>
          ) : (
            <>
              {needsGrant ? (
                <button
                  type="button"
                  onClick={() => manager.handleGrant(manifest.id, displayName)}
                  className="rounded-lg border border-[color-mix(in_srgb,var(--color-accent)_35%,transparent)] bg-[var(--color-accent-soft)] px-2.5 py-1.5 text-2xs font-medium text-[var(--color-accent-strong)] hover:bg-[color-mix(in_srgb,var(--color-accent)_14%,transparent)]"
                >
                  授权并启用
                </button>
              ) : null}
              <ToggleButton
                pressed={record.enabled}
                disabled={!compatible || needsGrant}
                title={
                  compatibilityMessage ??
                  (needsGrant ? '请先授权所需权限' : undefined)
                }
                onClick={() => {
                  const enabled = !record.enabled;
                  if (setExtensionEnabled(manifest.id, enabled)) {
                    toast.success(
                      enabled
                        ? `已启用「${displayName}」`
                        : `已停用「${displayName}」`,
                    );
                  } else if (enabled) {
                    toast.error(
                      activationIssue?.message ??
                        '该扩展当前无法启用',
                    );
                  }
                }}
              >
                {record.enabled ? '已启用' : '已停用'}
              </ToggleButton>
              {!builtin && record.rollback ? (
                <button
                  type="button"
                  onClick={() => {
                    const result = rollbackExtension(manifest.id);
                    if (result.ok) {
                      toast.success(
                        `已回滚到 v${record.rollback?.manifest.version}`,
                      );
                    } else {
                      toast.error(result.errors[0] ?? '回滚失败');
                    }
                  }}
                  title={`回滚到 v${record.rollback.manifest.version}`}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-2xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-accent-strong)]"
                >
                  <RotateCcw className="h-3 w-3" />
                  回滚
                </button>
              ) : null}
              {!builtin && pending ? (
                <span className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => manager.handleUninstall(manifest.id, displayName)}
                    className="rounded-lg border border-[color-mix(in_srgb,var(--color-danger)_35%,transparent)] px-2.5 py-1.5 text-2xs font-medium text-[var(--color-danger)] hover:bg-[color-mix(in_srgb,var(--color-danger)_8%,transparent)]"
                  >
                    确认卸载
                  </button>
                  <button
                    type="button"
                    onClick={() => manager.setPendingUninstall(null)}
                    className="rounded-lg px-2 py-1.5 text-2xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
                  >
                    取消
                  </button>
                </span>
              ) : !builtin ? (
                <button
                  type="button"
                  onClick={() => manager.setPendingUninstall(manifest.id)}
                  className="rounded-lg p-1.5 text-[var(--color-text-faint)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-danger)]"
                  title="卸载扩展"
                  aria-label="卸载扩展"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </>
          )}
        </div>
      </div>

      <PackPermissionsSection
        manager={manager}
        record={record}
        displayName={displayName}
        builtin={builtin}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] pt-2">
        <span className="text-2xs text-[var(--color-text-faint)]">
          使用：{USAGE[manifest.type].hint}
        </span>
        <button
          type="button"
          onClick={() => openUsage(manifest.type)}
          className="rounded-lg px-2 py-1 text-2xs font-medium text-[var(--color-accent-strong)] hover:bg-[var(--color-accent-soft)]"
        >
          {USAGE[manifest.type].action}
        </button>
      </div>
    </div>
  );
};
