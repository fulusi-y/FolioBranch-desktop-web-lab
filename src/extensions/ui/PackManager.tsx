import React from 'react';
import { Tabs } from '../../components/ui/Tabs';
import { ExtensionCatalogPanel } from './ExtensionCatalogPanel';
import { ExtensionDevGuide } from './ExtensionDevGuide';
import { ExtensionPermissionDialog } from './ExtensionPermissionDialog';
import { InstalledPacksPanel } from './packManager/InstalledPacksPanel';
import { PackManagerHeader } from './packManager/PackManagerHeader';
import { openUsage, type Panel } from './packManager/packManagerModel';
import { usePackManager } from './packManager/usePackManager';

export const PackManager: React.FC = () => {
  const manager = usePackManager();
  const pendingInstall = manager.pendingInstall;

  return (
    <section className="space-y-6">
      <PackManagerHeader />

      <Tabs
        ariaLabel="扩展中心"
        value={manager.panel}
        onChange={(id) => manager.setPanel(id as Panel)}
        items={[
          { id: 'installed', label: `已安装 ${manager.totalModules}` },
          { id: 'catalog', label: `发现扩展 ${manager.catalogEntries.length}` },
          { id: 'guide', label: '开发扩展' },
        ]}
      />

      {manager.panel === 'installed' ? (
        <InstalledPacksPanel manager={manager} />
      ) : manager.panel === 'catalog' ? (
        <ExtensionCatalogPanel
          records={manager.records}
          onInstall={manager.handleCatalogInstall}
          onOpenGuide={() => manager.setPanel('guide')}
          onOpenUsage={openUsage}
        />
      ) : (
        <ExtensionDevGuide />
      )}

      {pendingInstall ? (
        <ExtensionPermissionDialog
          manifest={pendingInstall.manifest}
          onCancel={() => manager.setPendingInstall(null)}
          onConfirm={() => {
            if (
              manager.completeInstall(
                pendingInstall.text,
                pendingInstall.fileName,
                pendingInstall.manifest.permissions,
                pendingInstall.source,
              )
            ) {
              manager.setPendingInstall(null);
            }
          }}
        />
      ) : null}
    </section>
  );
};
