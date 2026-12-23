import React from 'react';
import {
  CalendarDotIcon as PhCalendarDot,
  ClockCounterClockwiseIcon as PhClockCounterClockwise,
  CompassIcon as PhCompass,
  CrownIcon as PhCrown,
  FileTextIcon as PhFileText,
  HashIcon as PhHash,
  LightningIcon as PhLightning,
  MagnifyingGlassIcon as PhMagnifyingGlass,
  MoonIcon as PhMoon,
  NoteIcon as PhNote,
  SlidersHorizontalIcon as PhSlidersHorizontal,
  SunIcon as PhSun,
  TrashIcon as PhTrash,
  UserIcon as PhUser,
} from '@phosphor-icons/react';
import {
  RiCalendarEventFill,
  RiCompass3Fill,
  RiDeleteBin6Fill,
  RiFileTextFill,
  RiFlashlightFill,
  RiHistoryFill,
  RiMoonClearFill,
  RiPriceTag3Fill,
  RiSearchLine,
  RiSettings4Fill,
  RiStickyNoteFill,
  RiSunFill,
  RiUser3Fill,
  RiVipCrownFill,
} from '@remixicon/react';
import {
  Calendar as IrCalendar,
  ClockRotateRight as IrClockRotateRight,
  Compass as IrCompass,
  ControlSlider as IrControlSlider,
  Crown as IrCrown,
  Flash as IrFlash,
  HalfMoon as IrHalfMoon,
  Hashtag as IrHashtag,
  Page as IrPage,
  Post as IrPost,
  Search as IrSearch,
  SunLight as IrSunLight,
  Trash as IrTrash,
  User as IrUser,
} from 'iconoir-react';
import {
  Calendar1,
  Clock,
  Compass,
  Crown,
  FileText,
  Hash,
  Moon,
  Search,
  SlidersHorizontal,
  StickyNote,
  Sun,
  Trash2,
  User,
  Zap,
} from 'lucide-react';
import { useIconPackPref } from '../hooks/usePrefs';
import type { IconPackId } from '../lib/gitkeep';

export type AppIconName =
  | 'quickCapture'
  | 'search'
  | 'notes'
  | 'today'
  | 'memo'
  | 'labels'
  | 'timeline'
  | 'account'
  | 'accountPro'
  | 'trash'
  | 'settings'
  | 'guide'
  | 'themeLight'
  | 'themeDark';

export type AppIconComponent = React.FC<{ className?: string }>;

export interface IconPackDef {
  id: IconPackId;
  name: string;
  englishName: string;
  hint: string;
  icons: Record<AppIconName, AppIconComponent>;
}

// ---------- Pack 1: Phosphor Duotone (@phosphor-icons/react) ----------

const wrapPhosphor =
  (Comp: React.ComponentType<{ className?: string; weight?: 'duotone' | 'regular' | 'bold' | 'fill' }>): AppIconComponent =>
  ({ className }) => <Comp className={className} weight="duotone" aria-hidden="true" />;

const PHOSPHOR_DUOTONE_ICONS: Record<AppIconName, AppIconComponent> = {
  quickCapture: wrapPhosphor(PhLightning),
  search: wrapPhosphor(PhMagnifyingGlass),
  notes: wrapPhosphor(PhFileText),
  today: wrapPhosphor(PhCalendarDot),
  memo: wrapPhosphor(PhNote),
  labels: wrapPhosphor(PhHash),
  timeline: wrapPhosphor(PhClockCounterClockwise),
  account: wrapPhosphor(PhUser),
  accountPro: wrapPhosphor(PhCrown),
  trash: wrapPhosphor(PhTrash),
  settings: wrapPhosphor(PhSlidersHorizontal),
  guide: wrapPhosphor(PhCompass),
  themeLight: wrapPhosphor(PhSun),
  themeDark: wrapPhosphor(PhMoon),
};

// ---------- Pack 2: Lucide Icons (lucide-react) ----------

const wrapLucide =
  (Comp: React.ComponentType<{ className?: string; strokeWidth?: number }>): AppIconComponent =>
  ({ className }) => <Comp className={className} strokeWidth={1.65} aria-hidden="true" />;

const LUCIDE_EDITORIAL_ICONS: Record<AppIconName, AppIconComponent> = {
  quickCapture: wrapLucide(Zap),
  search: wrapLucide(Search),
  notes: wrapLucide(FileText),
  today: wrapLucide(Calendar1),
  memo: wrapLucide(StickyNote),
  labels: wrapLucide(Hash),
  timeline: wrapLucide(Clock),
  account: wrapLucide(User),
  accountPro: wrapLucide(Crown),
  trash: wrapLucide(Trash2),
  settings: wrapLucide(SlidersHorizontal),
  guide: wrapLucide(Compass),
  themeLight: wrapLucide(Sun),
  themeDark: wrapLucide(Moon),
};

// ---------- Pack 3: Iconoir (iconoir-react) ----------

const wrapIconoir =
  (Comp: React.ComponentType<React.SVGProps<SVGSVGElement>>): AppIconComponent =>
  ({ className }) => <Comp className={className} strokeWidth={1.65} aria-hidden="true" />;

const ICONOIR_STUDIO_ICONS: Record<AppIconName, AppIconComponent> = {
  quickCapture: wrapIconoir(IrFlash),
  search: wrapIconoir(IrSearch),
  notes: wrapIconoir(IrPage),
  today: wrapIconoir(IrCalendar),
  memo: wrapIconoir(IrPost),
  labels: wrapIconoir(IrHashtag),
  timeline: wrapIconoir(IrClockRotateRight),
  account: wrapIconoir(IrUser),
  accountPro: wrapIconoir(IrCrown),
  trash: wrapIconoir(IrTrash),
  settings: wrapIconoir(IrControlSlider),
  guide: wrapIconoir(IrCompass),
  themeLight: wrapIconoir(IrSunLight),
  themeDark: wrapIconoir(IrHalfMoon),
};

// ---------- Pack 4: Remix Icon Solid (@remixicon/react) ----------

const wrapRemix =
  (Comp: React.ComponentType<{ className?: string; size?: number | string }>): AppIconComponent =>
  ({ className }) => <Comp className={className} aria-hidden="true" />;

const REMIX_SOLID_ICONS: Record<AppIconName, AppIconComponent> = {
  quickCapture: wrapRemix(RiFlashlightFill),
  search: wrapRemix(RiSearchLine),
  notes: wrapRemix(RiFileTextFill),
  today: wrapRemix(RiCalendarEventFill),
  memo: wrapRemix(RiStickyNoteFill),
  labels: wrapRemix(RiPriceTag3Fill),
  timeline: wrapRemix(RiHistoryFill),
  account: wrapRemix(RiUser3Fill),
  accountPro: wrapRemix(RiVipCrownFill),
  trash: wrapRemix(RiDeleteBin6Fill),
  settings: wrapRemix(RiSettings4Fill),
  guide: wrapRemix(RiCompass3Fill),
  themeLight: wrapRemix(RiSunFill),
  themeDark: wrapRemix(RiMoonClearFill),
};

// ---------- Registry & Helpers ----------

const REGISTRY: IconPackDef[] = [
  {
    id: 'duotone-craft',
    name: '工艺双色',
    englishName: 'Phosphor Duotone',
    hint: 'Phosphor 双层着色设计，质感柔润且自带轻盈层次。',
    icons: PHOSPHOR_DUOTONE_ICONS,
  },
  {
    id: 'editorial-line',
    name: '编辑室细线',
    englishName: 'Lucide Icons',
    hint: 'Lucide 均匀细线，清晰克制的经典书房排版手感。',
    icons: LUCIDE_EDITORIAL_ICONS,
  },
  {
    id: 'swiss-sharp',
    name: '几何极简',
    englishName: 'Iconoir',
    hint: 'Iconoir 欧式建筑感线条，轮廓独特且极具辨识度。',
    icons: ICONOIR_STUDIO_ICONS,
  },
  {
    id: 'soft-solid',
    name: '现代实心',
    englishName: 'Remix Solid',
    hint: 'Remix 实心剪影图标，隐藏菜单文字时一眼即可分辨。',
    icons: REMIX_SOLID_ICONS,
  },
];

export function listIconPacks(): IconPackDef[] {
  return [...REGISTRY];
}

export function getIconPack(id: IconPackId): IconPackDef {
  return REGISTRY.find((p) => p.id === id) ?? REGISTRY[0];
}

export const AppIcon: React.FC<{
  name: AppIconName;
  packId?: IconPackId;
  className?: string;
}> = ({ name, packId, className }) => {
  const [activePack] = useIconPackPref();
  const pack = getIconPack(packId ?? activePack);
  const Comp = pack.icons[name];
  return <Comp className={className} />;
};
