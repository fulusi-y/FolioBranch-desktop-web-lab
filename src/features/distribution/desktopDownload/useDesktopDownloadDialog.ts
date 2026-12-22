import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  APP_VERSION,
  DESKTOP_RELEASE_CHANNELS,
  detectPreferredPlatform,
  getExtensionDownloadUrl,
  type DesktopPlatformId,
  type DesktopReleaseChannel,
} from '../../../config/releases';
import { fetchPortalReleases } from '../../../lib/portalApi';
import { useRuntimeMode } from '../../../lib/runtimeEngine';
import { EVT_OPEN_DESKTOP_DOWNLOAD } from './desktopDownloadModel';

export function useDesktopDownloadDialog() {
  const { isLocalEngine, isSandbox } = useRuntimeMode();
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<DesktopPlatformId>(() => detectPreferredPlatform());
  const [pendingGuideVisible, setPendingGuideVisible] = useState(false);
  const [channels, setChannels] = useState<DesktopReleaseChannel[]>(DESKTOP_RELEASE_CHANNELS);
  const [version, setVersion] = useState<string>(APP_VERSION);
  const [extUrl, setExtUrl] = useState<string>(() => getExtensionDownloadUrl(isLocalEngine));

  useEffect(() => {
    const handler = (e: Event) => {
      const p = (e as CustomEvent<{ platform?: DesktopPlatformId }>).detail?.platform;
      if (p) setSelectedId(p);
      setPendingGuideVisible(false);
      setOpen(true);
    };
    window.addEventListener(EVT_OPEN_DESKTOP_DOWNLOAD, handler);
    return () => window.removeEventListener(EVT_OPEN_DESKTOP_DOWNLOAD, handler);
  }, []);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetchPortalReleases(isLocalEngine).then((manifest) => {
      if (!active) return;
      setChannels(manifest.channels);
      setVersion(manifest.version);
      setExtUrl(manifest.extensionDownloadUrl);
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      active = false;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, isLocalEngine]);

  const activeChannel = channels.find((c) => c.id === selectedId) || channels[0];

  const close = () => setOpen(false);

  const selectChannel = (id: DesktopPlatformId) => {
    setSelectedId(id);
    setPendingGuideVisible(false);
  };

  const handleDownloadClick = () => {
    if (activeChannel.downloadUrl) {
      const a = document.createElement('a');
      a.href = activeChannel.downloadUrl;
      a.download = `FolioBranch-${APP_VERSION}-${activeChannel.id}${activeChannel.packageExt}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success(`正在下载 ${activeChannel.name} (${activeChannel.archLabel}) 安装包`);
      return;
    }
    setPendingGuideVisible(true);
    toast.info('当前发行通道尚未绑定外部安装包 CDN 链接，可下方查看部署配置或先体验 Web 演示');
  };

  return {
    isLocalEngine,
    isSandbox,
    open,
    selectedId,
    pendingGuideVisible,
    channels,
    version,
    extUrl,
    activeChannel,
    close,
    selectChannel,
    handleDownloadClick,
  };
}

export type DesktopDownloadDialogState = ReturnType<typeof useDesktopDownloadDialog>;
