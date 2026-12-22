import React, { useState } from 'react';
import { PageHeader } from '../../../components/ui/PageHeader';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { useAuthEntitlements } from '../../../hooks/useAuthEntitlements';
import { useRuntimeMode } from '../../../lib/runtimeEngine';
import { ConnectionCredentialsCard } from './components/ConnectionCredentialsCard';
import { IngestAuditLogSection } from './components/IngestAuditLogSection';
import { InstallConnectionSection } from './components/InstallConnectionSection';
import { McpAccessSection } from './components/McpAccessSection';
import { PlanSummaryBar } from './components/PlanSummaryBar';
import { SimulatorSection } from './components/SimulatorSection';
import { useExtensionIntegrations } from './hooks/useExtensionIntegrations';
import { useExtensionSimulator } from './hooks/useExtensionSimulator';
import type { ExtensionSettingsSectionProps } from './types';

type IntegrationTab = 'extension' | 'mcp' | 'logs';

const INTEGRATION_TABS = [
  { id: 'extension', label: '浏览器扩展' },
  { id: 'mcp', label: 'MCP 接入' },
  { id: 'logs', label: '写入日志' },
] as const;

export const ExtensionSettingsSection: React.FC<ExtensionSettingsSectionProps> = ({
  activeWorkspace,
  workspaces,
}) => {
  const [activeTab, setActiveTab] = useState<IntegrationTab>('extension');
  const { entitlements, openUpgradeModal, handlePossibleProError } = useAuthEntitlements();
  const { isSandbox, isLocalEngine } = useRuntimeMode();
  const integrations = useExtensionIntegrations(entitlements.features.ingestAuditLog);
  const { info, fetchLogsIfAllowed } = integrations;

  const simulator = useExtensionSimulator({
    activeWorkspace,
    ingestToken: info?.ingestToken,
    canClipNote: entitlements.features.extensionNoteClip,
    onRequireProNote: () => openUpgradeModal('extensionNoteClip'),
    onPossibleProError: handlePossibleProError,
    onSaved: () => {
      void fetchLogsIfAllowed();
    },
  });

  // Clipper and MCP always target the local engine's fixed loopback port.
  const originUrl = 'http://127.0.0.1:8001';
  const extensionVersion = info?.extension.version || '1.1.0';

  return (
    <section className="space-y-5">
      <PageHeader
        title="浏览器扩展 & MCP"
        description="连接浏览器扩展或 AI Agent，共用同一个本机写入地址与 Access Token。"
      />

      <PlanSummaryBar
        isPro={entitlements.isPro}
        noteUnlocked={entitlements.features.extensionNoteClip}
        auditUnlocked={entitlements.features.ingestAuditLog}
        onUpgrade={openUpgradeModal}
      />

      <ConnectionCredentialsCard
        originUrl={originUrl}
        integrations={integrations}
        activeWorkspace={activeWorkspace}
        isSandbox={isSandbox}
      />

      <div className="pt-1">
        <SegmentedControl
          options={INTEGRATION_TABS}
          value={activeTab}
          onChange={setActiveTab}
          ariaLabel="接入方式"
        />
      </div>

      {activeTab === 'extension' ? (
        <div className="space-y-6">
          <InstallConnectionSection
            extensionVersion={extensionVersion}
            isLocalEngine={isLocalEngine}
          />
          <SimulatorSection
            simulator={simulator}
            workspaces={workspaces}
            flatFolders={integrations.flatFolders}
            extensionVersion={extensionVersion}
            canClipNote={entitlements.features.extensionNoteClip}
            onUpgradeNote={() => openUpgradeModal('extensionNoteClip')}
          />
        </div>
      ) : null}

      {activeTab === 'mcp' ? (
        <McpAccessSection
          copiedKey={integrations.copiedKey}
          onCopy={integrations.handleCopy}
        />
      ) : null}

      {activeTab === 'logs' ? (
        <IngestAuditLogSection
          unlocked={entitlements.features.ingestAuditLog}
          logs={integrations.auditLogs}
          loading={integrations.logsLoading}
          onRefresh={() => {
            void fetchLogsIfAllowed();
          }}
          onUpgrade={() => openUpgradeModal('ingestAuditLog')}
        />
      ) : null}
    </section>
  );
};
