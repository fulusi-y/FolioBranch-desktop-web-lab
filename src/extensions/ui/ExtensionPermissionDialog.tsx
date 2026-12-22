import React, { useEffect } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import type { ExtensionManifest } from '../contracts/manifest';
import { PERMISSION_DESCRIPTIONS } from '../contracts/permissions';
import { EXTENSION_TYPE_LABELS } from './labels';

interface ExtensionPermissionDialogProps {
  manifest: ExtensionManifest;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ExtensionPermissionDialog: React.FC<
  ExtensionPermissionDialogProps
> = ({ manifest, onCancel, onConfirm }) => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  const displayName = manifest.preview.label ?? manifest.name;

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-[var(--color-overlay)] p-4 backdrop-blur-[2px]"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="extension-permission-title"
        className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h3
                id="extension-permission-title"
                className="text-sm font-semibold text-[var(--color-text)]"
              >
                安装扩展前确认权限
              </h3>
              <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-muted)]">
                「{displayName}」是
                {EXTENSION_TYPE_LABELS[manifest.type]}扩展，需要以下权限才能运行。
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="关闭权限确认"
            className="rounded-md p-1 text-[var(--color-text-faint)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {manifest.permissions.map((permission) => (
            <div
              key={permission}
              className="flex items-start gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2"
            >
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-highlight)]" />
              <div className="min-w-0">
                <div className="font-mono text-2xs font-medium text-[var(--color-text)]">
                  {permission}
                </div>
                <div className="mt-0.5 text-2xs leading-relaxed text-[var(--color-text-muted)]">
                  {PERMISSION_DESCRIPTIONS[permission]}
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-3 text-2xs leading-relaxed text-[var(--color-text-faint)]">
          授权只作用于这个扩展；安装后可在扩展列表中撤销。扩展不会直接访问数据库或文件系统。
        </p>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-3 py-1.5 text-xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
          >
            取消
          </button>
          <button
            type="button"
            autoFocus
            onClick={onConfirm}
            className="rounded-lg bg-[var(--color-accent)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)]"
          >
            授权并安装
          </button>
        </div>
      </div>
    </div>
  );
};
