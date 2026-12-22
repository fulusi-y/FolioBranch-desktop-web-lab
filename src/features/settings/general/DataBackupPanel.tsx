import React, { useState } from 'react';
import { Download, FileArchive, Globe2, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../../components/ui/Button';
import { resetAllPresentationPrefs } from '../../../hooks/usePrefs';
import { flushAllDocuments } from '../../../lib/documentFlush';
import { useRuntimeMode } from '../../../lib/runtimeEngine';
import { DataBackupGuideAccordion } from './DataBackupGuideAccordion';
import { useWorkspaceExport } from './useWorkspaceExport';

interface DataBackupPanelProps {
  activeWorkspaceId: string | null;
  activeWorkspaceName: string | null;
  sampleReadOnly: boolean;
  onResetDemo: () => Promise<boolean>;
}

export const DataBackupPanel: React.FC<DataBackupPanelProps> = ({
  activeWorkspaceId,
  activeWorkspaceName,
  sampleReadOnly,
  onResetDemo,
}) => {
  const { isSandbox } = useRuntimeMode();
  const {
    exporting,
    exportingZip,
    exportingSite,
    siteProgress,
    handleExportBackup,
    handleExportMarkdownZip,
    handleExportSiteZip,
  } = useWorkspaceExport(activeWorkspaceName);
  const [resettingDemo, setResettingDemo] = useState(false);

  const handleResetDemo = async () => {
    if (resettingDemo) return;
    setResettingDemo(true);
    try {
      await onResetDemo();
    } finally {
      setResettingDemo(false);
    }
  };

  const handleResetPrefs = async () => {
    const flushed = await flushAllDocuments();
    if (!flushed.ok) {
      toast.error('还有文档未保存成功，已取消恢复默认');
      return;
    }
    resetAllPresentationPrefs();
    toast.success('已恢复全部偏好至默认状态（不影响任何文档数据）');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[0.9375rem] font-semibold tracking-[-0.01em] text-[var(--color-text)]">
          {isSandbox ? '导出能力与界面偏好' : '数据主权与备份'}
        </h3>
        {isSandbox ? (
          <span className="text-2xs text-[var(--color-text-faint)]">导出能力需桌面版</span>
        ) : null}
      </div>

      <div className="ui-preference-list">
        <div className="ui-preference-row flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-[var(--color-text)]">导出当前工作区备份</p>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              完整工作区快照：小记、笔记、分支、提交记录、标签与目录。
            </p>
          </div>
          {isSandbox ? (
            <span className="text-2xs text-[var(--color-text-faint)]">桌面版可用</span>
          ) : (
            <Button
              variant="primary"
              disabled={exporting}
              onClick={handleExportBackup}
              icon={<Download className="h-3.5 w-3.5" />}
            >
              {exporting ? '导出中…' : '导出 JSON 备份'}
            </Button>
          )}
        </div>

        <div className="ui-preference-row flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-[var(--color-text)]">
                整库原目录树 Markdown 打包导出 (.zip)
              </p>
              <span className="text-2xs font-medium text-[var(--color-info)]">Pro</span>
            </div>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              按原目录树打包为附带 YAML Frontmatter 的标准 .md 文件。
            </p>
          </div>
          {isSandbox ? (
            <span className="text-2xs text-[var(--color-text-faint)]">桌面版可用</span>
          ) : (
            <Button
              variant="secondary"
              disabled={exportingZip}
              onClick={handleExportMarkdownZip}
              icon={<FileArchive className="h-3.5 w-3.5 text-[var(--color-accent)]" />}
            >
              {exportingZip ? '打包中…' : '导出 Markdown 压缩包'}
            </Button>
          )}
        </div>

        <div className="ui-preference-row flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-[var(--color-text)]">整库 HTML 站点包 (.zip)</p>
              <span className="text-2xs font-medium text-[var(--color-info)]">Pro</span>
            </div>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              可托管的静态站点包：目录页、独立 HTML 文档与引用资源。
            </p>
          </div>
          {isSandbox ? (
            <span className="text-2xs text-[var(--color-text-faint)]">桌面版可用</span>
          ) : (
            <Button
              variant="secondary"
              disabled={exportingSite}
              onClick={handleExportSiteZip}
              icon={<Globe2 className="h-3.5 w-3.5 text-[var(--color-accent-strong)]" />}
            >
              {exportingSite
                ? siteProgress
                  ? `导出中 ${siteProgress.done}/${siteProgress.total}`
                  : '准备站点…'
                : '导出 HTML 站点包'}
            </Button>
          )}
        </div>

        <div className="ui-preference-row flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-[var(--color-text)]">恢复默认界面偏好</p>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              重置 Markdown 主题、写作模式、工作台形态与明暗外观；绝不删除任何工作区与文档数据。
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => void handleResetPrefs()}
            icon={<RotateCcw className="h-3.5 w-3.5" />}
          >
            恢复默认
          </Button>
        </div>
      </div>

      <DataBackupGuideAccordion
        activeWorkspaceId={activeWorkspaceId}
        sampleReadOnly={sampleReadOnly}
        isSandbox={isSandbox}
        resettingDemo={resettingDemo}
        onResetDemo={() => void handleResetDemo()}
      />
    </div>
  );
};
