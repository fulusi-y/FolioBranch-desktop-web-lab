import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import { useAuthEntitlements } from '../../hooks/useAuthEntitlements';
import { openExternalUrl } from '../../lib/openExternal';
import {
  CHECKOUT_POLL_INTERVAL_MS,
  CHECKOUT_TIMEOUT_MS,
  type AccountPlansProps,
} from './accountPlansModel';

export interface AccountCheckoutState {
  token: string;
  url: string;
  planCode: string;
}

export type AccountCheckoutPhase = 'waiting' | 'paid' | 'timeout' | 'error';

export function useAccountCheckout({ onPurchased }: AccountPlansProps) {
  const { entitlements } = useAuthEntitlements();
  const [busy, setBusy] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [checkout, setCheckout] = useState<AccountCheckoutState | null>(null);
  const [checkoutState, setCheckoutState] = useState<AccountCheckoutPhase>('waiting');
  const [error, setError] = useState<string | null>(null);
  const startedAt = useRef(0);
  const onPurchasedRef = useRef(onPurchased);
  onPurchasedRef.current = onPurchased;

  const isLifetime =
    entitlements.isPro &&
    (entitlements.plan === 'pro_lifetime' || entitlements.membershipTier === 'pro_lifetime');

  useEffect(() => {
    const boundEmail = entitlements.boundEmail;
    if (boundEmail) setEmail((current) => current || boundEmail);
  }, [entitlements.boundEmail]);

  const openCheckout = async (planCode: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('请填写接收授权码的邮箱');
      return;
    }
    if (!entitlements.machineId) {
      setError('正在读取本机机器码，请稍后重试');
      return;
    }
    if (busy) return;
    setBusy(planCode);
    setError(null);
    try {
      const session = await api.createCheckoutSession({
        email: cleanEmail,
        planCode,
        machineId: entitlements.machineId || '',
      });
      setCheckout({
        token: session.checkoutToken,
        url: session.checkoutUrl,
        planCode,
      });
      setCheckoutState('waiting');
      startedAt.current = Date.now();
      await openExternalUrl(session.checkoutUrl);
      toast.info('已在系统浏览器打开官网收银台，请在结算台选择支付渠道');
    } catch (err) {
      const message = err instanceof Error ? err.message : '创建结算会话失败';
      setError(message);
      toast.error(message);
    } finally {
      setBusy(null);
    }
  };

  useEffect(() => {
    if (!checkout || checkoutState === 'paid') return undefined;
    let cancelled = false;
    let timer: number | undefined;

    const poll = async () => {
      if (cancelled) return;
      if (Date.now() - startedAt.current > CHECKOUT_TIMEOUT_MS) {
        setCheckoutState('timeout');
        return;
      }
      try {
        const session = await api.getCheckoutSession(checkout.token);
        if (session.status === 'fulfilled' && session.licenseCode) {
          setCheckoutState('paid');
          onPurchasedRef.current?.(session.licenseCode, session.planCode);
          toast.success('支付成功，授权码已自动填入下方激活框');
          return;
        }
      } catch {
        // The checkout page may still be open; keep polling quietly.
      }
      if (!cancelled) timer = window.setTimeout(poll, CHECKOUT_POLL_INTERVAL_MS);
    };

    timer = window.setTimeout(poll, 1200);
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [checkout, checkoutState]);

  const reopenCheckout = () => {
    if (!checkout) return;
    void openExternalUrl(checkout.url);
  };

  const refreshCheckout = async () => {
    if (!checkout) return;
    try {
      const session = await api.getCheckoutSession(checkout.token);
      if (session.status === 'fulfilled' && session.licenseCode) {
        setCheckoutState('paid');
        onPurchasedRef.current?.(session.licenseCode, session.planCode);
        toast.success('支付成功，授权码已自动填入下方激活框');
        return;
      }
      toast.info('订单仍在等待支付');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '查询订单失败');
    }
  };

  return {
    entitlements,
    busy,
    email,
    setEmail,
    checkout,
    checkoutState,
    error,
    setError,
    isLifetime,
    openCheckout,
    reopenCheckout,
    refreshCheckout,
  };
}

export type AccountCheckoutController = ReturnType<typeof useAccountCheckout>;
