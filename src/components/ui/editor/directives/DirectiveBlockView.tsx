import React from 'react';
import {
  NodeViewContent,
  NodeViewWrapper,
} from '@tiptap/react';
import type { ReactNodeViewProps } from '@tiptap/react';
import { cn } from '../../../../lib/utils';
import { getContentDirective } from '../../../../extensions/packs/content/store';
import {
  decodeDirectiveAttrs,
  isSupportedDirective,
} from '../../../../lib/markdownDirectives';
import { MermaidDiagram } from '../../MermaidDiagram';
import {
  PullquoteBlockView,
  SectionBlockView,
  SidenoteBlockView,
  StatsBlockView,
  StepsBlockView,
  SummaryBlockView,
} from './LayoutTextBlockViews';
import {
  CalloutBlockView,
  CardBlockView,
  CardsBlockView,
  DetailsBlockView,
} from './CardCalloutBlockViews';
import {
  FlowBlockView,
  HeroBlockView,
  SplitBlockView,
} from './MediaDirectiveViews';
import { GalleryBlockView } from './GalleryBlockView';
import type { DirectiveBlockCtx } from './directiveBlockContext';

const DirectiveBlockView: React.FC<ReactNodeViewProps> = ({
  node,
  selected,
  updateAttributes,
  editor,
  getPos,
}) => {
  const name = String(node.attrs.name || 'callout');
  const attrs = decodeDirectiveAttrs(String(node.attrs.attrs || '{}'));
  const supported = isSupportedDirective(name);

  if (!supported) {
    return (
    <NodeViewWrapper
      className={cn('md-unknown-directive', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-directive={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
    >
      <div className="md-unknown-directive-title">未识别扩展块 · {name}</div>
      <NodeViewContent className="md-unknown-directive-body" />
    </NodeViewWrapper>
    );
  }

  const packDefinition = getContentDirective(name);
  if (packDefinition) {
    if (packDefinition.primitive === 'mermaid') {
      const code = node.textBetween(0, node.content.size, '\n');
      return (
    <NodeViewWrapper
      className={cn('md-diagram', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-directive={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
      data-engine="mermaid"
    >
      <div className="md-diagram-heading">
        {attrs.title ? <div className="md-diagram-title">{attrs.title}</div> : <span />}
      </div>
      <MermaidDiagram code={code} />
      <details className="md-diagram-source">
        <summary contentEditable={false} onMouseDown={(event) => event.preventDefault()}>
          图表源码
        </summary>
        <NodeViewContent className="md-diagram-source-body" />
      </details>
    </NodeViewWrapper>
      );
    }

    return (
    <NodeViewWrapper
      className={cn('md-pack-directive', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-directive={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
    >
      <div className="md-pack-directive-heading" contentEditable={false}>
        <span className="md-pack-directive-kind">
          {packDefinition.title || name}
        </span>
        <span className="md-pack-directive-primitive">
          {packDefinition.primitive}
        </span>
      </div>
      <NodeViewContent className="md-pack-directive-body" />
    </NodeViewWrapper>
    );
  }

  const ctx: DirectiveBlockCtx = {
    node,
    name,
    attrs,
    selected,
    editable: editor.isEditable,
    updateAttributes,
    getPos,
    editor,
  };

  switch (name) {
    case 'sidenote':
      return <SidenoteBlockView {...ctx} />;
    case 'hero':
      return <HeroBlockView {...ctx} />;
    case 'pullquote':
      return <PullquoteBlockView {...ctx} />;
    case 'summary':
      return <SummaryBlockView {...ctx} />;
    case 'stats':
      return <StatsBlockView {...ctx} />;
    case 'steps':
      return <StepsBlockView {...ctx} />;
    case 'section':
      return <SectionBlockView {...ctx} />;
    case 'split':
      return <SplitBlockView {...ctx} />;
    case 'gallery':
      return <GalleryBlockView {...ctx} />;
    case 'flow':
      return <FlowBlockView {...ctx} />;
    case 'details':
      return <DetailsBlockView {...ctx} />;
    case 'cards':
      return <CardsBlockView {...ctx} />;
    case 'card':
      return <CardBlockView {...ctx} />;
    default:
      return <CalloutBlockView {...ctx} />;
  }
};

export { DirectiveBlockView };
