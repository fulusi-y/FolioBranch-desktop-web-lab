import type { RefObject } from 'react';
import type { Editor } from '@tiptap/react';
import {
  CheckSquare,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
} from 'lucide-react';
import { noteColorOf } from '../../../../lib/gitkeep';

export interface FloatingBubbleMenuProps {
  editor: Editor;
  rect: { top: number; left: number };
  surfaceColor?: string;
  bubbleRef: RefObject<HTMLDivElement | null>;
}

export interface FloatingTableBarProps {
  editor: Editor;
  surfaceColor?: string;
}

export type FloatingColorDef = ReturnType<typeof noteColorOf>;

export const BLOCK_TYPES = [
  { id: 'paragraph', label: '正文', icon: Pilcrow },
  { id: 'h1', label: '一级标题', icon: Heading1 },
  { id: 'h2', label: '二级标题', icon: Heading2 },
  { id: 'h3', label: '三级标题', icon: Heading3 },
  { id: 'task', label: '待办清单', icon: CheckSquare },
  { id: 'bullet', label: '无序列表', icon: List },
  { id: 'ordered', label: '有序列表', icon: ListOrdered },
  { id: 'quote', label: '引用块', icon: Quote },
] as const;

export type BlockTypeId = (typeof BLOCK_TYPES)[number]['id'];

export function currentBlockLabel(editor: Editor): string {
  if (editor.isActive('heading', { level: 1 })) return 'H1';
  if (editor.isActive('heading', { level: 2 })) return 'H2';
  if (editor.isActive('heading', { level: 3 })) return 'H3';
  if (editor.isActive('taskList')) return '待办';
  if (editor.isActive('bulletList')) return '列表';
  if (editor.isActive('orderedList')) return '编号';
  if (editor.isActive('blockquote')) return '引用';
  return '正文';
}
