import React from 'react';
import { DesktopDownloadActionBox } from './desktopDownload/DesktopDownloadActionBox';
import { DesktopDownloadFooter } from './desktopDownload/DesktopDownloadFooter';
import { DesktopDownloadHeader } from './desktopDownload/DesktopDownloadHeader';
import { DesktopDownloadPlatformPicker } from './desktopDownload/DesktopDownloadPlatformPicker';
import { DesktopDownloadWhySection } from './desktopDownload/DesktopDownloadWhySection';
import type { DesktopDownloadDialogProps } from './desktopDownload/desktopDownloadModel';
import { useDesktopDownloadDialog } from './desktopDownload/useDesktopDownloadDialog';

export {
  EVT_OPEN_DESKTOP_DOWNLOAD,
  openDesktopDownloadModal,
} from './desktopDownload/desktopDownloadModel';
export type { DesktopDownloadDialogProps };

export const DesktopDownloadDialog: React.FC<DesktopDownloadDialogProps> = ({ onEnterDemoWorkspace }) => {
  const dialog = useDesktopDownloadDialog();
  if (!dialog.open) return null;

  const {
    activeChannel,
    channels,
    version,
    extUrl,
    isLocalEngine,
    isSandbox,
    pendingGuideVisible,
    close,
    selectChannel,
    handleDownloadClick,
  } = dialog;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-overlay)] p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="下载 FolioBranch 桌面应用"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] shadow-2xl">
        {/* Header */}
        <DesktopDownloadHeader version={version} onClose={close} />

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Platform Picker */}
          <DesktopDownloadPlatformPicker
            channels={channels}
            activeChannel={activeChannel}
            onSelectChannel={selectChannel}
          />

          {/* Primary Download Action Box */}
          <DesktopDownloadActionBox
            activeChannel={activeChannel}
            pendingGuideVisible={pendingGuideVisible}
            isLocalEngine={isLocalEngine}
            onDownloadClick={handleDownloadClick}
          />

          {/* Why Desktop vs Web */}
          <DesktopDownloadWhySection />
        </div>

        {/* Footer */}
        <DesktopDownloadFooter
          extUrl={extUrl}
          isSandbox={isSandbox}
          onClose={close}
          onEnterDemoWorkspace={onEnterDemoWorkspace}
        />
      </div>
    </div>
  );
};
