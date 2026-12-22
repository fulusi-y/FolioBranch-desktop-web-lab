import React from 'react';
import { ArrowRight, FolderOpen, Puzzle } from 'lucide-react';
import { DESKTOP_QUICK_START } from '../desktopWelcomeModel';

interface DesktopWelcomeStartStepProps {
  ingressUrl: string;
  onDownloadExtension: () => void;
  onOpenExtensionsSettings: () => void;
}

export const DesktopWelcomeStartStep: React.FC<DesktopWelcomeStartStepProps> = ({
  ingressUrl,
  onDownloadExtension,
  onOpenExtensionsSettings,
}) => {
  return (
    <>
      <div className="text-2xs font-medium text-[var(--color-accent-strong)]">
        第 5 步 · 只记住一个起点
      </div>
      <h2 className="mt-3 font-serif-editorial text-2xl font-semibold tracking-tight">
        可以开始写了
      </h2>
      <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[var(--color-text-muted)]">
        不用先学完所有功能，从第一条小记开始就够了。
      </p>

      <div className="mt-5 divide-y divide-[var(--color-border-subtle)] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4">
        {DESKTOP_QUICK_START.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex gap-3 py-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg)] text-[var(--color-accent-strong)]">
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-semibold">{item.title}</div>
                <p className="mt-0.5 text-2xs leading-relaxed text-[var(--color-text-muted)]">
                  {item.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex items-start gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg)] text-[var(--color-accent-strong)]">
          <FolderOpen className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <div className="text-xs font-semibold">从「个人工作区」开始</div>
          <p className="mt-0.5 text-2xs leading-relaxed text-[var(--color-text-muted)]">
            首次进入会打开可编辑的个人工作区。内置示例工作区仅用于浏览目录、分支与版本历史，
            不会保存你的修改；之后可在设置中随时切换或重置。
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="flex items-center gap-2.5">
          <Puzzle className="h-4 w-4 text-[var(--color-highlight-strong)]" />
          <div>
            <div className="text-xs font-semibold">可选：浏览器扩展与 MCP</div>
            <div className="text-2xs text-[var(--color-text-faint)]">
              本机写入入口：{ingressUrl}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDownloadExtension}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] px-3 text-2xs font-medium transition-colors hover:bg-[var(--color-surface-subtle)]"
          >
            下载扩展包
          </button>
          <button
            type="button"
            onClick={onOpenExtensionsSettings}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] px-3 text-2xs font-medium transition-colors hover:bg-[var(--color-surface-subtle)]"
          >
            去配置
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </>
  );
};
