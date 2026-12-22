import {
  APP_VERSION,
  DESKTOP_RELEASE_CHANNELS,
  getExtensionDownloadUrl,
  type DesktopReleaseChannel,
} from '../../config/releases';
import { isTauriRuntime } from '../runtimeEngine';
import {
  getPortalApiBaseUrl,
  portalRequest,
} from './portalClient';
import type { PortalReleasesManifest } from './portalTypes';

let cachedManifest: PortalReleasesManifest | null = null;

/**
 * Fetches live Desktop Release Manifest from the Cloud Portal API (GET /v1/releases)
 * when VITE_PORTAL_API_URL is configured; gracefully falls back to static build-time release config.
 */
export async function fetchPortalReleases(isLocalEngine: boolean): Promise<PortalReleasesManifest> {
  if (cachedManifest) return cachedManifest;

  const fallback: PortalReleasesManifest = {
    version: APP_VERSION,
    extensionDownloadUrl: getExtensionDownloadUrl(isLocalEngine),
    channels: DESKTOP_RELEASE_CHANNELS,
    source: 'static-config',
  };

  const base = getPortalApiBaseUrl();
  if (!isTauriRuntime() && !base) {
    cachedManifest = fallback;
    return fallback;
  }

  try {
    const data = await portalRequest<{
      version?: string;
      extensionDownloadUrl?: string;
      channels?: DesktopReleaseChannel[];
    }>('/v1/releases');
    if (data && Array.isArray(data.channels) && data.channels.length > 0) {
      cachedManifest = {
        version: data.version || APP_VERSION,
        extensionDownloadUrl: data.extensionDownloadUrl || fallback.extensionDownloadUrl,
        channels: data.channels,
        source: 'portal-api',
      };
      return cachedManifest;
    }
  } catch {
    // Offline or Portal API unreachable -> silently use static fallback
  }

  return fallback;
}
