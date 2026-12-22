import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '../../../../lib/api';
import {
  flattenFolders,
  type FolderDTO,
  type IngestAuditLogDTO,
  type IntegrationsInfoDTO,
} from '../../../../lib/gitkeep';

export function useExtensionIntegrations(canViewLogs: boolean) {
  const [info, setInfo] = useState<IntegrationsInfoDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showToken, setShowToken] = useState(false);
  const [confirmRotate, setConfirmRotate] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [folders, setFolders] = useState<FolderDTO[]>([]);
  const [auditLogs, setAuditLogs] = useState<IngestAuditLogDTO[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const ingestToken = info?.ingestToken;
  const fetchLogsIfAllowed = useCallback(async () => {
    if (!canViewLogs) {
      setAuditLogs([]);
      return;
    }
    if (!ingestToken) return;
    setLogsLoading(true);
    try {
      const logs = await api.getIngestLogs(20, ingestToken);
      setAuditLogs(logs);
    } catch {
      // ignore audit load errors
    } finally {
      setLogsLoading(false);
    }
  }, [canViewLogs, ingestToken]);

  const fetchInfo = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [data, folderRes] = await Promise.all([api.getIntegrations(), api.listFolders(false)]);
      setInfo(data);
      setFolders(folderRes.folders);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : '加载集成配置失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchInfo();
  }, [fetchInfo]);

  useEffect(() => {
    void fetchLogsIfAllowed();
  }, [fetchLogsIfAllowed]);

  const handleCopy = useCallback(async (key: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success(`已复制${label}`);
      setTimeout(() => {
        setCopiedKey((cur) => (cur === key ? null : cur));
      }, 1800);
    } catch {
      toast.error('复制失败，请手动选中复制');
    }
  }, []);

  const handleRotateToken = useCallback(async () => {
    if (rotating) return;
    setRotating(true);
    try {
      const next = await api.rotateIngestToken();
      setInfo(next);
      setShowToken(true);
      setConfirmRotate(false);
      toast.success('已生成新的 Bearer Ingest Token，请同步更新扩展与 MCP 配置');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '轮换令牌失败');
    } finally {
      setRotating(false);
    }
  }, [rotating]);

  return {
    info,
    loading,
    loadError,
    showToken,
    setShowToken,
    confirmRotate,
    setConfirmRotate,
    rotating,
    copiedKey,
    folders,
    flatFolders: flattenFolders(folders),
    auditLogs,
    logsLoading,
    fetchInfo,
    fetchLogsIfAllowed,
    handleCopy,
    handleRotateToken,
  };
}

export type ExtensionIntegrationsState = ReturnType<typeof useExtensionIntegrations>;
