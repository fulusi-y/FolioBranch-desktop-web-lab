import { CheckSquare, Code, Heading2, Quote, Table2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface SourceSnippet {
  id: string;
  label: string;
  icon: LucideIcon;
  snippet: string;
}

export const SOURCE_SNIPPETS: SourceSnippet[] = [
  { id: 'heading', label: '标题', icon: Heading2, snippet: '## 小节标题' },
  { id: 'task', label: '任务', icon: CheckSquare, snippet: '- [ ] 待办事项' },
  { id: 'quote', label: '引用', icon: Quote, snippet: '> 引用摘录' },
  {
    id: 'code',
    label: '代码块',
    icon: Code,
    snippet: '```ts\n// 代码片段\n```',
  },
  {
    id: 'table',
    label: '表格',
    icon: Table2,
    snippet: '| 列 1 | 列 2 |\n| --- | --- |\n| 内容 | 内容 |',
  },
];
