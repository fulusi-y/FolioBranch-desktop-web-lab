import React from 'react';
import { ArrowRight, Download, ShieldCheck } from 'lucide-react';
import { openDesktopDownloadModal } from '../../distribution/DesktopDownloadDialog';

export const WelcomeDownloadSection: React.FC = () => {
  return (
    <section id="download" className="marketing-section-tight mx-auto max-w-[1240px] px-5 md:px-8">
      <div className="marketing-card mk-folded-corner overflow-hidden">
        <div className="grid gap-7 p-6 pr-10 md:grid-cols-12 md:gap-8 md:p-9 md:pr-12">
          <div className="md:col-span-8">
            <div className="marketing-label">Local first · 现在就开始</div>
            <h2 className="marketing-display mt-3 max-w-[16ch] text-[clamp(2rem,3.4vw,3rem)] leading-[1.08] text-[var(--mk-ink)]">
              把下一段想法，留在自己的电脑里。
            </h2>
            <p className="mt-3 max-w-[52ch] text-sm leading-[1.8] text-[var(--mk-ink-soft)] md:text-[15px]">
              下载桌面版，或者先在浏览器里试写。Free 永久可用，不需要登录。
            </p>
          </div>
          <div className="flex flex-col justify-end gap-3 md:col-span-4 md:items-end">
            <button
              type="button"
              onClick={() => openDesktopDownloadModal()}
              className="marketing-primary w-full md:w-auto"
            >
              <Download className="h-4 w-4" />
              下载桌面版
            </button>
            <a href="/pricing" className="marketing-secondary w-full md:w-auto">
              查看定价
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
        <div className="mk-perforation" aria-hidden="true" />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4 text-2xs text-[var(--mk-muted)] md:px-9">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--mk-accent)]" />
            本地优先
          </span>
          <span>Windows / macOS / Linux</span>
          <span>纯 Markdown</span>
          <span>不经过云端</span>
        </div>
      </div>
    </section>
  );
};
