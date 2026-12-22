import type { AIExtension } from '../contracts/ai';
import type { AppearanceExtension } from '../contracts/appearance';
import type { ContentExtension } from '../contracts/content';
import type { ViewExtension } from '../contracts/view';
import type { ExtensionCatalogEntry } from './types';

const pillShape: AppearanceExtension = {
  id: 'com.foliobranch.catalog.appearance.pill',
  type: 'appearance',
  name: 'Pill Shape',
  version: '1.0.0',
  apiVersion: 1,
  description: '更大的容器圆角组合。',
  capabilities: ['shape'],
  permissions: [],
  preview: {
    label: '胶囊圆角',
    description: '把主要容器圆角提升到 2rem。',
  },
  values: { shape: 'pill' } as unknown as AppearanceExtension['values'],
  tokens: {
    '--radius-lg': '2rem',
    '--radius-xl': '2rem',
  },
};

const briefPack: ContentExtension = {
  id: 'com.foliobranch.catalog.content.brief',
  type: 'content',
  name: 'Brief Pack',
  version: '1.0.0',
  apiVersion: 1,
  description: '摘要提示块、指标卡与每日记录模板。',
  capabilities: ['directive', 'renderer', 'template'],
  permissions: [],
  preview: {
    label: '简报包',
    description: '适合项目周报与快速记录的内容原语。',
  },
  renderers: [
    {
      id: 'brief-callout',
      kind: 'declarative',
      spec: {
        primitive: 'callout',
        title: '摘要',
        defaults: { type: 'tip' },
      },
    },
    {
      id: 'focus-kpi',
      kind: 'declarative',
      spec: { primitive: 'kpi', title: '本周专注' },
    },
    {
      id: 'focus-chart',
      kind: 'declarative',
      spec: { primitive: 'chart', title: '每日投入' },
    },
  ],
  directives: [
    { name: 'brief', children: 'markdown', renderer: 'brief-callout' },
    { name: 'focus', children: 'none', renderer: 'focus-kpi' },
    { name: 'focus-chart', children: 'none', renderer: 'focus-chart' },
  ],
  templates: [
    {
      id: 'catalog-daily-log',
      name: '每日记录',
      description: '记录今天完成与明天计划。',
      body: '## {{date}} 每日记录\n\n### 今日完成\n\n- 待补充\n\n### 明日计划\n\n- 待补充\n',
    },
  ],
};

const pinnedView: ViewExtension = {
  id: 'com.foliobranch.catalog.view.pinned',
  type: 'view',
  name: 'Pinned Table',
  version: '1.0.0',
  apiVersion: 1,
  description: '只显示置顶笔记的表格视图。',
  capabilities: ['view', 'query', 'layout'],
  permissions: ['notes:read'],
  preview: {
    label: '置顶优先',
    description: '把置顶笔记集中到一张只读表格。',
  },
  views: [
    {
      id: 'pinned-table',
      label: '置顶优先',
      icon: 'table',
      source: 'notes',
      layout: 'table',
      query: {
        filter: { field: 'pinned', op: 'eq', value: true },
        sort: [{ field: 'updatedAt', direction: 'desc' }],
        limit: 200,
      },
    },
  ],
};

const summaryAssistant: AIExtension = {
  id: 'com.foliobranch.catalog.ai.summary',
  type: 'ai',
  name: 'Summary Assistant',
  version: '1.0.0',
  apiVersion: 1,
  description: '在本地写作动作之外增加一个摘要动作。',
  capabilities: ['action'],
  permissions: ['notes:read', 'notes:write'],
  preview: {
    label: '摘要助手',
    description: '官方目录中的轻量 AI 动作包。',
  },
  actions: [
    {
      id: 'catalog-summary',
      label: '生成摘要（官方）',
      description: '提取正文要点，生成可审阅的摘要块。',
      scope: ['note'],
      inputSchema: { type: 'object' },
      output: 'diff',
      handler: 'summary',
      confirm: 'always',
    },
  ],
};

export const OFFICIAL_CATALOG: readonly ExtensionCatalogEntry[] = [
  {
    manifest: pillShape,
    source: 'official',
    category: '外观',
    tags: ['圆角', '容器', '外观'],
    featured: true,
  },
  {
    manifest: briefPack,
    source: 'official',
    category: '内容',
    tags: ['模板', '指标', '图表'],
    featured: true,
  },
  {
    manifest: pinnedView,
    source: 'official',
    category: '视图',
    tags: ['表格', '置顶', '视图'],
  },
  {
    manifest: summaryAssistant,
    source: 'official',
    category: 'AI',
    tags: ['摘要', 'AI', '本地'],
  },
];
