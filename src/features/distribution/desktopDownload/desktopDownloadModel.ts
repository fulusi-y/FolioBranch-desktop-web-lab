import type { DesktopPlatformId } from '../../../config/releases';

export const EVT_OPEN_DESKTOP_DOWNLOAD = 'foliobranch:open-desktop-download';

export function openDesktopDownloadModal(platform?: DesktopPlatformId): void {
  window.dispatchEvent(new CustomEvent(EVT_OPEN_DESKTOP_DOWNLOAD, { detail: { platform } }));
}

export interface DesktopDownloadDialogProps {
  onEnterDemoWorkspace?: () => void;
}
