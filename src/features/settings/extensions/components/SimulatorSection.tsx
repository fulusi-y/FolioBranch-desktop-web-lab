import React from 'react';
import { Check, Zap } from 'lucide-react';
import type { FolderTreeNode, WorkspaceDTO } from '../../../../lib/gitkeep';
import type { ExtensionSimulatorState } from '../hooks/useExtensionSimulator';
import { SectionHeader } from './SectionHeader';
import { SimulatorControls } from './SimulatorControls';
import { SimulatorViewport } from './SimulatorViewport';

interface SimulatorSectionProps {
  simulator: ExtensionSimulatorState;
  workspaces: WorkspaceDTO[];
  flatFolders: FolderTreeNode[];
  extensionVersion: string;
  canClipNote: boolean;
  onUpgradeNote: () => void;
}

export const SimulatorSection: React.FC<SimulatorSectionProps> = ({
  simulator,
  workspaces,
  flatFolders,
  extensionVersion,
  canClipNote,
  onUpgradeNote,
}) => {
  const { lastSavedTitle } = simulator;

  return (
    <section className="space-y-4 border-t border-[var(--color-border)] pt-6">
      <SectionHeader
        icon={Zap}
        title="在线体验"
        subtitle="在右侧模拟网页划词，或点右下角「速记」。"
        action={
          lastSavedTitle ? (
            <span className="inline-flex max-w-[220px] items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--color-accent)_25%,transparent)] bg-[var(--color-accent-soft)] px-2.5 py-1 text-2xs font-medium text-[var(--color-accent-strong)]">
              <Check className="h-3 w-3 shrink-0" />
              <span className="truncate">已存入：{lastSavedTitle}</span>
            </span>
          ) : null
        }
      />

      <div className="grid grid-cols-1 items-stretch gap-3.5 lg:grid-cols-12">
        <SimulatorControls
          simulator={simulator}
          workspaces={workspaces}
          flatFolders={flatFolders}
          extensionVersion={extensionVersion}
          canClipNote={canClipNote}
          onUpgradeNote={onUpgradeNote}
        />
        <SimulatorViewport simulator={simulator} />
      </div>
    </section>
  );
};
