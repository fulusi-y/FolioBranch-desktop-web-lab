import React from 'react';

interface ActivityRailTooltipProps {
  text: string;
  hidden: boolean;
}

export const ActivityRailTooltip: React.FC<ActivityRailTooltipProps> = ({ text, hidden }) => {
  if (!hidden) return null;
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-2xs font-medium text-[var(--color-text)] shadow-md opacity-0 translate-x-[-3px] transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0 whitespace-nowrap"
    >
      {text}
    </span>
  );
};
