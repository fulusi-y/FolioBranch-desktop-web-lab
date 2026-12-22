// Color definitions and the per-label color palette are contractually allowed
// raw-color data (see scripts/check-theme-colors.mjs). Domain types and pure
// helpers live under ./domain/ and are re-exported here for stable imports.

export interface NoteColorDef {
  id: string;
  label: string;
  dot: string;
  edge: string;
  card: string;
  workspaceBg: string;
  popoverSurface: string;
  popoverDivider: string;
  popoverHover: string;
  popoverActive: string;
  popoverIcon: string;
  popoverIconActive: string;
}

export const NOTE_COLORS: NoteColorDef[] = [
  {
    id: 'default',
    label: '纸白',
    dot: 'bg-[#EBE8E2] dark:bg-[#3A3732] border border-[#D4CFC7] dark:border-[#524E47]',
    edge: 'bg-[#E3DFD7] dark:bg-[#3A3732]',
    card: 'bg-[var(--color-surface)] border-[color-mix(in_srgb,var(--color-border)_72%,transparent)]',
    workspaceBg: 'bg-[var(--color-bg)]',
    popoverSurface: 'bg-[var(--color-surface)] border-[var(--color-border)]',
    popoverDivider: 'border-[var(--color-border-subtle)]',
    popoverHover: 'hover:bg-[var(--color-surface-subtle)]',
    popoverActive: 'bg-[var(--color-surface-muted)] text-[var(--color-text)]',
    popoverIcon: 'border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-text-muted)]',
    popoverIconActive: 'border-[var(--color-accent)]/30 bg-[var(--color-surface)] text-[var(--color-accent-strong)]',
  },
  {
    id: 'red',
    label: '浅绯',
    dot: 'bg-[#DFC6C3] dark:bg-[#6A3C38]',
    edge: 'bg-[#CE9E99] dark:bg-[#8E5651]',
    card: 'bg-[#FAF5F4] dark:bg-[#241C1B] border-[#EAE0DE] dark:border-[#3D2C2A]',
    workspaceBg: 'bg-[#FCF8F7] dark:bg-[#191413]',
    popoverSurface: 'bg-[#FCF7F6] dark:bg-[#29201F] border-[#E8DAD8] dark:border-[#463230]',
    popoverDivider: 'border-[#EFE5E3] dark:border-[#382725]',
    popoverHover: 'hover:bg-[#F5ECEA] dark:hover:bg-[#322524]',
    popoverActive: 'bg-[#EFE3E1] dark:bg-[#3B2B29] text-[#281A18] dark:text-[#F5EAE8]',
    popoverIcon: 'border-[#E8DAD8] dark:border-[#463230] bg-[#F8EFED] dark:bg-[#211918] text-[#7D5854] dark:text-[#BF9D99]',
    popoverIconActive: 'border-rose-700/30 bg-[#FFFBFB] dark:bg-[#2D2120] text-rose-800 dark:text-rose-300',
  },
  {
    id: 'orange',
    label: '杏暖',
    dot: 'bg-[#E5CEB8] dark:bg-[#705032]',
    edge: 'bg-[#CFA984] dark:bg-[#996D45]',
    card: 'bg-[#FAF6F1] dark:bg-[#241E18] border-[#EBE1D5] dark:border-[#3E3326]',
    workspaceBg: 'bg-[#FCF9F5] dark:bg-[#191512]',
    popoverSurface: 'bg-[#FCF8F3] dark:bg-[#29221B] border-[#E9DCCE] dark:border-[#46392B]',
    popoverDivider: 'border-[#F0E7DC] dark:border-[#392E22]',
    popoverHover: 'hover:bg-[#F5EDE4] dark:hover:bg-[#332A20]',
    popoverActive: 'bg-[#EFE4D7] dark:bg-[#3C3125] text-[#291F15] dark:text-[#F5EEE5]',
    popoverIcon: 'border-[#E9DCCE] dark:border-[#46392B] bg-[#F8F1E8] dark:bg-[#211B15] text-[#7E6346] dark:text-[#C2A485]',
    popoverIconActive: 'border-amber-700/30 bg-[#FFFDFB] dark:bg-[#2E261E] text-amber-800 dark:text-amber-300',
  },
  {
    id: 'yellow',
    label: '宣黄',
    dot: 'bg-[#E4DAC0] dark:bg-[#6B5E31]',
    edge: 'bg-[#CFC08C] dark:bg-[#948244]',
    card: 'bg-[#FAF8F1] dark:bg-[#232118] border-[#EAE4D2] dark:border-[#3B3624]',
    workspaceBg: 'bg-[#FCFBF6] dark:bg-[#181712]',
    popoverSurface: 'bg-[#FCFBF5] dark:bg-[#28251B] border-[#E7E0CC] dark:border-[#443E29]',
    popoverDivider: 'border-[#EFEAD8] dark:border-[#383322]',
    popoverHover: 'hover:bg-[#F5F1E2] dark:hover:bg-[#312E20]',
    popoverActive: 'bg-[#EFEAD4] dark:bg-[#3A3525] text-[#262214] dark:text-[#F4F0E0]',
    popoverIcon: 'border-[#E7E0CC] dark:border-[#443E29] bg-[#F8F5E8] dark:bg-[#201E16] text-[#766941] dark:text-[#BDB286]',
    popoverIconActive: 'border-amber-700/30 bg-[#FFFEFA] dark:bg-[#2D2A1D] text-amber-800 dark:text-amber-300',
  },
  {
    id: 'green',
    label: '竹青',
    dot: 'bg-[#C4D8CB] dark:bg-[#335B44]',
    edge: 'bg-[#94B8A1] dark:bg-[#4F7E62]',
    card: 'bg-[#F4F8F5] dark:bg-[#18221D] border-[#DCE8DF] dark:border-[#293B30]',
    workspaceBg: 'bg-[#F8FBF9] dark:bg-[#131815]',
    popoverSurface: 'bg-[#F7FBF8] dark:bg-[#1C2721] border-[#D6E4DA] dark:border-[#2F4437]',
    popoverDivider: 'border-[#E4EFE7] dark:border-[#26382D]',
    popoverHover: 'hover:bg-[#EDF5EF] dark:hover:bg-[#233229]',
    popoverActive: 'bg-[#E3EFE6] dark:bg-[#293B31] text-[#17261D] dark:text-[#E5F2EA]',
    popoverIcon: 'border-[#D6E4DA] dark:border-[#2F4437] bg-[#EFF6F1] dark:bg-[#17201B] text-[#4E725C] dark:text-[#91B59F]',
    popoverIconActive: 'border-emerald-700/30 bg-[#FBFEFC] dark:bg-[#202E26] text-emerald-800 dark:text-emerald-300',
  },
  {
    id: 'teal',
    label: '黛蓝',
    dot: 'bg-[#C2D7DA] dark:bg-[#31575C]',
    edge: 'bg-[#8EB3B8] dark:bg-[#4E7F85]',
    card: 'bg-[#F3F7F8] dark:bg-[#182022] border-[#DAE6E8] dark:border-[#28383B]',
    workspaceBg: 'bg-[#F7FAFB] dark:bg-[#131718]',
    popoverSurface: 'bg-[#F7FAFB] dark:bg-[#1B2527] border-[#D4E2E5] dark:border-[#2E4145]',
    popoverDivider: 'border-[#E3ECEE] dark:border-[#263639]',
    popoverHover: 'hover:bg-[#ECF3F5] dark:hover:bg-[#223033]',
    popoverActive: 'bg-[#E2EDF0] dark:bg-[#28393C] text-[#162326] dark:text-[#E4F1F3]',
    popoverIcon: 'border-[#D4E2E5] dark:border-[#2E4145] bg-[#EEF5F6] dark:bg-[#161E20] text-[#4E6E74] dark:text-[#90B2B8]',
    popoverIconActive: 'border-teal-700/30 bg-[#FAFEFF] dark:bg-[#1F2C2F] text-teal-800 dark:text-teal-300',
  },
  {
    id: 'violet',
    label: '藕紫',
    dot: 'bg-[#D3CCE0] dark:bg-[#50436B]',
    edge: 'bg-[#AE9EC9] dark:bg-[#776599]',
    card: 'bg-[#F7F5FA] dark:bg-[#1F1C25] border-[#E4DFF0] dark:border-[#362F42]',
    workspaceBg: 'bg-[#FAF9FC] dark:bg-[#16141A]',
    popoverSurface: 'bg-[#FAF8FD] dark:bg-[#24202B] border-[#E0DAEC] dark:border-[#3F364F]',
    popoverDivider: 'border-[#ECE7F4] dark:border-[#332C40]',
    popoverHover: 'hover:bg-[#F1EEF8] dark:hover:bg-[#2D2838]',
    popoverActive: 'bg-[#EAE4F5] dark:bg-[#363042] text-[#221C2C] dark:text-[#EEEAF6]',
    popoverIcon: 'border-[#E0DAEC] dark:border-[#3F364F] bg-[#F4F1FA] dark:bg-[#1D1A23] text-[#695C82] dark:text-[#AC9FC4]',
    popoverIconActive: 'border-violet-700/30 bg-[#FDFCFF] dark:bg-[#292434] text-violet-800 dark:text-violet-300',
  },
  {
    id: 'gray',
    label: '素灰',
    dot: 'bg-[#D4D0C9] dark:bg-[#545049]',
    edge: 'bg-[#B0ABA3] dark:bg-[#78726A]',
    card: 'bg-[#F5F4F0] dark:bg-[#201F1C] border-[#E4E1DA] dark:border-[#35322D]',
    workspaceBg: 'bg-[#F8F7F4] dark:bg-[#171614]',
    popoverSurface: 'bg-[#F8F7F4] dark:bg-[#252421] border-[#E0DDD6] dark:border-[#3D3934]',
    popoverDivider: 'border-[#ECEAE4] dark:border-[#322F2A]',
    popoverHover: 'hover:bg-[#EFECE7] dark:hover:bg-[#2F2D29]',
    popoverActive: 'bg-[#E7E4DD] dark:bg-[#37342F] text-[#1F1D1A] dark:text-[#F0EDE8]',
    popoverIcon: 'border-[#E0DDD6] dark:border-[#3D3934] bg-[#F2F0EC] dark:bg-[#1D1C1A] text-[#6B665E] dark:text-[#A8A29A]',
    popoverIconActive: 'border-stone-500/40 bg-[#FCFBF9] dark:bg-[#2A2825] text-[#1F1D1A] dark:text-[#F2EFE9]',
  },
];

export function noteColorOf(id?: string | null): NoteColorDef {
  return NOTE_COLORS.find((c) => c.id === id) ?? NOTE_COLORS[0];
}

export const LABEL_PALETTE = [
  'text-[var(--color-text-secondary)]',
  'text-[var(--color-accent-text)]',
  'text-[var(--color-highlight)]',
  'text-[var(--color-info)]',
];

export const LABEL_ACTIVE_BG = [
  '!bg-[var(--color-surface)] !text-[var(--color-text)] shadow-xs ring-1 ring-[color-mix(in_srgb,var(--color-border)_75%,transparent)]',
];

export function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function labelColorClass(name: string): string {
  return LABEL_PALETTE[hashString(name) % LABEL_PALETTE.length];
}

export function labelActiveClass(name: string): string {
  return LABEL_ACTIVE_BG[hashString(name) % LABEL_ACTIVE_BG.length];
}

export * from './domain/notes';
export * from './domain/commits';
export * from './domain/workspaces';
export * from './domain/assets';
export * from './domain/license';
export * from './domain/folders';
export * from './domain/diff';
export * from './domain/noteText';
export * from './domain/time';
export * from './domain/download';
