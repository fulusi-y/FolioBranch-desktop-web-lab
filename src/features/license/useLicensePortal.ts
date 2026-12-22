import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  deactivatePortalDevice,
  fetchPortalDevices,
  fetchPortalMe,
  fetchPortalOrders,
  recoverPortalLicense,
  requestPortalMagicLink,
  verifyPortalMagicLink,
  type PortalDevice,
  type PortalMe,
  type PortalOrder,
} from '../../lib/portalApi';
import {
  readLicenseQueryParam,
  readLicenseSessionToken,
  writeLicenseSessionToken,
} from './licensePortalModel';

export function useLicensePortal() {
  const [email, setEmail] = useState(() => readLicenseQueryParam('email'));
  const [targetMachineId] = useState(() => readLicenseQueryParam('machineId'));
  const [sessionToken, setSessionToken] = useState<string | null>(readLicenseSessionToken);
  const [me, setMe] = useState<PortalMe | null>(null);
  const [devices, setDevices] = useState<PortalDevice[]>([]);
  const [orders, setOrders] = useState<PortalOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedOrder, setCopiedOrder] = useState<string | null>(null);
  const [recovering, setRecovering] = useState(false);
  const [recoveredCode, setRecoveredCode] = useState<string | null>(null);
  const [copiedRecovered, setCopiedRecovered] = useState(false);
  const [sending, setSending] = useState(false);
  const [deactivating, setDeactivating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [devLink, setDevLink] = useState<string | null>(null);

  const loadAccount = useCallback(async (token: string) => {
    setLoading(true);
    setError(null);
    try {
      const [profile, deviceData, orderData] = await Promise.all([
        fetchPortalMe(token),
        fetchPortalDevices(token).catch(() => ({ devices: [] })),
        fetchPortalOrders(token).catch(() => ({ orders: [] })),
      ]);
      setMe(profile);
      setDevices(deviceData.devices);
      setOrders(orderData.orders);
    } catch (err) {
      setMe(null);
      setDevices([]);
      setOrders([]);
      setError(err instanceof Error ? err.message : '无法加载授权信息');
    } finally {
      setLoading(false);
    }
  }, []);

  const acceptSession = useCallback(
    (token: string) => {
      setSessionToken(token);
      writeLicenseSessionToken(token);
      void loadAccount(token);
    },
    [loadAccount],
  );

  useEffect(() => {
    const urlToken = new URLSearchParams(window.location.search).get('token') || '';
    if (!urlToken) {
      if (sessionToken) void loadAccount(sessionToken);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    verifyPortalMagicLink(urlToken)
      .then((result) => {
        if (!active) return;
        const params = new URLSearchParams(window.location.search);
        params.delete('token');
        const query = params.toString();
        window.history.replaceState({}, '', query ? `/license?${query}` : '/license');
        acceptSession(result.token);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : '授权管理链接无效或已过期');
        setLoading(false);
      });
    return () => {
      active = false;
    };
    // The URL token is a one-time login credential; only run when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestLink = async (event: FormEvent) => {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('请输入有效的邮箱地址');
      return;
    }
    setSending(true);
    setError(null);
    setNotice(null);
    setDevLink(null);
    try {
      const result = await requestPortalMagicLink(cleanEmail, targetMachineId || undefined);
      setNotice('授权管理链接已发送，请查收邮箱。链接 10 分钟内有效，只能使用一次。');
      if (result.devLink) setDevLink(result.devLink);
    } catch (err) {
      setError(err instanceof Error ? err.message : '发送授权管理链接失败');
    } finally {
      setSending(false);
    }
  };

  const deactivate = async (device: PortalDevice) => {
    if (!sessionToken || deactivating) return;
    if (
      !window.confirm(
        `确认解绑「${device.deviceName || device.machineId}」？解绑后该设备会回到 Free。`,
      )
    ) {
      return;
    }
    setDeactivating(device.machineId);
    setError(null);
    try {
      await deactivatePortalDevice(sessionToken, device.machineId);
      setNotice(`已解绑 ${device.deviceName || device.machineId}`);
      await loadAccount(sessionToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : '解绑失败');
    } finally {
      setDeactivating(null);
    }
  };

  const copyOrderCode = async (order: PortalOrder) => {
    if (!order.licenseCode) return;
    try {
      await navigator.clipboard.writeText(order.licenseCode);
      setCopiedOrder(order.id);
      window.setTimeout(() => setCopiedOrder(null), 1800);
    } catch {
      setNotice('复制失败，请手动选中授权码复制。');
    }
  };

  const recoverCurrentDevice = async () => {
    if (!sessionToken || !targetMachineId || recovering) return;
    setRecovering(true);
    setError(null);
    setNotice(null);
    try {
      const result = await recoverPortalLicense(sessionToken, targetMachineId);
      setRecoveredCode(result.certificate);
      setNotice('已为当前桌面设备签发离线授权证书，请复制并粘贴回桌面端激活。');
      await loadAccount(sessionToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : '恢复当前设备授权失败');
    } finally {
      setRecovering(false);
    }
  };

  const copyRecoveredCode = async () => {
    if (!recoveredCode) return;
    try {
      await navigator.clipboard.writeText(recoveredCode);
      setCopiedRecovered(true);
      window.setTimeout(() => setCopiedRecovered(false), 1800);
    } catch {
      setNotice('复制失败，请手动选中离线授权证书复制。');
    }
  };

  const logout = () => {
    writeLicenseSessionToken(null);
    setSessionToken(null);
    setMe(null);
    setDevices([]);
    setOrders([]);
    setRecoveredCode(null);
    setNotice(null);
    setError(null);
  };

  const membership = me?.membership;
  const hasMembership = Boolean(membership?.isPro);
  const sessionReady = Boolean(sessionToken && me);

  return {
    email,
    setEmail,
    targetMachineId,
    me,
    devices,
    orders,
    loading,
    copiedOrder,
    recovering,
    recoveredCode,
    copiedRecovered,
    sending,
    deactivating,
    error,
    notice,
    devLink,
    membership,
    hasMembership,
    sessionReady,
    requestLink,
    deactivate,
    copyOrderCode,
    recoverCurrentDevice,
    copyRecoveredCode,
    logout,
  };
}

export type LicensePortalState = ReturnType<typeof useLicensePortal>;
