import React from 'react';
import {
  CheckCircle2,
  Database,
  FolderOpen,
  HardDrive,
  ShieldCheck,
} from 'lucide-react';
import type { DesktopInfo } from '../desktopWelcomeModel';

interface DesktopWelcomeDataStepProps {
  info: DesktopInfo | null;
  onOpenDataDirectory: () => void;
}

export const DesktopWelcomeDataStep: React.FC<DesktopWelcomeDataStepProps> = ({
  info,
  onOpenDataDirectory,
}) => {
  return (
    <>
      <div className="inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--color-accent)_25%,transparent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)] px-3 py-1 text-2xs font-medium text-[var(--color-accent-strong)]">
        <CheckCircle2 className="h-3.5 w-3.5" />
        本地存储已就绪 · 无需云端账号
      </div>
      <h1 className="mt-4 font-serif-editorial text-[clamp(1.9rem,3vw,2.5rem)] font-semibold tracking-tight leading-[1.15]">
        先确认：数据只留在本机
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-[1.7] text-[var(--color-text-secondary)]">
        你正在 FolioBranch 桌面正式版中。小记、笔记、分支与提交记录都保存在本机数据目录；
        不需要登录云端，也不会上传笔记正文。
      </p>

      <div className="mt-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)] text-[var(--color-accent-strong)]">
              <HardDrive className="h-4 w-4" />
            </span>
            <div>
              <div className="text-sm font-semibold">应用数据目录</div>
              <div className="text-2xs text-[var(--color-text-faint)]">
                {info?.portable
                  ? '便携模式 · 数据跟随应用目录'
                  : '安装时自动创建 · 笔记、设置与版本历史都保存在这里'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenDataDirectory}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--color-border-strong)] px-2.5 py-1.5 text-2xs font-medium transition-colors hover:bg-[var(--color-surface-subtle)]"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            打开目录
          </button>
        </div>

        <div className="mt-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg)] px-3 py-2.5">
          <div className="text-2xs font-mono uppercase tracking-wide text-[var(--color-text-faint)]">
            DATA FOLDER
          </div>
          <div
            className="mt-1 truncate font-mono text-2xs text-[var(--color-text-secondary)]"
            title={info?.dataDir}
          >
            {info?.dataDir || '首次启动后自动创建'}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2 text-2xs text-[var(--color-text-muted)]">
          {[
            { icon: Database, label: '本地存储' },
            { icon: ShieldCheck, label: '离线可用' },
            { icon: CheckCircle2, label: '纯 Markdown' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.label}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg)]/70 bg-[var(--color-bg)] px-2 py-1"
              >
                <Icon className="h-3 w-3 text-[var(--color-accent)]" />
                {item.label}
              </span>
            );
          })}
        </div>
      </div>
    </>
  );
};
