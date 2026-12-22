import { useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { toast } from 'sonner';
import { useAppearance } from '../../appearance';
import { APP_VERSION } from '../../config/releases';
import { useAppTheme } from '../../hooks/useAppTheme';
import {
  useIconPackPref,
  useThemeMode,
  useWorkspaceShellPref,
} from '../../hooks/usePrefs';
import { api } from '../../lib/api';
import { isTauriRuntime } from '../../lib/runtimeEngine';
import { listIconPacks } from '../../registries/iconPacks';
import { listWorkspaceShells } from '../../registries/workspaceShells';
import {
  DESKTOP_WELCOME_STEPS,
  type DesktopInfo,
  type DesktopWelcomePageProps,
} from './desktopWelcomeModel';

export function useDesktopWelcome({
  isNewUser,
  onComplete,
}: Pick<DesktopWelcomePageProps, 'isNewUser' | 'onComplete'>) {
  const [step, setStep] = useState(0);
  const [info, setInfo] = useState<DesktopInfo | null>(null);
  const [shellId, setShellId] = useWorkspaceShellPref();
  const [iconPack, setIconPack] = useIconPackPref();
  const { theme, setTheme } = useAppTheme();
  const { chrome } = useAppearance();
  const { mode, setMode, isDark, toggleQuick } = useThemeMode();
  const shells = listWorkspaceShells();
  const iconPacks = listIconPacks();

  useEffect(() => {
    if (!isTauriRuntime()) return;
    let cancelled = false;
    invoke<DesktopInfo>('desktop_info')
      .then((next) => {
        if (!cancelled) setInfo(next);
      })
      .catch(() => {
        // Diagnostics are best-effort; the welcome flow still works without them.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const version = info?.version || APP_VERSION;
  const ingressUrl = info?.engine?.ingressUrl || 'http://127.0.0.1:8001';

  const finish = () => {
    onComplete();
    if (isNewUser) {
      toast.success('欢迎配置已保存，已进入 FolioBranch 工作台');
    }
  };

  const handleOpenDataDirectory = () => {
    if (!isTauriRuntime()) return;
    void invoke('open_data_directory').catch((error) => {
      toast.error('无法打开数据目录', {
        description: error instanceof Error ? error.message : String(error),
      });
    });
  };

  const handleDownloadExtension = () => {
    if (!isTauriRuntime()) {
      window.location.assign('/downloads/foliobranch-browser-clipper.zip');
      return;
    }
    void api.downloadExtensionZip().catch((error) => {
      toast.error('下载扩展失败', {
        description: error instanceof Error ? error.message : String(error),
      });
    });
  };

  const goBack = () => setStep((value) => Math.max(0, value - 1));
  const goNext = () =>
    setStep((value) => Math.min(DESKTOP_WELCOME_STEPS.length - 1, value + 1));

  return {
    step,
    info,
    shellId,
    setShellId,
    iconPack,
    setIconPack,
    theme,
    setTheme,
    chrome,
    mode,
    setMode,
    isDark,
    toggleQuick,
    shells,
    iconPacks,
    version,
    ingressUrl,
    finish,
    handleOpenDataDirectory,
    handleDownloadExtension,
    goBack,
    goNext,
  };
}

export type DesktopWelcomeState = ReturnType<typeof useDesktopWelcome>;
