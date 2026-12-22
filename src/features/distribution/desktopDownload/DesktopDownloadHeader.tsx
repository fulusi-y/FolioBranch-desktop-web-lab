import React from 'react';
import { X } from 'lucide-react';
import { BrandLogo } from '../../../components/ui/BrandLogo';

interface DesktopDownloadHeaderProps {
  version: string;
  onClose: () => void;
}

export const DesktopDownloadHeader: React.FC<DesktopDownloadHeaderProps> = ({
  version,
  onClose,
}) => {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] px-6 py-4">
      <div className="flex items-center gap-3 min-w-0">
        <BrandLogo variant="mark" size="md" />
        <div className="min-w-0">
          <h2 className="font-serif-editorial text-base font-semibold text-[var(--color-text)] truncate">
            下载 FolioBranch 桌面正式版
          </h2>
          <p className="text-xs text-[var(--color-text-muted)] truncate">
            v{version} · 本地存储与版本引擎随客户端运行，不上传云端数据库
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="关闭窗口"
        title="关闭窗口"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
