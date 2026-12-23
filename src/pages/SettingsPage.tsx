import React from 'react';
import {
  Blocks,
  Crown,
  Info,
  LayoutPanelTop,
  Maximize2,
  Palette,
  PenLine,
  Puzzle,
  SlidersHorizontal,
  SunMoon,
  X,
} from 'lucide-react';
import { useAppearance } from '../appearance';
import { NavItem } from '../components/ui/NavItem';
import { Tabs } from '../components/ui/Tabs';
import { PackManager } from '../extensions/ui/PackManager';
import type { SettingsSection } from '../hooks/usePrefs';
import type { WorkspaceDTO } from '../lib/gitkeep';
import { cn } from '../lib/utils';
import { AboutSettingsSection } from '../features/settings/about/AboutSettingsSection';
import { AccountSettingsSection } from '../features/settings/account/AccountSettingsSection';
import { AppearanceSettingsSection } from '../features/settings/appearance/AppearanceSettingsSection';
import { ExtensionSettingsSection } from '../features/settings/extensions/ExtensionSettingsSection';
import { GeneralSettingsSection } from '../features/settings/general/GeneralSettingsSection';
import { ShellSettingsSection } from '../features/settings/shell/ShellSettingsSection';
import { ThemeSettingsSection } from '../features/settings/theme/ThemeSettingsSection';
import { WritingSettingsSection } from '../features/settings/writing/WritingSettingsSection';

interface SettingsPageProps {
  section: SettingsSection;
  onChangeSection: (section: SettingsSection) => void;
  activeWorkspace: WorkspaceDTO | null;
  workspaces: WorkspaceDTO[];
  onSwitchWorkspace: (workspaceId: string) => Promise<void>;
  onCreateWorkspace: (name: string, slug?: string) => Promise<boolean>;
  onResetDemo: () => Promise<boolean>;
  isNewUser: boolean;
  onOpenWelcome: () => void;
  onResetOnboarding: () => void;
  labelCount: number;
  latestActivityAt: string | null;
  openCreatorRequest?: number;
  onCreatorRequestHandled?: () => void;
  variant?: 'page' | 'dialog';
  onClose?: () => void;
  onOpenFullPage?: () => void;
}

const NAV_GROUPS: {
  group: string;
  items: { id: SettingsSection; label: string; icon: React.ComponentType<{ className?: string }> }[];
}[] = [
  {
    group: '常规',
    items: [
      { id: 'general', label: '通用与数据', icon: SlidersHorizontal },
      { id: 'account', label: '账户与 Pro 授权', icon: Crown },
    ],
  },
  {
    group: '外观与布局',
    items: [
      { id: 'appearance', label: '外观', icon: SunMoon },
      { id: 'shell', label: '界面布局', icon: LayoutPanelTop },
      { id: 'theme', label: 'Markdown 主题', icon: Palette },
    ],
  },
  {
    group: '写作与扩展',
    items: [
      { id: 'writing', label: '写作与编辑', icon: PenLine },
      { id: 'packs', label: '扩展中心', icon: Blocks },
      { id: 'extensions', label: '浏览器扩展 & MCP', icon: Puzzle },
    ],
  },
  {
    group: '关于',
    items: [{ id: 'about', label: '关于 FolioBranch', icon: Info }],
  },
];

function findSectionMeta(section: SettingsSection) {
  for (const group of NAV_GROUPS) {
    const item = group.items.find((entry) => entry.id === section);
    if (item) return { group: group.group, label: item.label };
  }
  return { group: '设置', label: '通用与数据' };
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  section,
  onChangeSection,
  activeWorkspace,
  workspaces,
  onSwitchWorkspace,
  onCreateWorkspace,
  onResetDemo,
  isNewUser,
  onOpenWelcome,
  onResetOnboarding,
  labelCount,
  latestActivityAt,
  openCreatorRequest = 0,
  onCreatorRequestHandled,
  variant = 'page',
  onClose,
  onOpenFullPage,
}) => {
  const { chrome } = useAppearance();
  const isEditorial = chrome === 'editorial';
  const isDialog = variant === 'dialog';
  const activeMeta = findSectionMeta(section);

  const navItemsContent = (
    <div className="space-y-4">
      {NAV_GROUPS.map((grp) => (
        <div key={grp.group}>
          <div className="ui-settings-group-label">{grp.group}</div>
          <div className="space-y-0.5">
            {grp.items.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <NavItem
                  key={item.id}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onChangeSection(item.id)}
                  variant={isEditorial ? 'rail' : 'filled'}
                  icon={
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0',
                        active
                          ? 'text-[var(--color-accent-strong)]'
                          : 'text-[var(--color-text-muted)]',
                      )}
                    />
                  }
                >
                  {item.label}
                </NavItem>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  const mobileTabsNav = (
    <nav
      className={cn(
        'shrink-0 overflow-x-auto border-b border-[var(--color-border)] px-3 py-2 md:hidden',
        isDialog
          ? 'bg-[color-mix(in_srgb,var(--color-surface)_68%,transparent)]'
          : 'bg-[var(--color-surface)]',
      )}
    >
      <Tabs
        ariaLabel="设置分区"
        variant={isEditorial ? 'underline' : 'segmented'}
        value={section}
        onChange={(id) => {
          const item = NAV_GROUPS.flatMap((group) => group.items).find(
            (entry) => entry.id === id,
          );
          if (item) onChangeSection(item.id);
        }}
        items={NAV_GROUPS.flatMap((group) => group.items).map((item) => {
          const Icon = item.icon;
          return {
            id: item.id,
            label: item.label,
            icon: <Icon className="h-3.5 w-3.5" />,
          };
        })}
      />
    </nav>
  );

  const renderSection = () => (
    <>
      {section === 'appearance' ? <AppearanceSettingsSection /> : null}
      {section === 'packs' ? <PackManager /> : null}
      {section === 'general' ? (
        <GeneralSettingsSection
          activeWorkspace={activeWorkspace}
          workspaces={workspaces}
          onSwitchWorkspace={onSwitchWorkspace}
          onCreateWorkspace={onCreateWorkspace}
          onResetDemo={onResetDemo}
          openCreatorRequest={openCreatorRequest}
          onCreatorRequestHandled={onCreatorRequestHandled}
        />
      ) : null}
      {section === 'account' ? <AccountSettingsSection /> : null}
      {section === 'shell' ? <ShellSettingsSection /> : null}
      {section === 'theme' ? <ThemeSettingsSection /> : null}
      {section === 'writing' ? <WritingSettingsSection /> : null}
      {section === 'extensions' ? (
        <div className="ui-settings-embedded">
          <ExtensionSettingsSection activeWorkspace={activeWorkspace} workspaces={workspaces} />
        </div>
      ) : null}
      {section === 'about' ? (
        <AboutSettingsSection
          activeWorkspace={activeWorkspace}
          workspaceCount={workspaces.length}
          labelCount={labelCount}
          latestActivityAt={latestActivityAt}
          isNewUser={isNewUser}
          onOpenWelcome={onOpenWelcome}
          onResetOnboarding={onResetOnboarding}
        />
      ) : null}
    </>
  );

  if (isDialog) {
    return (
      <div
        className="flex h-full w-full flex-col overflow-hidden bg-transparent md:flex-row"
        data-settings-variant={isEditorial ? 'editorial' : 'workbench'}
        data-settings-surface="dialog"
      >
        {/* Mobile header bar inside dialog */}
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-[color-mix(in_srgb,var(--color-border)_62%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_76%,transparent)] px-4 md:hidden">
          <div className="flex items-baseline gap-2">
            <h2 className="font-serif-editorial text-base font-semibold text-[var(--color-text)]">
              设置
            </h2>
            <span className="text-2xs text-[var(--color-text-faint)]">{activeMeta.label}</span>
          </div>
          <div className="flex items-center gap-1">
            {onOpenFullPage ? (
              <button
                type="button"
                onClick={onOpenFullPage}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-border-subtle)] hover:text-[var(--color-text)]"
                aria-label="在独立页面打开设置"
                title="在独立页面打开"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            ) : null}
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-border-subtle)] hover:text-[var(--color-text)]"
                aria-label="关闭设置"
                title="关闭设置 (Esc)"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        {mobileTabsNav}

        {/* Desktop flush left navigation rail inside dialog */}
        <aside className="hidden h-full w-56 shrink-0 flex-col border-r border-[color-mix(in_srgb,var(--color-border)_62%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_70%,transparent)] md:flex">
          <div className="flex h-12 shrink-0 items-center justify-between px-4 pt-1">
            <h2 className="font-serif-editorial text-base font-semibold leading-tight text-[var(--color-text)]">
              设置
            </h2>
            <kbd className="rounded border border-[color-mix(in_srgb,var(--color-border)_70%,transparent)] bg-[color-mix(in_srgb,var(--color-bg)_70%,transparent)] px-1.5 py-0.5 font-mono text-[10px] leading-none text-[var(--color-text-faint)]">
              ⌘ ,
            </kbd>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-4 pt-1">
            {navItemsContent}
          </div>
        </aside>

        {/* Right pane: slim top window bar + scrollable section content */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <header className="hidden h-11 shrink-0 items-center justify-between border-b border-[color-mix(in_srgb,var(--color-border)_52%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_38%,transparent)] px-6 md:flex">
            <div className="flex min-w-0 items-center gap-1.5 text-xs text-[var(--color-text-faint)]">
              <span>{activeMeta.group}</span>
              <span aria-hidden="true">/</span>
              <span className="truncate font-medium text-[var(--color-text)]">
                {activeMeta.label}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {onOpenFullPage ? (
                <button
                  type="button"
                  onClick={onOpenFullPage}
                  className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-2xs font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-border-subtle)_85%,transparent)] hover:text-[var(--color-text)]"
                  title="展开为独立设置页"
                >
                  <Maximize2 className="h-3 w-3" />
                  <span>在页面中打开</span>
                </button>
              ) : null}
              {onClose ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-border-subtle)_85%,transparent)] hover:text-[var(--color-text)]"
                  aria-label="关闭设置"
                  title="关闭设置 (Esc)"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </header>

          <main
            className={cn(
              'min-h-0 flex-1',
              section === 'theme'
                ? 'overflow-y-auto px-5 py-4 lg:flex lg:flex-col lg:overflow-hidden'
                : 'overflow-y-auto px-5 py-5 md:px-7 md:py-6',
            )}
          >
            <div
              className={cn(
                section === 'theme'
                  ? 'lg:flex lg:h-full lg:min-h-0 lg:flex-1 lg:flex-col'
                  : 'space-y-8 pb-6',
              )}
            >
              {renderSection()}
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex h-full w-full flex-col overflow-hidden bg-transparent md:flex-row"
      data-settings-variant={isEditorial ? 'editorial' : 'workbench'}
      data-settings-surface="page"
    >
      {mobileTabsNav}

      {/* Centered Desktop Composition: Sidebar sits snugly beside content */}
      <div
        className={cn(
          'min-h-0 flex-1',
          section === 'theme'
            ? 'overflow-y-auto lg:overflow-hidden'
            : 'overflow-y-auto',
        )}
      >
        <div
          className={cn(
            'mx-auto flex w-full items-start gap-8 px-5 py-6 md:px-8 md:py-7',
            section === 'theme'
              ? 'max-w-[1380px] pb-6 lg:h-full lg:pb-7'
              : 'max-w-[1060px] pb-12',
          )}
        >
          {/* Desktop Left Sidebar */}
          <aside className="hidden w-52 shrink-0 self-start rounded-2xl border border-[color-mix(in_srgb,var(--color-border)_62%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_68%,transparent)] p-2.5 backdrop-blur-md md:sticky md:top-7 md:block">
            <div className="mb-3.5 px-2.5 pt-1">
              <h1 className="font-serif-editorial text-lg font-semibold leading-tight text-[var(--color-text)]">
                设置
              </h1>
              <div className="mt-0.5 text-2xs text-[var(--color-text-faint)]">账户、外观与写作</div>
            </div>

            {navItemsContent}
          </aside>

          {/* Right Content Pane */}
          <main
            className={cn(
              'min-w-0 flex-1',
              section === 'theme'
                ? 'lg:flex lg:h-full lg:flex-col'
                : 'space-y-8',
            )}
          >
            <div
              className={cn(
                section === 'theme'
                  ? 'lg:flex lg:h-full lg:flex-col'
                  : 'space-y-8',
              )}
            >
              {renderSection()}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
