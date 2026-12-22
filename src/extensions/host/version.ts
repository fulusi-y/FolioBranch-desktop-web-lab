import { APP_VERSION } from '../../config/releases';
import type { ExtensionManifest } from '../contracts/manifest';

interface Semver {
  major: number;
  minor: number;
  patch: number;
  prerelease: string[];
}

const SEMVER_PATTERN =
  /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/;

export function parseSemver(version: string): Semver | null {
  const match = SEMVER_PATTERN.exec(version.trim());
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ? match[4].split('.') : [],
  };
}

export function compareSemver(left: string, right: string): number {
  const a = parseSemver(left);
  const b = parseSemver(right);
  if (!a || !b) return 0;

  for (const key of ['major', 'minor', 'patch'] as const) {
    if (a[key] !== b[key]) return a[key] < b[key] ? -1 : 1;
  }

  if (!a.prerelease.length && !b.prerelease.length) return 0;
  if (!a.prerelease.length) return 1;
  if (!b.prerelease.length) return -1;

  const length = Math.max(a.prerelease.length, b.prerelease.length);
  for (let index = 0; index < length; index += 1) {
    const leftPart = a.prerelease[index];
    const rightPart = b.prerelease[index];
    if (leftPart === undefined) return -1;
    if (rightPart === undefined) return 1;
    if (leftPart === rightPart) continue;
    const leftNumeric = /^\d+$/.test(leftPart);
    const rightNumeric = /^\d+$/.test(rightPart);
    if (leftNumeric && rightNumeric) {
      return Number(leftPart) < Number(rightPart) ? -1 : 1;
    }
    if (leftNumeric) return -1;
    if (rightNumeric) return 1;
    return leftPart < rightPart ? -1 : 1;
  }
  return 0;
}

export function isExtensionCompatible(
  manifest: ExtensionManifest,
  appVersion: string = APP_VERSION,
): boolean {
  const compatibility = manifest.compatibility;
  if (!compatibility) return true;
  if (compatibility.app !== 'foliobranch') return false;

  if (compareSemver(appVersion, compatibility.minVersion) < 0) return false;
  if (
    compatibility.maxVersion &&
    compareSemver(appVersion, compatibility.maxVersion) > 0
  ) {
    return false;
  }
  return true;
}

export function extensionCompatibilityMessage(
  manifest: ExtensionManifest,
  appVersion: string = APP_VERSION,
): string | null {
  if (isExtensionCompatible(manifest, appVersion)) return null;
  const compatibility = manifest.compatibility;
  if (!compatibility) return null;

  if (compatibility.app !== 'foliobranch') {
    return `扩展仅支持 ${compatibility.app}，当前应用是 foliobranch。`;
  }
  if (compareSemver(appVersion, compatibility.minVersion) < 0) {
    return `需要 FolioBranch ${compatibility.minVersion} 或更高版本，当前为 ${appVersion}。`;
  }
  return `仅支持 FolioBranch ${compatibility.maxVersion} 及以下版本，当前为 ${appVersion}。`;
}
