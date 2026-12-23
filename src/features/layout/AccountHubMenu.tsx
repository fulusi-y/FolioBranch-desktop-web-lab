import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Crown,
  Info,
  Layers,
  Lock,
  Moon,
  Palette,
  Puzzle,
  Settings,
  Sun,
  Trash2,
} from 'lucide-react';
import { useAuthEntitlements } from '../../hooks/useAuthEntitlements';
import { useRailLabelsPref, useThemeMode, type SettingsSection } from '../../hooks/usePrefs';
import type { WorkspaceDTO } from '../../lib/gitkeep';
import { cn } from '../../lib/utils';
import { AppIcon } from '../../registries/iconPacks';

interface AccountHubMenuProps {
  variant: 'rail' | 'bar';
  activeWorkspace: WorkspaceDTO | null;
  workspaces: WorkspaceDTO[];
  trashCount?: number;
  onSwitchWorkspace: (workspaceId: string) => Promise<void>;
  onOpenSettings: (section?: SettingsSection) => void;
  onOpenTrash?: () => void;
  onOpenWelcome?: () => void;
}

interface MenuCoords {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

const HUB_WIDTH = 280;
const HUB_ESTIMATED_HEIGHT = 440;

export const AccountHubMenu: React.FC<AccountHubMenuProps> = ({
  variant,
  activeWorkspace,
  workspaces,
  trashCount = 0,
  onSwitchWorkspace,
  onOpenSettings,
  onOpenTrash,
  onOpenWelcome,
}) => {
  const { entitlements, openUpgradeModal } = useAuthEntitlements();
  const { isDark, toggleQuick } = useThemeMode();
  const [showRailLabels] = useRailLabelsPref();

  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState<'main' | 'workspaces'>('main');
  const [switchingId, setSwitchingId] = useState<string | null>(null);
  const [coords, setCoords] = useState<MenuCoords | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const activeName = activeWorkspace?.name ?? '默认工作区';

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (variant === 'rail') {
      const left = Math.min(rect.right + 10, Math.max(8, vw - HUB_WIDTH - 8));
      const spaceBelow = vh - rect.bottom;
      if (rect.top > HUB_ESTIMATED_HEIGHT || spaceBelow < 160) {
        const bottom = Math.max(10, vh - rect.bottom);
        setCoords({ left, bottom });
      } else {
        setCoords({ left, top: Math.max(8, rect.top) });
      }
    } else {
      const right = Math.max(8, vw - rect.right);
      const top = Math.min(rect.bottom + 8, Math.max(8, vh - HUB_ESTIMATED_HEIGHT - 8));
      setCoords({ top, right });
    }
  }, [variant]);

  useEffect(() => {
    if (!open) {
      setPanel('main');
      return undefined;
    }
    updatePosition();
    const onDocDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        if (panel === 'workspaces') {
          setPanel('main');
        } else {
          setOpen(false);
          triggerRef.current?.focus();
        }
      }
    };
    window.addEventListener('mousedown', onDocDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.removeEventListener('mousedown', onDocDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open, panel, updatePosition]);

  const handleSelectWorkspace = async (workspace: WorkspaceDTO) => {
    if (switchingId) return;
    if (workspace.id === activeWorkspace?.id) {
      setOpen(false);
      return;
    }
    setSwitchingId(workspace.id);
    try {
      await onSwitchWorkspace(workspace.id);
    } finally {
      setSwitchingId(null);
      setOpen(false);
    }
  };

  const openSection = (section?: SettingsSection) => {
    setOpen(false);
    onOpenSettings(section);
  };

  const avatarCircle = (size: 'sm' | 'md' | 'lg') => {
    const dim =
      size === 'lg'
        ? 'h-11 w-11'
        : size === 'md'
          ? showRailLabels
            ? 'h-7 w-7'
            : 'h-8 w-8'
          : 'h-6 w-6';
    const iconDim = size === 'lg' ? 'h-5 w-5' : size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';

    return (
      <span
        className={cn(
          'relative inline-flex shrink-0 items-center justify-center rounded-full transition-colors',
          dim,
          entitlements.isPro
            ? 'border border-[color-mix(in_srgb,var(--color-accent)_45%,transparent)] bg-[color-mix(in_srgb,var(--color-accent)_16%,transparent)] text-[var(--color-accent-strong)]'
            : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]'
        )}
      >
        <AppIcon
          name={entitlements.isPro ? 'accountPro' : 'account'}
          className={iconDim}
        />
        {entitlements.isPro ? (
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--color-bg)] bg-[var(--color-accent)]"
          />
        ) : null}
      </span>
    );
  };

  const popover = open
    ? createPortal(
        <div
          ref={menuRef}
          role="dialog"
          aria-label={panel === 'workspaces' ? '切换工作区' : '账户与系统菜单'}
          style={{
            position: 'fixed',
            width: Math.min(HUB_WIDTH, window.innerWidth - 16),
            top: coords?.top,
            bottom: coords?.bottom,
            left: coords?.left,
            right: coords?.right,
            visibility: coords ? 'visible' : 'hidden',
          }}
          className="z-[100] overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--color-border)_82%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_95%,transparent)] p-2 shadow-[0_20px_56px_-14px_rgb(0_0_0_/_0.24)] backdrop-blur-xl"
        >
          {panel === 'workspaces' ? (
            <div>
              <div className="flex items-center gap-1.5 border-b border-[var(--color-border-subtle)] px-1 pb-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setPanel('main')}
                  aria-label="返回"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text)] dark:hover:bg-[var(--color-surface-subtle)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <span className="text-xs font-semibold text-[var(--color-text)]">切换工作区</span>
              </div>

              <div className="mt-1.5 max-h-60 space-y-0.5 overflow-y-auto">
                {workspaces.map((ws) => {
                  const isCurrent = ws.id === activeWorkspace?.id;
                  const isSample = ws.kind === 'sample';
                  return (
                    <button
                      key={ws.id}
                      type="button"
                      disabled={Boolean(switchingId)}
                      onClick={() => void handleSelectWorkspace(ws)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors',
                        isCurrent
                          ? 'bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)] font-medium text-[var(--color-text)]'
                          : 'text-[var(--color-text)] hover:bg-[var(--color-bg-subtle)] dark:hover:bg-[var(--color-surface-subtle)]'
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {isSample ? (
                          <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
                        ) : (
                          <Layers
                            className={cn(
                              'h-3.5 w-3.5 shrink-0',
                              isCurrent ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-muted)]'
                            )}
                          />
                        )}
                        <span className="truncate">{ws.name}</span>
                        {isSample ? (
                          <span className="shrink-0 text-[10px] text-[var(--color-text-faint)]">
                            只读
                          </span>
                        ) : null}
                      </span>
                      {isCurrent ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="mt-1.5 border-t border-[var(--color-border-subtle)] pt-1.5">
                <button
                  type="button"
                  onClick={() => openSection('general')}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text)] dark:hover:bg-[var(--color-surface-subtle)]"
                >
                  <span>管理全部工作区…</span>
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--color-text-faint)]" />
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Top Profile Header + Plan Strip */}
              <div className="rounded-xl bg-[color-mix(in_srgb,var(--color-bg-subtle)_72%,transparent)] p-3">
                <div className="flex items-center gap-3">
                  {avatarCircle('lg')}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-[var(--color-text)]">
                      {entitlements.isPro ? 'Pro 离线授权' : '本地离线工作台'}
                    </div>
                    <div className="mt-0.5 truncate text-2xs text-[var(--color-text-faint)]">
                      {entitlements.licenseKeyMasked
                        ? `授权码 · ${entitlements.licenseKeyMasked}`
                        : '免登录 · 数据仅保存在本机'}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[color-mix(in_srgb,var(--color-border)_70%,transparent)] bg-[var(--color-surface)] px-2.5 py-2">
                  <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-[var(--color-text)]">
                    <Crown
                      className={cn(
                        'h-3.5 w-3.5 shrink-0',
                        entitlements.isPro
                          ? 'text-[var(--color-accent)]'
                          : 'text-[var(--color-text-muted)]'
                      )}
                    />
                    <span className="truncate">
                      {entitlements.isPro ? 'Pro 专业版' : 'Free 免费版'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      if (entitlements.isPro) onOpenSettings('account');
                      else openUpgradeModal();
                    }}
                    className="shrink-0 rounded-md bg-[var(--color-accent)] px-2.5 py-1 text-2xs font-medium text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-strong)]"
                  >
                    {entitlements.isPro ? '管理授权' : '升级 Pro'}
                  </button>
                </div>
              </div>

              {/* Workspace Switcher Trigger (drill-down) */}
              <div className="mt-1.5 border-b border-[var(--color-border-subtle)] pb-1.5">
                <button
                  type="button"
                  onClick={() => setPanel('workspaces')}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
                >
                  <span className="flex shrink-0 items-center gap-2">
                    <Layers className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                    <span>工作区</span>
                  </span>
                  <span className="flex min-w-0 items-center gap-1 text-2xs text-[var(--color-text-muted)]">
                    <span className="truncate">{activeName}</span>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
                  </span>
                </button>
              </div>

              {/* Theme + Core Preferences */}
              <div className="mt-1.5 space-y-0.5 border-b border-[var(--color-border-subtle)] pb-1.5">
                <div className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs text-[var(--color-text)]">
                  <span className="flex items-center gap-2">
                    {isDark ? (
                      <Moon className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                    ) : (
                      <Sun className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                    )}
                    <span>界面明暗</span>
                  </span>
                  <div className="inline-flex rounded-md border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-0.5 text-2xs">
                    <button
                      type="button"
                      onClick={() => {
                        if (isDark) toggleQuick();
                      }}
                      className={cn(
                        'rounded px-2 py-0.5 transition-colors',
                        !isDark
                          ? 'bg-[var(--color-surface)] font-medium text-[var(--color-text)] shadow-2xs'
                          : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                      )}
                    >
                      浅色
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!isDark) toggleQuick();
                      }}
                      className={cn(
                        'rounded px-2 py-0.5 transition-colors',
                        isDark
                          ? 'bg-[var(--color-surface)] font-medium text-[var(--color-text)] shadow-2xs'
                          : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                      )}
                    >
                      深色
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openSection('appearance')}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
                >
                  <span className="flex items-center gap-2">
                    <Palette className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                    <span>外观与排版主题</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--color-text-faint)]" />
                </button>

                <button
                  type="button"
                  onClick={() => openSection('extensions')}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
                >
                  <span className="flex items-center gap-2">
                    <Puzzle className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                    <span>浏览器扩展 & MCP</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--color-text-faint)]" />
                </button>

                <button
                  type="button"
                  onClick={() => openSection('general')}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
                >
                  <span className="flex items-center gap-2">
                    <Settings className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                    <span>偏好设置</span>
                  </span>
                  <kbd className="rounded border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] leading-none text-[var(--color-text-faint)]">
                    ⌘ ,
                  </kbd>
                </button>
              </div>

              {/* Trash, Guide & About */}
              <div className="mt-1.5 space-y-0.5">
                {onOpenTrash ? (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onOpenTrash();
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
                  >
                    <span className="flex items-center gap-2">
                      <Trash2 className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                      <span>回收站</span>
                    </span>
                    <span className="flex items-center gap-1 text-2xs text-[var(--color-text-faint)] tabular-nums">
                      {trashCount > 0 ? <span>{trashCount}</span> : null}
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                ) : null}

                {onOpenWelcome ? (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onOpenWelcome();
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
                  >
                    <span className="flex items-center gap-2">
                      <Compass className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                      <span>使用指引与欢迎页</span>
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-[var(--color-text-faint)]" />
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => openSection('about')}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
                >
                  <span className="flex items-center gap-2">
                    <Info className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                    <span>关于 FolioBranch</span>
                  </span>
                  <span className="flex items-center gap-1 text-2xs text-[var(--color-text-faint)]">
                    <span>v1.1.0</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              </div>
            </>
          )}
        </div>,
        document.body
      )
    : null;

  if (variant === 'rail') {
    return (
      <div className="w-full">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label="账户与系统菜单"
          title={open ? undefined : entitlements.isPro ? 'Pro 离线授权 · 系统菜单' : '本地工作台 · 设置与授权'}
          className={cn(
            'group relative flex w-full flex-col items-center justify-center rounded-xl transition-colors',
            showRailLabels ? 'gap-1 py-1.5' : 'h-10',
            open
              ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow-2xs ring-1 ring-[var(--color-border-strong)]'
              : 'text-[var(--color-text-faint)] hover:bg-[var(--color-surface)]/70 dark:hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]'
          )}
        >
          {avatarCircle('md')}
          {showRailLabels ? (
            <span className="text-2xs font-medium leading-none whitespace-nowrap">
              {entitlements.isPro ? 'Pro' : '我的'}
            </span>
          ) : null}
          {!showRailLabels && !open ? (
            <span
              role="tooltip"
              className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-2xs font-medium text-[var(--color-text)] opacity-0 shadow-md transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100"
            >
              {entitlements.isPro ? 'Pro 离线授权 · 系统菜单' : '本地工作台 · 设置与授权'}
            </span>
          ) : null}
        </button>
        {popover}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="账户与系统菜单"
        title={open ? undefined : entitlements.isPro ? 'Pro 离线授权 · 系统菜单' : '本地工作台 · 设置与授权'}
        className={cn(
          'flex h-8 items-center gap-1.5 rounded-lg px-1.5 text-xs font-medium transition-colors',
          open
            ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow-2xs ring-1 ring-[var(--color-border-strong)]'
            : 'text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)]/80 hover:text-[var(--color-text)] dark:hover:bg-[var(--color-surface-subtle)]'
        )}
      >
        {avatarCircle('sm')}
        <span className="hidden sm:inline">{entitlements.isPro ? 'Pro' : 'Free'}</span>
        <ChevronDown
          className={cn(
            'h-3 w-3 text-[var(--color-text-faint)] transition-transform',
            open && 'rotate-180'
          )}
        />
      </button>
      {popover}
    </div>
  );
};
