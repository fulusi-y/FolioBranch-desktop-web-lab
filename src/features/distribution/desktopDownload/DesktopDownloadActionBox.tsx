import React from 'react';
import { Download } from 'lucide-react';
import type { DesktopReleaseChannel } from '../../../config/releases';

interface DesktopDownloadActionBoxProps {
  activeChannel: DesktopReleaseChannel;
  pendingGuideVisible: boolean;
  isLocalEngine: boolean;
  onDownloadClick: () => void;
}

export const DesktopDownloadActionBox: React.FC<DesktopDownloadActionBoxProps> = ({
  activeChannel,
  pendingGuideVisible,
  isLocalEngine,
  onDownloadClick,
}) => {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-[var(--color-text)]">
            {activeChannel.name} · {activeChannel.archLabel}
          </div>
          <div className="mt-0.5 text-xs text-[var(--color-text-muted)]">
            Free 免费版可免登录永久离线使用；后续可按需激活 Pro 授权码
          </div>
        </div>

        <button
          type="button"
          onClick={onDownloadClick}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--color-accent)] px-4 text-xs font-medium text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-strong)] whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          <span>下载桌面版 ({activeChannel.packageExt})</span>
        </button>
      </div>

      {pendingGuideVisible ? (
        <div className="rounded-lg border border-[color-mix(in_srgb,var(--color-highlight)_25%,transparent)] bg-[color-mix(in_srgb,var(--color-highlight)_8%,transparent)] p-3 text-xs leading-relaxed text-[var(--color-text-secondary)] space-y-1.5">
          <div className="font-medium text-[var(--color-highlight-strong)]">
            桌面安装包发布链接配置说明
          </div>
          <p>
            打包出对应平台的桌面安装包（<code className="font-mono">{activeChannel.packageExt}</code>
            ）后，只需在构建环境变量中配置{' '}
            <code className="font-mono">VITE_DESKTOP_*_URL</code>（详见{' '}
            <code className="font-mono">src/config/releases.ts</code>
            ），此按钮即自动转为直连下载。
          </p>
          <p>
            {isLocalEngine
              ? '当前本地服务引擎已运行，你可直接回到本地工作台创建真实持久化笔记。'
              : '如尚未安装桌面端，可先进入「Web 在线演示工作台」体验全部编辑与版本对比交互。'}
          </p>
        </div>
      ) : null}
    </div>
  );
};
