import type { ViewExtension } from '../../contracts/view';

export const BUILTIN_VIEW_EXTENSIONS: readonly ViewExtension[] = [
  {
    id: 'com.foliobranch.view.starter',
    type: 'view',
    name: 'FolioBranch 基础视图',
    version: '1.0.0',
    apiVersion: 1,
    description: '最近更新表格与按文件夹看板。',
    capabilities: ['view', 'query', 'layout'],
    permissions: ['notes:read', 'workspace:read'],
    preview: {
      label: '基础视图',
      description: '两个只读笔记视图：最近更新与按文件夹分组。',
    },
    views: [
      {
        id: 'recent-table',
        label: '最近更新',
        icon: 'table',
        source: 'notes',
        layout: 'table',
        query: {
          sort: [{ field: 'updatedAt', direction: 'desc' }],
          limit: 200,
        },
      },
      {
        id: 'folder-board',
        label: '按文件夹',
        icon: 'board',
        source: 'notes',
        layout: 'board',
        query: {
          sort: [{ field: 'updatedAt', direction: 'desc' }],
          groupBy: 'folderId',
          limit: 500,
        },
      },
      {
        id: 'writing-calendar',
        label: '写作日历',
        icon: 'calendar',
        source: 'notes',
        layout: 'calendar',
        query: {
          sort: [{ field: 'updatedAt', direction: 'desc' }],
          limit: 500,
        },
      },
      {
        id: 'writing-dashboard',
        label: '写作仪表盘',
        icon: 'dashboard',
        source: 'notes',
        layout: 'dashboard',
        query: {
          sort: [{ field: 'updatedAt', direction: 'desc' }],
          limit: 500,
        },
      },
      {
        id: 'workspace-graph',
        label: '关系矩阵',
        icon: 'graph',
        source: 'notes',
        layout: 'graph',
        query: {
          sort: [{ field: 'updatedAt', direction: 'desc' }],
          limit: 500,
        },
      },
    ],
  },
];
