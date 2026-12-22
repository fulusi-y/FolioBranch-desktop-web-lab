import React from 'react';
import type { ReactNodeViewProps } from '@tiptap/react';
import { Info, Lightbulb, OctagonAlert, TriangleAlert } from 'lucide-react';
import { CALLOUT_TYPES, type DirectiveAttrs } from '../../../../lib/markdownDirectives';
import { DirectiveInspector } from '../DirectiveInspector';

export interface DirectiveBlockCtx {
  node: ReactNodeViewProps['node'];
  name: string;
  attrs: DirectiveAttrs;
  selected: boolean;
  editable: boolean;
  updateAttributes: ReactNodeViewProps['updateAttributes'];
  getPos: ReactNodeViewProps['getPos'];
  editor: ReactNodeViewProps['editor'];
}

export const CALLOUT_META: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  note: { label: '提示', icon: Info },
  tip: { label: '建议', icon: Lightbulb },
  info: { label: '信息', icon: Info },
  warning: { label: '注意', icon: TriangleAlert },
  danger: { label: '警告', icon: OctagonAlert },
};

export function calloutType(value: unknown): string {
  const type = String(value || 'info').toLowerCase();
  return CALLOUT_TYPES.has(type) ? type : 'info';
}

export const DirectiveInspectorIfEditable: React.FC<
  React.ComponentProps<typeof DirectiveInspector> & { editable: boolean }
> = ({ editable, ...props }) => (editable ? <DirectiveInspector {...props} /> : null);
