import React from 'react';
import { cn } from '../../lib/utils';
import type { WorkbenchCustomizerProps } from './workbenchCustomizer/workbenchCustomizerModel';
import { WorkbenchIconPackPicker } from './workbenchCustomizer/WorkbenchIconPackPicker';
import { WorkbenchRailAppearancePicker } from './workbenchCustomizer/WorkbenchRailAppearancePicker';
import { WorkbenchShellPicker } from './workbenchCustomizer/WorkbenchShellPicker';
import { useWorkbenchCustomizer } from './workbenchCustomizer/useWorkbenchCustomizer';

export type { WorkbenchCustomizerProps };

/**
 * Shared onboarding configurator used by both the marketing site and the
 * desktop welcome page. Preferences persist through the same local hooks, so
 * the chosen shell / icon pack / theme applies immediately in the workbench.
 */
export const WorkbenchCustomizer: React.FC<WorkbenchCustomizerProps> = ({
  id,
  className,
}) => {
  const customizer = useWorkbenchCustomizer();

  return (
    <div
      id={id}
      className={cn(
        'rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 space-y-6',
        className
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-4">
        <div>
          <h2 className="font-serif-editorial text-lg font-semibold text-[var(--color-text)]">
            定制工作台形态与视觉偏好
          </h2>
          <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
            配置即时生效，进入工作台后自动沿用所选空间骨架、图标体系与纸感明暗。
          </p>
        </div>
      </div>

      {/* 1. Workspace Shell Selector */}
      <WorkbenchShellPicker customizer={customizer} />

      {/* 2. Icon Pack Picker */}
      <WorkbenchIconPackPicker customizer={customizer} />

      {/* 3. Rail Menu Label Toggle + Paper Theme */}
      <WorkbenchRailAppearancePicker customizer={customizer} />
    </div>
  );
};
