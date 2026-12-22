import { useMemo, useRef, useState } from 'react';
import type React from 'react';
import { toast } from 'sonner';
import { listCatalogEntries } from '../../catalog';
import type { ExtensionCatalogEntry } from '../../catalog/types';
import type { ExtensionPermission } from '../../contracts/permissions';
import {
  grantExtensionPermissions,
  revokeExtensionPermissions,
  setExtensionEnabled,
  uninstallExtension,
} from '../../host/lifecycle';
import { inspectExtensionJson, installExtensionJson } from '../../install';
import { useExtensionAudit } from '../../useExtensionAudit';
import { useExtensionRecords } from '../../useExtensions';
import {
  computeTypeCounts,
  isBuiltinDimensionPack,
  sortExtensionRecords,
  TYPE_ORDER,
  type Filter,
  type Panel,
  type PendingInstall,
} from './packManagerModel';

export function usePackManager() {
  const records = useExtensionRecords();
  const audit = useExtensionAudit(8);
  const [panel, setPanel] = useState<Panel>('installed');
  const [filter, setFilter] = useState<Filter>('all');
  const [pendingUninstall, setPendingUninstall] = useState<string | null>(null);
  const [pendingRevoke, setPendingRevoke] = useState<string | null>(null);
  const [pendingInstall, setPendingInstall] = useState<PendingInstall | null>(
    null,
  );
  const inputRef = useRef<HTMLInputElement | null>(null);

  const ordered = useMemo(() => sortExtensionRecords(records), [records]);

  const catalogEntries = useMemo(() => listCatalogEntries(), []);
  const dimensionPacks = useMemo(
    () => ordered.filter(isBuiltinDimensionPack),
    [ordered],
  );
  const mainRecords = useMemo(
    () => ordered.filter((record) => !isBuiltinDimensionPack(record)),
    [ordered],
  );

  const counts = useMemo(
    () => computeTypeCounts(mainRecords, dimensionPacks.length),
    [dimensionPacks.length, mainRecords],
  );

  const totalModules = mainRecords.length + (dimensionPacks.length > 0 ? 1 : 0);
  const availableTypes = TYPE_ORDER.filter((type) => counts[type] > 0);
  const activeFilter: Filter = availableTypes.includes(filter as (typeof TYPE_ORDER)[number])
    ? filter
    : 'all';
  const showDimensionGroup =
    (activeFilter === 'all' || activeFilter === 'appearance') &&
    dimensionPacks.length > 0;
  const visible =
    activeFilter === 'all'
      ? mainRecords
      : mainRecords.filter((record) => record.manifest.type === activeFilter);

  const completeInstall = (
    text: string,
    fileName: string,
    grantedPermissions: ExtensionPermission[] | undefined,
    source: 'local' | 'marketplace',
  ) => {
    const result = installExtensionJson(text, {
      source,
      ...(grantedPermissions ? { grantedPermissions } : {}),
    });
    if (!result.ok) {
      toast.error(result.errors[0] ?? '扩展包无效');
      return false;
    }
    if (
      result.type === 'appearance' ||
      result.type === 'content' ||
      result.type === 'view' ||
      result.type === 'ai'
    ) {
      setFilter(result.type);
    }
    setPanel('installed');
    toast.success(`已安装扩展「${result.name ?? fileName}」`);
    return true;
  };

  const handleImport = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const text = await file.text();
    const inspection = inspectExtensionJson(text);
    if (!inspection.ok || !inspection.manifest) {
      toast.error(inspection.errors[0] ?? '扩展包无效');
      return;
    }

    if (inspection.manifest.permissions.length > 0) {
      setPendingInstall({
        text,
        fileName: file.name,
        manifest: inspection.manifest,
        source: 'local',
      });
      return;
    }
    completeInstall(text, file.name, undefined, 'local');
  };

  const handleCatalogInstall = (entry: ExtensionCatalogEntry) => {
    const text = JSON.stringify(entry.manifest);
    const inspection = inspectExtensionJson(text);
    if (!inspection.ok || !inspection.manifest) {
      toast.error(inspection.errors[0] ?? '目录扩展无效');
      return;
    }
    if (inspection.manifest.permissions.length > 0) {
      setPendingInstall({
        text,
        fileName: entry.manifest.name,
        manifest: inspection.manifest,
        source: 'marketplace',
      });
      return;
    }
    completeInstall(text, entry.manifest.name, undefined, 'marketplace');
  };

  const handleGrant = (id: string, name: string) => {
    if (!grantExtensionPermissions(id)) return;
    if (setExtensionEnabled(id, true)) {
      toast.success(`已授权并启用「${name}」`);
    } else {
      toast.success(`已授权「${name}」，请手动启用`);
    }
  };

  const handleRevoke = (id: string, name: string) => {
    if (!revokeExtensionPermissions(id)) return;
    setPendingRevoke(null);
    toast.success(`已撤销「${name}」的权限并停用扩展`);
  };

  const handleUninstall = (id: string, name: string) => {
    if (!uninstallExtension(id)) {
      toast.error('内置扩展不能卸载');
      return;
    }
    setPendingUninstall(null);
    toast.success(`已卸载「${name}」`);
  };

  return {
    records,
    audit,
    panel,
    setPanel,
    filter,
    setFilter,
    pendingUninstall,
    setPendingUninstall,
    pendingRevoke,
    setPendingRevoke,
    pendingInstall,
    setPendingInstall,
    inputRef,
    ordered,
    catalogEntries,
    dimensionPacks,
    mainRecords,
    counts,
    totalModules,
    availableTypes,
    activeFilter,
    showDimensionGroup,
    visible,
    completeInstall,
    handleImport,
    handleCatalogInstall,
    handleGrant,
    handleRevoke,
    handleUninstall,
  };
}

export type PackManagerState = ReturnType<typeof usePackManager>;
