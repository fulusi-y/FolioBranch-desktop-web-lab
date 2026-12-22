import type { ComponentType } from 'react';
import type { Editor } from '@tiptap/react';
import type { Node as PMNode } from '@tiptap/pm/model';
import {
  Heading1,
  Heading2,
  Heading3,
  Pilcrow,
  Quote,
} from 'lucide-react';

export interface BlockTarget {
  pos: number;
  node: PMNode;
}

export interface BlockActionsTarget extends BlockTarget {
  anchor: {
    top: number;
    left: number;
    right: number;
    bottom: number;
  };
}

export type ConversionKind = 'paragraph' | 'heading1' | 'heading2' | 'heading3' | 'blockquote';

export const CONVERSIONS: {
  kind: ConversionKind;
  label: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { kind: 'paragraph', label: '正文', icon: Pilcrow },
  { kind: 'heading1', label: 'H1', icon: Heading1 },
  { kind: 'heading2', label: 'H2', icon: Heading2 },
  { kind: 'heading3', label: 'H3', icon: Heading3 },
  { kind: 'blockquote', label: '引用', icon: Quote },
];

const DIRECTIVE_LABELS: Record<string, string> = {
  callout: '提示',
  cards: '卡片',
  details: '折叠',
  flow: '流程图',
  progress: '进度',
};

export function blockLabel(node: PMNode): string {
  const name = node.type.name;
  if (name === 'paragraph') return '正文';
  if (name === 'heading') return `H${node.attrs.level}`;
  if (name === 'blockquote') return '引用';
  if (name === 'bulletList') return '无序列表';
  if (name === 'orderedList') return '有序列表';
  if (name === 'taskList') return '待办列表';
  if (name === 'codeBlock') return '代码块';
  if (name === 'table') return '表格';
  if (name === 'image') return '图片';
  if (name === 'horizontalRule') return '分割线';
  if (name === 'folioDirectiveBlock' || name === 'folioDirectiveLeaf') {
    const directive = String(node.attrs.name ?? '');
    return DIRECTIVE_LABELS[directive] ?? '自定义块';
  }
  return '块';
}

export function currentConversion(node: PMNode): ConversionKind | null {
  const name = node.type.name;
  if (name === 'paragraph') return 'paragraph';
  if (name === 'blockquote') return 'blockquote';
  if (name === 'heading') {
    const level = Number(node.attrs.level);
    if (level === 1) return 'heading1';
    if (level === 2) return 'heading2';
    if (level === 3) return 'heading3';
  }
  return null;
}

export function conversionOptions(node: PMNode): typeof CONVERSIONS {
  if (node.type.name === 'paragraph' || node.type.name === 'blockquote') {
    return CONVERSIONS;
  }
  if (node.type.name === 'heading') {
    return CONVERSIONS.filter((option) => option.kind !== 'blockquote');
  }
  return [];
}

export function runConversion(editor: Editor, target: BlockTarget, kind: ConversionKind): void {
  const chain = editor.chain().focus().setTextSelection(target.pos + 1);
  // A blockquote is a wrapper; lift its child out before applying the new text block type.
  if (target.node.type.name === 'blockquote') chain.toggleBlockquote();
  if (kind === 'paragraph') chain.setParagraph();
  else if (kind === 'heading1') chain.setHeading({ level: 1 });
  else if (kind === 'heading2') chain.setHeading({ level: 2 });
  else if (kind === 'heading3') chain.setHeading({ level: 3 });
  else if (kind === 'blockquote') chain.toggleBlockquote();
  chain.run();
}
