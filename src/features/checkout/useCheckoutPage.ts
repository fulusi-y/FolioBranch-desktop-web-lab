import { useEffect, useState } from 'react';
import {
  fetchPortalCheckoutSession,
  formatPortalPrice,
  payPortalCheckoutSession,
  type PortalCheckoutSession,
} from '../../lib/portalApi';

export function useCheckoutPage() {
  const token = new URLSearchParams(window.location.search).get('token') || '';
  const [session, setSession] = useState<PortalCheckoutSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [licenseCode, setLicenseCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('缺少结算会话 token，请从定价页重新发起购买。');
      setLoading(false);
      return;
    }
    let active = true;
    fetchPortalCheckoutSession(token)
      .then((data) => {
        if (!active) return;
        setSession(data);
        if (data.licenseCode) setLicenseCode(data.licenseCode);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : '加载结算会话失败');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const payMock = async () => {
    if (!token || paying || licenseCode) return;
    setPaying(true);
    setError(null);
    try {
      const data = await payPortalCheckoutSession(token, 'mock');
      setLicenseCode(data.licenseCode);
      setSession((current) =>
        current
          ? {
              ...current,
              status: data.status,
              licenseCode: data.licenseCode,
              planCode: data.plan || current.planCode,
            }
          : current,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : '支付失败，请稍后重试');
    } finally {
      setPaying(false);
    }
  };

  const copyCode = async () => {
    if (!licenseCode) return;
    try {
      await navigator.clipboard.writeText(licenseCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // The code stays selectable if the clipboard is unavailable.
    }
  };

  const isWeb = session?.client === 'web';
  const planName = session?.plan?.label || session?.planCode || 'Pro 会员';
  const price = formatPortalPrice(session?.amountCents, session?.currency);

  return {
    session,
    loading,
    error,
    paying,
    licenseCode,
    copied,
    payMock,
    copyCode,
    isWeb,
    planName,
    price,
  };
}

export type CheckoutPageState = ReturnType<typeof useCheckoutPage>;
