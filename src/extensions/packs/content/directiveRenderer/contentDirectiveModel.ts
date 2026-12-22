import type { ComponentType } from 'react';
import {
  Info,
  Lightbulb,
  OctagonAlert,
  TriangleAlert,
} from 'lucide-react';

export interface ChartRow {
  label: string;
  value: number;
}

export function parseChartRows(raw: string | undefined): ChartRow[] {
  if (!raw) return [];
  const rows: ChartRow[] = [];
  for (const entry of raw.split(';').slice(0, 12)) {
    const separator = entry.lastIndexOf(':');
    if (separator <= 0) continue;
    const label = entry.slice(0, separator).trim().slice(0, 40);
    const value = Number.parseFloat(entry.slice(separator + 1).trim());
    if (!label || !Number.isFinite(value)) continue;
    rows.push({
      label,
      value: Math.max(0, Math.min(value, 1_000_000)),
    });
  }
  return rows;
}

export const CALLOUT_META: Record<
  string,
  { label: string; icon: ComponentType<{ className?: string }> }
> = {
  note: { label: '提示', icon: Info },
  tip: { label: '建议', icon: Lightbulb },
  info: { label: '信息', icon: Info },
  warning: { label: '注意', icon: TriangleAlert },
  danger: { label: '警告', icon: OctagonAlert },
};
