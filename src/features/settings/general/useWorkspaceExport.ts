import { useState } from 'react';
import { toast } from 'sonner';
import { useAuthEntitlements } from '../../../hooks/useAuthEntitlements';
import { api } from '../../../lib/api';
import { flushAllDocuments } from '../../../lib/documentFlush';
import { downloadJsonBackup } from '../../../lib/gitkeep';
import { useRuntimeMode } from '../../../lib/runtimeEngine';
import { buildWorkspaceSite } from '../../documents/siteExport';

export function useWorkspaceExport(activeWorkspaceName: string | null) {
  const { guardProFeature, handlePossibleProError } = useAuthEntitlements();
  const { isSandbox } = useRuntimeMode();

  const [exporting, setExporting] = useState(false);
  const [exportingZip, setExportingZip] = useState(false);
  const [exportingSite, setExportingSite] = useState(false);
  const [siteProgress, setSiteProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);

  const handleExportBackup = async () => {
    if (exporting) return;
    if (isSandbox) {
      toast.info('Web 演示数据仅存于当前浏览器；JSON 备份请在桌面版导出');
      return;
    }
    setExporting(true);
    try {
      const data = await api.exportBackup();
      downloadJsonBackup(data);
      toast.success('已导出全库 JSON 备份');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '导出备份失败');
    } finally {
      setExporting(false);
    }
  };

  const handleExportMarkdownZip = async () => {
    if (exportingZip) return;
    if (isSandbox) {
      toast.info('Web 演示数据仅存于当前浏览器；Markdown 打包请在桌面版导出');
      return;
    }
    if (!guardProFeature('markdownZipExport')) return;
    setExportingZip(true);
    try {
      await api.downloadMarkdownZip();
      toast.success('已导出原目录树 Markdown 压缩包 (.zip)');
    } catch (err) {
      if (!handlePossibleProError(err)) {
        toast.error(err instanceof Error ? err.message : '导出失败');
      }
    } finally {
      setExportingZip(false);
    }
  };

  const handleExportSiteZip = async () => {
    if (exportingSite) return;
    if (isSandbox) {
      toast.info('Web 演示数据仅存于当前浏览器；HTML 站点包请在桌面版或本地引擎导出');
      return;
    }
    if (!guardProFeature('markdownZipExport')) return;
    const flushed = await flushAllDocuments();
    if (!flushed.ok) {
      toast.error('还有文档未保存成功，已取消站点导出');
      return;
    }
    setExportingSite(true);
    setSiteProgress(null);
    try {
      const site = await buildWorkspaceSite({
        workspaceName: activeWorkspaceName || 'FolioBranch 文档',
        onProgress: ({ done, total }) => setSiteProgress({ done, total }),
      });
      await api.downloadSiteBundle(site.pages);
      toast.success(`已导出 ${site.noteCount} 篇文档的 HTML 站点包 (.zip)`);
    } catch (err) {
      if (!handlePossibleProError(err)) {
        toast.error(err instanceof Error ? err.message : '站点导出失败');
      }
    } finally {
      setExportingSite(false);
      setSiteProgress(null);
    }
  };

  return {
    exporting,
    exportingZip,
    exportingSite,
    siteProgress,
    handleExportBackup,
    handleExportMarkdownZip,
    handleExportSiteZip,
  };
}
