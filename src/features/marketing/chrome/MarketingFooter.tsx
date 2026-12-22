import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../../../components/ui/BrandLogo';
import { APP_VERSION } from '../../../config/releases';
import { MARKETING_FOOTER_GROUPS } from './marketingChromeModel';

export const MarketingFooter: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  if (compact) {
    return (
      <footer className="border-t border-[var(--mk-line)] px-5 py-6 md:px-8">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 text-2xs text-[var(--mk-muted)]">
          <span>
            FolioBranch v{APP_VERSION} · 笔记只保存在你的文件夹
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" />
            本地优先 · 不经过云端
          </span>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-[var(--mk-line)] bg-[var(--mk-surface)]">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <BrandLogo variant="lockup" size="md" />
          <p className="mt-4 max-w-[34ch] text-xs leading-6 text-[var(--mk-ink-soft)]">
            本地优先的写作与知识工作台。小记、长文、分支与版本历史，都留在你自己的文件夹里。
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--mk-line)] px-3 py-1.5 text-2xs text-[var(--mk-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--mk-accent)]" />
            Free 永久可用 · 无需登录
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 md:col-span-7 sm:grid-cols-3">
          {MARKETING_FOOTER_GROUPS.map((group) => (
            <div key={group.title}>
              <div className="marketing-label">{group.title}</div>
              <ul className="mt-3 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-2xs text-[var(--mk-ink-soft)] transition-colors hover:text-[var(--mk-ink)]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-[var(--mk-line)]">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-5 py-5 text-2xs text-[var(--mk-muted)] md:px-8">
          <span>© 2026 FolioBranch · v{APP_VERSION}</span>
          <span>用 Markdown 写，用自己的文件夹存。</span>
        </div>
      </div>
    </footer>
  );
};
