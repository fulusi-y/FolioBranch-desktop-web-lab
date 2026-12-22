import React from 'react';
import { ArrowRight, Download } from 'lucide-react';
import { APP_VERSION } from '../../../config/releases';
import { openDesktopDownloadModal } from '../../distribution/DesktopDownloadDialog';
import { FolioPreview } from '../../marketing/FolioPreview';
import { WELCOME_PLATFORM_NAMES } from '../welcomeModel';

interface WelcomeHeroSectionProps {
  isSandbox: boolean;
  isNewUser: boolean;
  enterLabel: string;
  onEnterWorkbench: () => void;
}

export const WelcomeHeroSection: React.FC<WelcomeHeroSectionProps> = ({
  isSandbox,
  isNewUser,
  enterLabel,
  onEnterWorkbench,
}) => {
  return (
    <>
      <section className="mx-auto max-w-[1240px] px-5 pb-12 pt-10 md:px-8 md:pb-16 md:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <div className="marketing-label">
              {isSandbox
                ? 'Web 沙盒 · 数据只存在此浏览器'
                : isNewUser
                  ? `本地工作台已就绪 · v${APP_VERSION}`
                  : 'FolioBranch · 本地优先的写作工作台'}
            </div>
            <h1 className="marketing-display mt-4 text-pretty text-[clamp(2.3rem,3.3vw,3rem)] leading-[1.07] text-[var(--mk-ink)]">
              <span className="block">把每一次思考，</span>
              <span className="block">写进自己的版本里。</span>
            </h1>
            <p className="mt-5 max-w-[38ch] text-sm leading-[1.8] text-[var(--mk-ink-soft)] md:text-[15px] md:leading-[1.85]">
              小记、长文、分支与版本历史，全部留在你的文件夹。无需登录，不经过云端。
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openDesktopDownloadModal()}
                className="marketing-primary"
              >
                <Download className="h-4 w-4" />
                下载 FolioBranch 桌面版
              </button>
              <button type="button" onClick={onEnterWorkbench} className="marketing-secondary">
                {enterLabel}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <FolioPreview />
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--mk-line)]">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-4 text-2xs text-[var(--mk-muted)] md:px-8">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {WELCOME_PLATFORM_NAMES.map((name) => (
              <span key={name} className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--mk-accent)]" />
                {name}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>Free 永久可用</span>
            <span>纯 Markdown</span>
            <span className="font-mono">v{APP_VERSION}</span>
          </div>
        </div>
      </section>
    </>
  );
};
