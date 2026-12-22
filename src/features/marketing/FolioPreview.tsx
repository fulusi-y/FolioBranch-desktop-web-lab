import React, { useId, useState, type KeyboardEvent } from 'react';
import { GitBranch, HardDrive } from 'lucide-react';
import {
  FOLIO_PANELS,
  PREVIEW_RAIL,
  PREVIEW_TABS,
  type PreviewTab,
} from './folioPreviewPanels';

export const FolioPreview: React.FC = () => {
  const [active, setActive] = useState<PreviewTab>('note');
  const id = useId();
  const ActivePanel = FOLIO_PANELS[active];

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const current = PREVIEW_TABS.findIndex((tab) => tab.id === active);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? PREVIEW_TABS.length - 1
          : (current + (event.key === 'ArrowRight' ? 1 : -1) + PREVIEW_TABS.length) %
            PREVIEW_TABS.length;
    setActive(PREVIEW_TABS[next].id);
    event.currentTarget.parentElement
      ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      ?.[next]?.focus();
  };

  return (
    <div className="relative mx-auto min-w-0 w-full max-w-[600px]">
      <div className="marketing-folio overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[var(--mk-line)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="marketing-label">Folio 024</span>
            <span className="h-3 w-px bg-[var(--mk-line)]" />
            <span className="inline-flex items-center gap-1.5 text-2xs text-[var(--mk-muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--mk-accent)]" />
              本机 · 已保存
            </span>
          </div>
          <div role="tablist" aria-label="本地写作台视图" className="mk-live-tabs">
            {PREVIEW_TABS.map((tab) => {
              const Icon = tab.icon;
              const selected = tab.id === active;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${tab.id}`}
                  aria-controls={`${id}-panel`}
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(tab.id)}
                  onKeyDown={onTabKeyDown}
                  className="mk-live-tab"
                >
                  <Icon className="h-3 w-3" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid min-w-0 sm:grid-cols-[5.2rem_minmax(0,1fr)]">
          <div className="mk-live-rail hidden flex-col py-4 sm:flex" aria-hidden="true">
            {PREVIEW_RAIL.map((item) => (
              <span key={item.tab} className="mk-live-rail-item" data-active={item.tab === active}>
                <span className="h-1 w-1 rounded-full bg-current" />
                {item.label}
              </span>
            ))}
          </div>

          <div className="min-w-0">
            <div
              key={active}
              role="tabpanel"
              id={`${id}-panel`}
              aria-labelledby={`${id}-tab-${active}`}
              className="mk-live-stage min-h-[16.5rem] px-5 pb-5 pt-5 sm:px-7 sm:pb-6 sm:pt-6"
            >
              <ActivePanel />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[var(--mk-line)] bg-[var(--mk-surface-2)]/55 px-5 py-3 text-2xs text-[var(--mk-muted)] sm:px-7">
              <span className="inline-flex items-center gap-1.5">
                <GitBranch className="h-3 w-3 text-[var(--mk-accent)]" />
                ⌘S 保存即提交
              </span>
              <span className="inline-flex items-center gap-1.5">
                <HardDrive className="h-3 w-3" />
                正文与版本都在本地文件夹
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
