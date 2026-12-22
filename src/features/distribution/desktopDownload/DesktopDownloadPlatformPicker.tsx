import React from 'react';
import { Check, Laptop, Monitor, Terminal } from 'lucide-react';
import type {
  DesktopPlatformId,
  DesktopReleaseChannel,
} from '../../../config/releases';
import { cn } from '../../../lib/utils';

interface DesktopDownloadPlatformPickerProps {
  channels: DesktopReleaseChannel[];
  activeChannel: DesktopReleaseChannel;
  onSelectChannel: (id: DesktopPlatformId) => void;
}

export const DesktopDownloadPlatformPicker: React.FC<DesktopDownloadPlatformPickerProps> = ({
  channels,
  activeChannel,
  onSelectChannel,
}) => {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {channels.map((ch) => {
        const active = ch.id === activeChannel.id;
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => onSelectChannel(ch.id)}
            className={cn(
              'flex items-start justify-between gap-2 rounded-xl border p-3.5 text-left transition-colors',
              active
                ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/[0.06] ring-1 ring-[color-mix(in_srgb,var(--color-accent)_20%,transparent)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
            )}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
                {ch.id === 'windows' ? (
                  <Monitor className="h-4 w-4 text-[var(--color-accent)]" />
                ) : ch.id === 'linux' ? (
                  <Terminal className="h-4 w-4 text-[var(--color-accent)]" />
                ) : (
                  <Laptop className="h-4 w-4 text-[var(--color-accent)]" />
                )}
                <span>{ch.name}</span>
                <span className="font-mono text-2xs font-normal text-[var(--color-text-faint)]">{ch.packageExt}</span>
              </div>
              <div className="text-xs text-[var(--color-text-secondary)]">{ch.archLabel}</div>
              <div className="text-2xs text-[var(--color-text-faint)]">{ch.requirements}</div>
            </div>
            {active ? <Check className="h-4 w-4 shrink-0 text-[var(--color-accent)]" /> : null}
          </button>
        );
      })}
    </div>
  );
};
