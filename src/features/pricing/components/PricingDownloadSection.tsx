import React from 'react';
import { Download } from 'lucide-react';
import { openDesktopDownloadModal } from '../../distribution/DesktopDownloadDialog';

export const PricingDownloadSection: React.FC = () => {
  return (
    <section className="mx-auto max-w-[1240px] px-5 pb-14 md:px-8 md:pb-20">
      <div className="marketing-card flex flex-wrap items-center justify-between gap-6 p-5 md:p-8">
        <div>
          <div className="marketing-display text-[40px] leading-none text-[var(--mk-line-strong)]">
            03
          </div>
          <h2 className="marketing-display mt-3 text-[clamp(1.7rem,2.8vw,2.35rem)] leading-[1.12] text-[var(--mk-ink)]">
            还没安装桌面版？
          </h2>
          <p className="mt-2 text-xs leading-6 text-[var(--mk-ink-soft)]">
            先下载应用，再回到这里购买。授权码可以稍后复制激活。
          </p>
        </div>
        <button
          type="button"
          onClick={() => openDesktopDownloadModal()}
          className="marketing-primary"
        >
          <Download className="h-4 w-4" />
          下载桌面版
        </button>
      </div>
    </section>
  );
};
