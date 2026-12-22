export type DesktopPlatformId = 'macos-arm64' | 'macos-intel' | 'windows' | 'linux';

export interface DesktopReleaseChannel {
  id: DesktopPlatformId;
  name: string;
  archLabel: string;
  packageExt: string;
  requirements: string;
  downloadUrl: string;
  recommended?: boolean;
}

export const APP_VERSION = (import.meta.env.VITE_DESKTOP_VERSION as string | undefined)?.trim() || '1.1.0';

export const DESKTOP_RELEASE_CHANNELS: DesktopReleaseChannel[] = [
  {
    id: 'macos-arm64',
    name: 'macOS',
    archLabel: 'Apple Silicon (M1 – M4)',
    packageExt: '.dmg',
    requirements: 'macOS 12 Monterey 及以上',
    downloadUrl: (import.meta.env.VITE_DESKTOP_MAC_ARM64_URL as string | undefined)?.trim() || '',
    recommended: true,
  },
  {
    id: 'macos-intel',
    name: 'macOS',
    archLabel: 'Intel x64 处理器',
    packageExt: '.dmg',
    requirements: 'macOS 12 Monterey 及以上',
    downloadUrl: (import.meta.env.VITE_DESKTOP_MAC_INTEL_URL as string | undefined)?.trim() || '',
  },
  {
    id: 'windows',
    name: 'Windows',
    archLabel: '64-bit 安装包 (x64)',
    packageExt: '.exe',
    requirements: 'Windows 10 / 11 (64 位)',
    downloadUrl: (import.meta.env.VITE_DESKTOP_WINDOWS_URL as string | undefined)?.trim() || '',
  },
  {
    id: 'linux',
    name: 'Linux',
    archLabel: 'x86_64 通用镜像',
    packageExt: '.AppImage',
    requirements: 'Ubuntu 22.04+ / Debian / Fedora',
    downloadUrl: (import.meta.env.VITE_DESKTOP_LINUX_URL as string | undefined)?.trim() || '',
  },
];

export function detectPreferredPlatform(): DesktopPlatformId {
  if (typeof navigator === 'undefined') return 'macos-arm64';
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('win')) return 'windows';
  if (ua.includes('linux') && !ua.includes('android')) return 'linux';
  return 'macos-arm64';
}

export function getExtensionDownloadUrl(isLocalEngine: boolean): string {
  const customUrl = (import.meta.env.VITE_EXTENSION_DOWNLOAD_URL as string | undefined)?.trim();
  if (customUrl) return customUrl;
  return isLocalEngine ? '/api/extension/download' : '/downloads/foliobranch-browser-clipper.zip';
}
