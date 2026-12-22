export const LICENSE_SESSION_KEY = 'foliobranch.portal.session';

export const LICENSE_PLAN_LABELS: Record<string, string> = {
  pro_monthly: '月度会员',
  pro_yearly: '年度会员',
  pro_lifetime: '永久会员',
  pro_trial: 'Pro 试用',
  free: 'Free 免费版',
};

export function readLicenseSessionToken(): string | null {
  try {
    return window.sessionStorage.getItem(LICENSE_SESSION_KEY);
  } catch {
    return null;
  }
}

export function writeLicenseSessionToken(token: string | null): void {
  try {
    if (token) window.sessionStorage.setItem(LICENSE_SESSION_KEY, token);
    else window.sessionStorage.removeItem(LICENSE_SESSION_KEY);
  } catch {
    // Storage may be unavailable in private contexts; the token stays in memory.
  }
}

export function readLicenseQueryParam(name: string): string {
  try {
    return new URLSearchParams(window.location.search).get(name)?.trim() || '';
  } catch {
    return '';
  }
}
