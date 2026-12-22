import { useEffect, useId, useState } from 'react';
import { toast } from 'sonner';
import { useAuthEntitlements } from '../../hooks/useAuthEntitlements';
import { getPortalApiBaseUrl } from '../../lib/portalApi';
import { useRuntimeMode } from '../../lib/runtimeEngine';
import type { AccountLicenseCardProps } from './accountLicenseModel';

export function useAccountLicense({
  layout = 'row',
  prefillLicenseKey,
}: AccountLicenseCardProps) {
  const { entitlements, activateLicense, deactivateLicense, refreshEntitlements } =
    useAuthEntitlements();
  const { isSandbox } = useRuntimeMode();
  const inputId = useId();
  const portalBase = getPortalApiBaseUrl();
  const manageParams = new URLSearchParams();
  if (entitlements.boundEmail) manageParams.set('email', entitlements.boundEmail);
  if (entitlements.machineId) manageParams.set('machineId', entitlements.machineId);
  const manageQuery = manageParams.toString();
  const manageUrl = portalBase
    ? `${portalBase}/license${manageQuery ? `?${manageQuery}` : ''}`
    : '';

  const [licenseInput, setLicenseInput] = useState('');
  const [licenseBusy, setLicenseBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedMachine, setCopiedMachine] = useState(false);
  const [licenseError, setLicenseError] = useState<string | null>(null);

  const isRow = layout === 'row';
  const isPurchased =
    entitlements.isPro &&
    ['pro', 'pro_monthly', 'pro_yearly', 'pro_lifetime'].includes(entitlements.plan);
  const isTrial =
    entitlements.isPro &&
    (entitlements.plan === 'trial' || entitlements.plan === 'pro_trial');

  useEffect(() => {
    if (!prefillLicenseKey) return undefined;
    setLicenseInput(prefillLicenseKey);
    setLicenseError(null);
    const timer = window.setTimeout(() => {
      const selector = isRow
        ? '[data-account-license-input]'
        : '[data-account-license-input-dialog]';
      const input = document.querySelector<HTMLInputElement>(selector);
      input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      input?.focus({ preventScroll: true });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [prefillLicenseKey, isRow]);

  const handleCopyMachineId = async () => {
    if (!entitlements.machineId) return;
    try {
      await navigator.clipboard.writeText(entitlements.machineId);
      setCopiedMachine(true);
      toast.success('已复制本机机器码');
      setTimeout(() => setCopiedMachine(false), 1600);
    } catch {
      toast.error('复制失败，请手动选中复制');
    }
  };

  const handleActivateKey = async () => {
    if (!licenseInput.trim() || licenseBusy) return;
    setLicenseBusy(true);
    setLicenseError(null);
    try {
      const code = licenseInput.trim();
      await activateLicense(code);
      setLicenseInput('');
      toast.success(code.startsWith('FB-KEY-') ? 'Pro 专业版授权已绑定本机' : 'Pro 专业版授权已离线验证激活');
    } catch (err) {
      const message = err instanceof Error ? err.message : '激活失败';
      setLicenseError(message);
      toast.error(message);
    } finally {
      setLicenseBusy(false);
    }
  };

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await refreshEntitlements();
      toast.success('已刷新授权状态');
    } finally {
      setRefreshing(false);
    }
  };

  const handleDeactivate = async () => {
    if (licenseBusy) return;
    if (!window.confirm('解绑后本机将回到 Free 免费版，确认继续？')) return;
    setLicenseBusy(true);
    setLicenseError(null);
    try {
      await deactivateLicense();
      toast.success('已切换回 Free 免费版视角');
    } catch (err) {
      const message = err instanceof Error ? err.message : '切换失败';
      setLicenseError(message);
      toast.error(message);
    } finally {
      setLicenseBusy(false);
    }
  };

  return {
    entitlements,
    isSandbox,
    inputId,
    manageUrl,
    licenseInput,
    setLicenseInput,
    licenseBusy,
    refreshing,
    copiedMachine,
    licenseError,
    setLicenseError,
    isRow,
    isPurchased,
    isTrial,
    handleCopyMachineId,
    handleActivateKey,
    handleRefresh,
    handleDeactivate,
  };
}

export type AccountLicenseState = ReturnType<typeof useAccountLicense>;
