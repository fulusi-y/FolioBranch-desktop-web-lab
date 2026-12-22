import React from 'react';
import {
  Blocks,
  Crown,
  Info,
  LayoutPanelTop,
  Palette,
  PenLine,
  Puzzle,
  SlidersHorizontal,
  SunMoon,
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
}) => {
  const { chrome } = useAppearance();
  const isEditorial = chrome === 'editorial';

  return (
    <div
      className="flex h-full w-full flex-col overflow-hidden bg-transparent md:flex-row"
      data-settings-variant={isEditorial ? 'editorial' : 'workbench'}
    >
      {/* Mobile horizontal section strip */}
      <nav className="shrink-0 overflow-x-auto border-b border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 md:hidden">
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

      {/* Desktop Left Sidebar */}
      <aside className="hidden h-full w-60 shrink-0 overflow-y-auto border-r border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-bg)_82%,transparent)] px-3 py-5 backdrop-blur-sm md:block">
        <div className="mb-5 px-2.5">
          <h1 className="font-serif-editorial text-lg font-semibold text-[var(--color-text)]">设置</h1>
          <div className="mt-0.5 text-2xs text-[var(--color-text-faint)]">账户、外观与写作</div>
        </div>

        <div className="space-y-5">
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
      </aside>

      {/* Right Content Pane */}
      <main
        className={cn(
          'h-full flex-1',
          section === 'theme'
            ? 'overflow-y-auto px-5 py-6 md:px-8 lg:overflow-hidden'
            : 'overflow-y-auto px-6 py-7 md:px-10',
        )}
      >
        <div
          className={cn(
            'mx-auto',
            section === 'theme'
              ? 'max-w-[1160px] pb-6 lg:flex lg:h-full lg:flex-col lg:pb-0'
              : 'max-w-3xl space-y-8 pb-12',
          )}
        >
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
        </div>
      </main>
    </div>
  );
};
