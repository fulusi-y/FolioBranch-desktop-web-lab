import React from 'react';
import { HardDrive, ShieldCheck } from 'lucide-react';

export const DesktopDownloadWhySection: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-1.5">
        <div className="flex items-center gap-1.5 font-semibold text-[var(--color-text)]">
          <HardDrive className="h-3.5 w-3.5 text-[var(--color-accent)]" />
          <span>为什么推荐安装桌面版？</span>
        </div>
        <p className="leading-relaxed text-[var(--color-text-muted)]">
          桌面应用内置本地 SQLite 引擎与 <code className="font-mono">.keep/</code>{' '}
          目录隔离，提供真正的本机后台写入接口供浏览器扩展划词与 MCP Agent 入库，所有笔记完全归你本地掌控。
        </p>
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-1.5">
        <div className="flex items-center gap-1.5 font-semibold text-[var(--color-text)]">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-highlight)]" />
          <span>Web 网页版与扩展配套</span>
        </div>
        <p className="leading-relaxed text-[var(--color-text-muted)]">
          对外发布的 Web 仅承担官网介绍与纯浏览器沙盒体验，绝不收集用户笔记上云；安装桌面端后可搭配下方 MV3 浏览器扩展实现全网划词速记。
        </p>
      </div>
    </div>
  );
};
