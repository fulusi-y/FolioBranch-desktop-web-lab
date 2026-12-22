import React from 'react';
import { Cpu } from 'lucide-react';
import { formatDateTime } from '../../../lib/gitkeep';
import type { LicensePortalState } from '../useLicensePortal';

interface LicenseDevicePanelProps {
  portal: LicensePortalState;
}

export const LicenseDevicePanel: React.FC<LicenseDevicePanelProps> = ({ portal }) => {
  const { devices, deactivating, deactivate } = portal;

  return (
    <section className="marketing-card p-6 md:p-7 lg:col-span-5">
      <div className="marketing-label">DEVICES · 设备席位</div>
      <div className="mt-2.5 flex items-center gap-2">
        <Cpu className="h-4 w-4 text-[var(--mk-ink-soft)]" />
        <h2 className="text-[15px] font-semibold text-[var(--mk-ink)]">已绑定设备</h2>
      </div>
      <p className="mt-2 text-xs leading-6 text-[var(--mk-ink-soft)]">
        解绑后该设备会回到 Free；需要重新激活时再输入授权码。
      </p>

      {devices.length === 0 ? (
        <div className="mt-5 border border-dashed border-[var(--mk-line)] p-5 text-xs text-[var(--mk-ink-soft)]">
          暂无已绑定设备。
        </div>
      ) : (
        <ul className="mt-4 border-t border-[var(--mk-line)]">
          {devices.map((device, index) => (
            <li
              key={device.id}
              className="border-b border-[var(--mk-line)] py-4 last:border-b-0"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-2xs text-[var(--mk-muted)]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate text-xs font-medium text-[var(--mk-ink)]">
                      {device.deviceName || '本机设备'}
                    </span>
                  </div>
                  <div className="mt-1 break-all font-mono text-2xs leading-5 text-[var(--mk-muted)]">
                    {device.machineId}
                  </div>
                  <div className="mt-1 text-2xs leading-5 text-[var(--mk-muted)]">
                    最近活跃：{device.lastSeenAt ? formatDateTime(device.lastSeenAt) : '—'}
                  </div>
                  <div className="text-2xs leading-5 text-[var(--mk-muted)]">
                    离线席位续期至：
                    {device.seatExpiresAt ? formatDateTime(device.seatExpiresAt) : '—'}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={deactivating === device.machineId}
                  onClick={() => void deactivate(device)}
                  className="shrink-0 rounded-full border border-[var(--mk-line)] px-3 py-1.5 text-2xs font-medium text-[var(--color-danger)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-danger)_6%,transparent)] disabled:opacity-50"
                >
                  {deactivating === device.machineId ? '解绑中…' : '解绑'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
