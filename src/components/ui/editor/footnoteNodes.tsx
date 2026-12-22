import React from 'react';
import { Node, mergeAttributes } from '@tiptap/core';
import {
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type ReactNodeViewProps,
} from '@tiptap/react';
import { CornerDownRight } from 'lucide-react';
import { cn } from '../../../lib/utils';

const FootnoteRefView: React.FC<ReactNodeViewProps> = ({ node }) => {
  const id = String(node.attrs.id || '');
  return (
    <NodeViewWrapper
      as="sup"
      className="md-footnote-ref"
      data-md-footnote-ref={id}
      contentEditable={false}
      title={`脚注 ${id}`}
    >
      {id}
    </NodeViewWrapper>
  );
};

const FootnoteDefView: React.FC<ReactNodeViewProps> = ({ node, selected }) => {
  const id = String(node.attrs.id || '');
  return (
    <NodeViewWrapper
      className={cn('md-footnote-def', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-footnote-def={id}
    >
      <div className="md-footnote-def-label" contentEditable={false}>
        <CornerDownRight className="h-3.5 w-3.5" />
        <span>脚注 [{id}]</span>
      </div>
      <NodeViewContent className="md-footnote-def-body" />
    </NodeViewWrapper>
  );
};

export const FolioFootnoteRef = Node.create({
  name: 'folioFootnoteRef',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      id: {
        default: '1',
        parseHTML: (element) => element.getAttribute('data-md-footnote-ref') || '1',
        renderHTML: (attributes) => ({ 'data-md-footnote-ref': attributes.id }),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'sup[data-md-footnote-ref]' }];
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      'sup',
      mergeAttributes(HTMLAttributes, { 'data-md-footnote-ref': node.attrs.id }),
      String(node.attrs.id || ''),
    ];
  },
  addNodeView() {
    return ReactNodeViewRenderer(FootnoteRefView);
  },
});

export const FolioFootnoteDef = Node.create({
  name: 'folioFootnoteDef',
  group: 'block',
  content: 'block+',
  defining: true,
  isolating: true,
  addAttributes() {
    return {
      id: {
        default: '1',
        parseHTML: (element) => element.getAttribute('data-md-footnote-def') || '1',
        renderHTML: (attributes) => ({ 'data-md-footnote-def': attributes.id }),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'div[data-md-footnote-def]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes), 0];
  },
  addNodeView() {
    return ReactNodeViewRenderer(FootnoteDefView);
  },
});
