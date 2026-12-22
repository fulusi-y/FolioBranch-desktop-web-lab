export function formatLocalDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatLocalDateTime(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${formatLocalDate(0)} ${hh}:${mm}`;
}

/** Web sandbox cannot reach the local disk; accept a public URL instead. */
export function promptAssetUrl(label: string): string | null {
  const value = window.prompt(`粘贴${label} URL（Web 演示仅支持外部资源链接）`);
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}
