import type { AIExtension } from '../../contracts/ai';

export const BUILTIN_AI_EXTENSIONS: readonly AIExtension[] = [
  {
    id: 'com.foliobranch.ai.local-actions',
    type: 'ai',
    name: '本地写作动作',
    version: '1.0.0',
    apiVersion: 1,
    description: '离线确定性写作动作：摘要、待办与大纲。',
    capabilities: ['action'],
    permissions: ['notes:read', 'notes:write'],
    preview: {
      label: '本地写作动作',
      description: '不调用模型的本地动作，用于验证提案、Diff、确认与撤销管线。',
    },
    actions: [
      {
        id: 'summarize-note',
        label: '生成摘要',
        description: '提取正文要点，生成可审阅的摘要块。',
        scope: ['note'],
        inputSchema: { type: 'object' },
        output: 'diff',
        handler: 'summary',
        confirm: 'always',
      },
      {
        id: 'extract-tasks',
        label: '提取待办',
        description: '从正文中提取未完成事项与行动项。',
        scope: ['note'],
        inputSchema: { type: 'object' },
        output: 'tasks',
        handler: 'tasks',
        confirm: 'always',
      },
      {
        id: 'build-outline',
        label: '生成大纲',
        description: '按现有标题生成一份文档大纲。',
        scope: ['note'],
        inputSchema: { type: 'object' },
        output: 'diff',
        handler: 'outline',
        confirm: 'always',
      },
    ],
  },
];
