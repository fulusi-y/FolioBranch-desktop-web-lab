import { BookOpen, Gauge, Heading2, ImagePlus, ListOrdered, Quote, StickyNote } from 'lucide-react';
import type { InsertCommand } from './types';

export const layoutBlockCommands: InsertCommand[] = [
  {
    id: 'section',
    group: '高级块',
    label: '章节',
    desc: '杂志式章节页头',
    keywords: ['section', 'chapter', 'heading', '章节', '分节', '页头'],
    icon: Heading2,
    weight: 92,
    action: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent({
          type: 'folioDirectiveBlock',
          attrs: {
            name: 'section',
            attrs: JSON.stringify({ title: '新章节' }),
          },
          content: [{ type: 'paragraph' }],
        })
        .run(),
  },
  {
    id: 'hero',
    group: '高级块',
    label: '章节封面',
    desc: '背景图 + 章节标题',
    keywords: ['hero', 'cover', 'banner', 'chapter', '封面', '章节', '通栏', '背景'],
    icon: ImagePlus,
    weight: 93,
    action: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent({
          type: 'folioDirectiveBlock',
          attrs: {
            name: 'hero',
            attrs: JSON.stringify({}),
          },
          content: [
            {
              type: 'heading',
              attrs: { level: 2 },
              content: [{ type: 'text', text: '章节标题' }],
            },
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: '一句话说明这一章要讲什么。' },
              ],
            },
          ],
        })
        .run(),
  },
  {
    id: 'sidenote',
    group: '高级块',
    label: '旁注',
    desc: '宽屏停靠在页边的补充说明',
    keywords: ['sidenote', 'aside', 'margin', 'note', '旁注', '侧注', '边注', '补充'],
    icon: StickyNote,
    weight: 88,
    action: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent({
          type: 'folioDirectiveBlock',
          attrs: {
            name: 'sidenote',
            attrs: JSON.stringify({ title: '旁注' }),
          },
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: '补充一条不打断主线的说明。' },
              ],
            },
          ],
        })
        .run(),
  },
  {
    id: 'summary',
    group: '高级块',
    label: '摘要',
    desc: '文档摘要卡',
    keywords: ['summary', 'abstract', 'tldr', '摘要', '概要', '结论'],
    icon: BookOpen,
    weight: 90,
    action: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent({
          type: 'folioDirectiveBlock',
          attrs: {
            name: 'summary',
            attrs: JSON.stringify({ title: '摘要' }),
          },
          content: [{ type: 'paragraph' }],
        })
        .run(),
  },
  {
    id: 'pullquote',
    group: '高级块',
    label: '拉引',
    desc: '突出关键句子',
    keywords: ['quote', 'pullquote', 'citation', '引用', '拉引', '金句'],
    icon: Quote,
    weight: 86,
    action: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent({
          type: 'folioDirectiveBlock',
          attrs: {
            name: 'pullquote',
            attrs: JSON.stringify({}),
          },
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '在这里写一句值得记住的话。' }],
            },
          ],
        })
        .run(),
  },
  {
    id: 'stats',
    group: '高级块',
    label: '指标',
    desc: '关键指标卡片',
    keywords: ['stats', 'kpi', 'metrics', '指标', '数据', '关键数字'],
    icon: Gauge,
    weight: 89,
    action: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent({
          type: 'folioDirectiveBlock',
          attrs: {
            name: 'stats',
            attrs: JSON.stringify({ title: '关键指标' }),
          },
          content: [
            {
              type: 'bulletList',
              content: [
                {
                  type: 'listItem',
                  content: [{ type: 'paragraph' }],
                },
              ],
            },
          ],
        })
        .run(),
  },
  {
    id: 'toc',
    group: '高级块',
    label: '目录',
    desc: '自动生成标题目录',
    keywords: ['toc', 'outline', 'contents', '目录', '大纲', '导航'],
    icon: ListOrdered,
    weight: 89,
    action: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent({
          type: 'folioDirectiveLeaf',
          attrs: {
            name: 'toc',
            attrs: JSON.stringify({ title: '目录', depth: '2' }),
          },
        })
        .run(),
  },
  {
    id: 'steps',
    group: '高级块',
    label: '步骤',
    desc: '编号操作步骤',
    keywords: ['steps', 'step', 'howto', '步骤', '教程', '操作'],
    icon: ListOrdered,
    weight: 88,
    action: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent({
          type: 'folioDirectiveBlock',
          attrs: {
            name: 'steps',
            attrs: JSON.stringify({ title: '操作步骤' }),
          },
          content: [
            {
              type: 'orderedList',
              content: [
                {
                  type: 'listItem',
                  content: [{ type: 'paragraph' }],
                },
              ],
            },
          ],
        })
        .run(),
  },
];
