import React, { useState } from 'react';
import {
  ArrowRight,
  Bot,
  Check,
  Download,
  HardDrive,
  LockKeyhole,
  Puzzle,
  Terminal,
} from 'lucide-react';
import {
  INTEGRATION_SOURCES,
  type IntegrationSourceId,
} from '../integrationSources';

interface WelcomeIntegrationsSectionProps {
  extensionDownloadUrl: string;
  onOpenExtensionsSettings: () => void;
}

const SOURCE_ICONS = {
  puzzle: Puzzle,
  bot: Bot,
  offline: HardDrive,
};

export const WelcomeIntegrationsSection: React.FC<WelcomeIntegrationsSectionProps> = ({
  extensionDownloadUrl,
  onOpenExtensionsSettings,
}) => {
  const [activeId, setActiveId] = useState<IntegrationSourceId>('clip');
  const active = INTEGRATION_SOURCES.find((source) => source.id === activeId) ?? INTEGRATION_SOURCES[0];

  return (
    <section id="integrations" className="marketing-section mx-auto max-w-[1240px] px-5 md:px-8">
      <div className="max-w-[760px]">
        <div className="marketing-display marketing-index text-[44px] leading-none md:text-[48px]">05</div>
        <h2 className="marketing-display mt-3 text-balance text-[clamp(1.9rem,3vw,2.75rem)] leading-[1.1] text-[var(--mk-ink)]">
          把网页与 Agent，接进同一个本地知识库。
        </h2>
        <p className="mt-4 max-w-[64ch] text-sm leading-[1.85] text-[var(--mk-ink-soft)] md:text-[15px]">
          浏览器扩展和 MCP 都通过本机端口写入，不经过云端。你在网页上选中的一句话，和在 Agent
          里整理的一份资料，最终都落在同一个工作区。
        </p>
      </div>

      <div className="marketing-card mt-8 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-[var(--mk-line)] bg-[var(--mk-surface-2)]/50 px-5 py-3 md:px-6">
          <span className="marketing-label">Integration pipeline · 点击来源查看写入结果</span>
          <span className="inline-flex items-center gap-1.5 font-mono text-2xs text-[var(--mk-muted)]">
            <Terminal className="h-3 w-3" />
            127.0.0.1:8001 · 仅本机
          </span>
        </div>

        <div className="mk-pipeline-grid px-5 py-6 md:px-6 md:py-7">
          <div aria-hidden="true" className="mk-pipeline-wire" />

          <div>
            <div className="marketing-label">写入来源</div>
            <div className="mt-3 grid gap-2.5">
              {INTEGRATION_SOURCES.map((source) => {
                const Icon = SOURCE_ICONS[source.icon];
                const selected = source.id === activeId;
                return (
                  <button
                    key={source.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveId(source.id)}
                    className="mk-source-node"
                  >
                    <span className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[var(--mk-line)] bg-[var(--mk-bg)]">
                        <Icon className="h-3.5 w-3.5 text-[var(--mk-accent)]" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-[var(--mk-ink)]">
                          {source.label}
                        </span>
                        <span className="mt-1 block text-2xs leading-5 text-[var(--mk-muted)]">
                          {source.meta}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mk-pipeline-wire-mobile" aria-hidden="true" />
          <div className="flex flex-col items-center">
            <div className="mk-hub-node">
              <LockKeyhole className="h-4 w-4" />
              <span className="font-mono text-2xs">8001</span>
              <span className="font-mono text-2xs">本机入口</span>
            </div>
            <p className="mt-4 max-w-[16ch] text-center font-mono text-2xs leading-5 text-[var(--mk-muted)]">
              只监听 loopback
              <br />
              不经过云端
            </p>
          </div>
          <div className="mk-pipeline-wire-mobile" aria-hidden="true" />

          <div key={active.id} className="mk-pipeline-result mk-live-stage">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="marketing-label">CONNECTED · 写入结果</span>
              <span className="inline-flex items-center gap-1.5 text-2xs font-medium text-[var(--mk-accent)]">
                <Check className="h-3 w-3" />
                已写入本地
              </span>
            </div>
            <div className="mt-3 font-mono text-2xs leading-5 text-[var(--mk-muted)]">
              {active.target}
            </div>
            <h3 className="marketing-display mt-2 text-[21px] leading-[1.3] text-[var(--mk-ink)]">
              {active.resultTitle}
            </h3>
            <p className="mt-2.5 text-xs leading-[1.85] text-[var(--mk-ink-soft)]">
              {active.resultBody}
            </p>
            <pre className="marketing-code mt-4 overflow-x-auto p-3.5 text-2xs leading-6">
              {active.payload}
            </pre>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-[var(--mk-line)] bg-[var(--mk-surface-2)]/30 px-5 py-4 md:px-6">
          <a
            href={extensionDownloadUrl}
            download="foliobranch-browser-clipper.zip"
            className="marketing-secondary"
          >
            <Download className="h-3.5 w-3.5" />
            下载扩展压缩包
          </a>
          <button
            type="button"
            onClick={onOpenExtensionsSettings}
            className="marketing-ghost text-xs"
          >
            查看接入契约
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <span className="ml-auto hidden items-center gap-1.5 font-mono text-2xs text-[var(--mk-muted)] sm:inline-flex">
            <LockKeyhole className="h-3 w-3" />
            来源不可自报权限 · 仅作来源元数据
          </span>
        </div>
      </div>
    </section>
  );
};
