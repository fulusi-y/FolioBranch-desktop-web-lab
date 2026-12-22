import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Download,
  LockKeyhole,
  Menu,
  X,
} from 'lucide-react';
import { BrandLogo } from '../../../components/ui/BrandLogo';
import { cn } from '../../../lib/utils';
import {
  MARKETING_NAV_ITEMS,
  type MarketingHeaderProps,
} from './marketingChromeModel';

export const MarketingHeader: React.FC<MarketingHeaderProps> = ({
  current = 'home',
  onEnterWorkbench,
  onDownload,
  minimal = false,
}) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [current]);

  const download = onDownload ? (
    <button type="button" onClick={onDownload} className="marketing-primary">
      <Download className="h-3.5 w-3.5" />
      下载桌面版
    </button>
  ) : (
    <a href="/#download" className="marketing-primary">
      <Download className="h-3.5 w-3.5" />
      下载桌面版
    </a>
  );

  if (minimal) {
    return (
      <header className="marketing-header sticky top-0 z-40 border-b border-[var(--mk-line)]">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-6 px-5 md:px-8">
          <a href="/" aria-label="FolioBranch 首页">
            <BrandLogo variant="lockup" size="md" />
          </a>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 text-2xs text-[var(--mk-muted)] sm:inline-flex">
              <LockKeyhole className="h-3.5 w-3.5" />
              安全结算
            </span>
            <a href="/pricing" className="marketing-ghost text-xs">
              返回定价
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="marketing-header sticky top-0 z-40 border-b border-[var(--mk-line)]">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-6 px-5 md:px-8">
        <a href="/" aria-label="FolioBranch 首页" className="shrink-0">
          <BrandLogo variant="lockup" size="md" />
        </a>

        <nav className="hidden items-center gap-8 text-xs font-medium text-[var(--mk-ink-soft)] md:flex">
          {MARKETING_NAV_ITEMS.map((item) => {
            const active =
              (current === 'pricing' && item.href === '/pricing') ||
              (current === 'home' && item.href === '/#product');
            return (
              <a
                key={item.href}
                href={item.href}
                className={cn(
                  'transition-colors hover:text-[var(--mk-ink)]',
                  active ? 'text-[var(--mk-ink)]' : undefined
                )}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {onEnterWorkbench ? (
            <button
              type="button"
              onClick={onEnterWorkbench}
              className="marketing-secondary"
            >
              网页演示
            </button>
          ) : (
            <a href="/" className="marketing-ghost text-xs">
              返回首页
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          )}
          {download}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--mk-line-strong)] text-[var(--mk-ink)] md:hidden"
          aria-expanded={open}
          aria-controls="marketing-mobile-nav"
          aria-label={open ? '关闭导航菜单' : '打开导航菜单'}
          title={open ? '关闭导航菜单' : '打开导航菜单'}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open ? (
        <div
          id="marketing-mobile-nav"
          className="border-t border-[var(--mk-line)] bg-[var(--mk-bg)] px-5 py-5 md:hidden"
        >
          <nav className="grid gap-1">
            {MARKETING_NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-[var(--mk-ink-soft)] hover:bg-[var(--mk-surface)] hover:text-[var(--mk-ink)]"
              >
                {item.label}
                <ArrowRight className="h-4 w-4" />
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-[var(--mk-line)] pt-4">
            {onEnterWorkbench ? (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onEnterWorkbench();
                }}
                className="marketing-secondary w-full"
              >
                网页演示
              </button>
            ) : (
              <a href="/" className="marketing-secondary w-full">
                返回首页
              </a>
            )}
            {onDownload ? (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onDownload();
                }}
                className="marketing-primary w-full"
              >
                <Download className="h-3.5 w-3.5" />
                下载桌面版
              </button>
            ) : (
              <a href="/#download" className="marketing-primary w-full">
                <Download className="h-3.5 w-3.5" />
                下载桌面版
              </a>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
};
