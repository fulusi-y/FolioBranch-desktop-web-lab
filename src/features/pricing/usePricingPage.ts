import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useThemeMode } from '../../hooks/usePrefs';
import {
  createPortalCheckoutSession,
  fetchPortalPlans,
  type PortalPlan,
} from '../../lib/portalApi';

export function usePricingPage() {
  const { isDark } = useThemeMode();
  const [plans, setPlans] = useState<PortalPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selected, setSelected] = useState<PortalPlan | null>(null);
  const [email, setEmail] = useState('');
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const buyingRef = useRef(buying);
  buyingRef.current = buying;

  const byCode = useMemo(() => new Map(plans.map((plan) => [plan.code, plan])), [plans]);

  const loadPlans = () => {
    setLoading(true);
    setLoadError(null);
    fetchPortalPlans()
      .then((result) => setPlans(result))
      .catch((error) => {
        setLoadError(error instanceof Error ? error.message : '无法加载套餐，请稍后重试');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPlans();
  }, []);

  useEffect(() => {
    if (!selected) return undefined;
    setBuyError(null);
    const timer = window.setTimeout(() => emailRef.current?.focus(), 80);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !buyingRef.current) setSelected(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  const submitPurchase = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected || buying) return;
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setBuyError('请输入有效的邮箱地址，用于绑定授权与订单。');
      emailRef.current?.focus();
      return;
    }
    setBuying(true);
    setBuyError(null);
    try {
      const session = await createPortalCheckoutSession({
        email: trimmed,
        planCode: selected.code,
        client: 'web',
      });
      window.location.assign(session.checkoutUrl);
    } catch (error) {
      setBuyError(error instanceof Error ? error.message : '创建订单失败，请稍后重试');
      setBuying(false);
    }
  };

  return {
    isDark,
    plans,
    loading,
    loadError,
    selected,
    setSelected,
    email,
    setEmail,
    buying,
    buyError,
    emailRef,
    byCode,
    loadPlans,
    submitPurchase,
  };
}

export type PricingPageState = ReturnType<typeof usePricingPage>;
