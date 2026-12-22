import type { TemplateDefinition } from '../../contracts/content';

export const BUILTIN_STARTER_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'meeting-notes',
    name: '会议纪要',
    description: '记录参会人、议程、结论与待办。',
    variables: [
      { name: 'title', label: '会议主题', default: '会议纪要' },
      { name: 'attendees', label: '参会人', default: '' },
      { name: 'host', label: '主持人', default: '' },
    ],
    body: `# {{date}} {{title}}

:::callout{type="info" title="会议信息"}
- 参会人：{{attendees}}
- 主持人：{{host}}
- 记录人：
:::

## 议程

1. 待补充

## 结论

- 待补充

## 待办

- [ ] 待办事项
`,
  },
  {
    id: 'weekly-review',
    name: '周报',
    description: '汇总本周完成、下周计划与风险阻塞。',
    body: `# 周报 · {{date}}

## 本周完成

- 待补充

## 下周计划

- 待补充

## 风险与阻塞

- 待补充
`,
  },
  {
    id: 'reading-notes',
    name: '读书笔记',
    description: '记录核心观点、摘录与后续行动。',
    variables: [
      { name: 'book', label: '书名', default: '书名' },
      { name: 'author', label: '作者', default: '' },
    ],
    body: `# 《{{book}}》读书笔记

- 作者：{{author}}
- 读完时间：{{date}}

## 核心观点

- 待补充

## 摘录

> 待补充

## 行动

- [ ] 待办事项
`,
  },
  {
    id: 'project-retro',
    name: '项目复盘',
    description: '对照目标复盘结果、经验与下一步。',
    variables: [
      { name: 'project', label: '项目名称', default: '项目' },
    ],
    body: `# {{project}} · 项目复盘 · {{date}}

## 目标

- 待补充

## 结果

- 待补充

## 做得好的

- 待补充

## 需要改进

- 待补充

## 下一步

- [ ] 待办事项
`,
  },
];
