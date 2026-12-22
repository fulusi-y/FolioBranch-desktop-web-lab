import { LayoutTemplate } from 'lucide-react';
import type { InsertCommand, InsertCommandGroup } from './types';

export const INSERT_GROUP_ORDER: InsertCommandGroup[] = [
  '推荐',
  '基础',
  '列表',
  '媒体与表格',
  '高级块',
  '公式与脚注',
  '模板',
];

export const QUICK_INSERT_IDS = [
  'paragraph',
  'heading2',
  'taskList',
  'bulletList',
  'blockquote',
  'image',
] as const;

/** Flat, searchable capture menu used inside memo quick-capture surfaces. */
export const CAPTURE_INSERT_IDS = [
  'paragraph',
  'taskList',
  'bulletList',
  'blockquote',
  'divider',
  'image',
] as const;

export const MORE_TEMPLATES_ID = 'template:more';
export const TEMPLATE_PREVIEW_LIMIT = 4;
export const TEMPLATE_GROUP_LIMIT = 5;

export const MORE_TEMPLATES_COMMAND: InsertCommand = {
  id: MORE_TEMPLATES_ID,
  group: '模板',
  label: '更多模板…',
  desc: '浏览全部内容模板',
  keywords: ['template', '模板', 'more', '更多'],
  icon: LayoutTemplate,
  weight: -100,
  action: () => {},
};

export const COMPACT_ALLOWED = new Set<string>([
  'paragraph',
  'heading2',
  'heading3',
  'taskList',
  'bulletList',
  'orderedList',
  'blockquote',
  'image',
  'divider',
]);

export const TABLE_BLOCKED = new Set<string>([
  'table',
  'cards',
  'details',
  'flow',
  'progress',
  'gallery',
]);

/** Pinyin / initials aliases for Chinese search; keep this map small and intentional. */
export const PINYIN_ALIASES: Record<string, string[]> = {
  paragraph: ['zw', 'zhengwen'],
  heading1: ['bt', 'biaoti', 'yijibiaoti'],
  heading2: ['bt', 'biaoti', 'erjibiaoti'],
  heading3: ['bt', 'biaoti', 'sanjibiaoti'],
  blockquote: ['yy', 'ys', 'yinyong'],
  today: ['jt', 'jintian'],
  timestamp: ['sj', 'shijian'],
  taskList: ['db', 'daiban', 'qingdan'],
  bulletList: ['wxlb', 'wuxuliebiao'],
  orderedList: ['yxlb', 'youxuliebiao'],
  image: ['tp', 'tupian'],
  table: ['bg', 'biaoge'],
  divider: ['fgx', 'fengexian'],
  gallery: ['twg', 'tupianwangge'],
  video: ['sp', 'shipin'],
  audio: ['yp', 'yinpin'],
  callout: ['ts', 'tishi'],
  details: ['zd', 'zhedie'],
  cards: ['kp', 'kapian'],
  progress: ['jd', 'jindu'],
  flow: ['lct', 'liuchengtu'],
  codeBlock: ['dm', 'daima'],
  mathInline: ['gs', 'gongshi'],
  mathBlock: ['gs', 'gongshi'],
  footnote: ['jz', 'jiaozhu'],
};
