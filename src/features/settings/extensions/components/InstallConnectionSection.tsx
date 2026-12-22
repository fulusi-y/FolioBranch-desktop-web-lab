import React from 'react';
import { ChevronRight, Download, FolderOpen, Puzzle } from 'lucide-react';
import { toast } from 'sonner';
import { getExtensionDownloadUrl } from '../../../../config/releases';
import { api } from '../../../../lib/api';
import { isTauriRuntime } from '../../../../lib/runtimeEngine';
import { SectionHeader } from './SectionHeader';

interface InstallConnectionSectionProps {
  extensionVersion: string;
  isLocalEngine: boolean;
}

const INSTALL_STEPS = [
  { title: '解压扩展包', hint: '下载 zip 并解压到本地文件夹' },
  { title: '打开扩展管理页', hint: 'Chrome / Edge 开启开发者模式' },
  { title: '加载已解压目录', hint: '填入上方地址与 Token 即可使用' },
];

export const InstallConnectionSection: React.FC<InstallConnectionSectionProps> = ({
  extensionVersion,
  isLocalEngine,
}) => (
  <section className="space-y-4">
    <SectionHeader
      icon={Puzzle}
      title="安装浏览器扩展"
      subtitle="支持网页正文剪藏与 X / 小红书 / Instagram 快捷速记。"
      badge={
        <span className="rounded-md border border-[color-mix(in_srgb,var(--color-border)_75%,transparent)] bg-[var(--color-surface-subtle)] px-1.5 py-0.5 font-mono text-2xs text-[var(--color-text-faint)]">
          v{extensionVersion}
        </span>
      }
      action={
        <a
          href={getExtensionDownloadUrl(isLocalEngine)}
          download="foliobranch-browser-clipper.zip"
          onClick={(event) => {
            if (!isTauriRuntime()) return;
            event.preventDefault();
            void api.downloadExtensionZip().catch((error) => {
              toast.error('下载扩展失败', {
                description: error instanceof Error ? error.message : String(error),
              });
            });
          }}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--color-accent)] px-3.5 py-2 text-xs font-medium text-[var(--color-on-accent)] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.16)] transition-all hover:bg-[var(--color-accent-strong)] active:scale-[0.985]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>下载扩展 (.zip)</span>
        </a>
      }
    />

    <div className="grid gap-3 rounded-2xl border border-[color-mix(in_srgb,var(--color-border)_70%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_80%,transparent)] p-4 sm:grid-cols-3">
      {INSTALL_STEPS.map((step, index) => (
        <div key={step.title} className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-text)]">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--color-accent)_12%,transparent)] font-mono text-2xs font-semibold text-[var(--color-accent-strong)]">
              {index + 1}
            </span>
            <span>{step.title}</span>
          </div>
          <p className="mt-1 pl-7 text-pretty text-2xs leading-relaxed text-[var(--color-text-muted)]">
            {step.hint}
          </p>
        </div>
      ))}
    </div>

    <details className="group rounded-xl border border-[color-mix(in_srgb,var(--color-border)_60%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_55%,transparent)] px-3.5 py-2.5 text-xs">
      <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]">
        <ChevronRight className="h-3.5 w-3.5 transition-transform group-open:rotate-90" />
        <span>开发者：从源码目录加载扩展</span>
      </summary>
      <div className="mt-2.5 flex flex-wrap items-center gap-2 pl-5 text-[var(--color-text-muted)]">
        <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
        <span>扩展管理页开启开发者模式后，加载目录</span>
        <code className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-1.5 py-0.5 font-mono text-2xs text-[var(--color-text)]">
          extensions/browser-clipper
        </code>
      </div>
    </details>
  </section>
);
