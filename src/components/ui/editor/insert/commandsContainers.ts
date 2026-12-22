import { FileCode2, Gauge, LayoutGrid, Lightbulb, ListCollapse, Workflow } from 'lucide-react';
import type { InsertCommand } from './types';

export const containerCommands: InsertCommand[] = [
  {
    id: 'callout',
    group: '高级块',
    label: '提示',
    desc: '强调重点或结论',
    keywords: ['callout', 'tip', 'note', 'alert', '提示', '高亮', '注意'],
    icon: Lightbulb,
    weight: 100,
    action: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent({
          type: 'folioDirectiveBlock',
          attrs: {
            name: 'callout',
            attrs: JSON.stringify({ type: 'info', title: '提示' }),
          },
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '在这里写下需要强调的结论或要点…' }],
            },
          ],
        })
        .run(),
  },
  {
    id: 'details',
    group: '高级块',
    label: '折叠',
    desc: '收起次要内容',
    keywords: ['details', 'collapse', '折叠', '收起', '展开'],
    icon: ListCollapse,
    weight: 90,
    action: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent({
          type: 'folioDirectiveBlock',
          attrs: {
            name: 'details',
            attrs: JSON.stringify({ title: '更多说明' }),
          },
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '在这里写折叠内容…' }],
            },
          ],
        })
        .run(),
  },
  {
    id: 'cards',
    group: '高级块',
    label: '卡片',
    desc: '并排展示两个要点',
    keywords: ['cards', 'card', 'grid', '卡片', '宫格'],
    icon: LayoutGrid,
    weight: 80,
    action: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent({
          type: 'folioDirectiveBlock',
          attrs: { name: 'cards', attrs: '{}' },
          content: [
            {
              type: 'folioDirectiveBlock',
              attrs: {
                name: 'card',
                attrs: JSON.stringify({
                  icon: 'file',
                  title: '文档管理',
                  subtitle: '文件优先',
                }),
              },
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: '在这里补充卡片说明…' }],
                },
              ],
            },
            {
              type: 'folioDirectiveBlock',
              attrs: {
                name: 'card',
                attrs: JSON.stringify({
                  icon: 'database',
                  title: '数据索引',
                  subtitle: 'SQLite',
                }),
              },
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: '在这里补充卡片说明…' }],
                },
              ],
            },
          ],
        })
        .run(),
  },
  {
    id: 'progress',
    group: '高级块',
    label: '进度',
    desc: '展示完成度',
    keywords: ['progress', 'percent', '进度', '百分比', '完成度'],
    icon: Gauge,
    weight: 60,
    action: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent({
          type: 'folioDirectiveLeaf',
          attrs: {
            name: 'progress',
            attrs: JSON.stringify({ label: '完成度', value: '70' }),
          },
        })
        .run(),
  },
  {
    id: 'flow',
    group: '高级块',
    label: '流程图',
    desc: '插入 Mermaid 图表',
    keywords: ['flow', 'mermaid', 'diagram', '流程图', '图表'],
    icon: Workflow,
    weight: 50,
    action: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent({
          type: 'folioDirectiveBlock',
          attrs: { name: 'flow', attrs: JSON.stringify({ engine: 'mermaid' }) },
          content: [
            {
              type: 'codeBlock',
              content: [{ type: 'text', text: 'graph TD\n  A[捕捉] --> B[整理]\n  B --> C[沉淀]' }],
            },
          ],
        })
        .run(),
  },
  {
    id: 'codeBlock',
    group: '高级块',
    label: '代码块',
    desc: '围栏代码块',
    keywords: ['code', 'pre', 'snippet', '代码', '程序'],
    icon: FileCode2,
    syntax: '```',
    weight: 95,
    action: (ed) => ed.chain().focus().toggleCodeBlock().run(),
  },
];
