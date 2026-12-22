import React from 'react';
import { NodeViewContent, NodeViewWrapper } from '@tiptap/react';
import { Image as ImageIcon } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { MermaidDiagram } from '../../MermaidDiagram';
import { AssetImage } from '../../AssetImage';
import { useAssetUrl } from '../../../../hooks/useAssetUrl';
import { heroBackgroundStyle } from '../../../../lib/heroBackground';
import { DirectiveInspectorIfEditable, type DirectiveBlockCtx } from './directiveBlockContext';

export const HeroBlockView: React.FC<DirectiveBlockCtx> = ({
  node,
  name,
  attrs,
  selected,
  editable,
  updateAttributes,
}) => {
  const heroImage = useAssetUrl(attrs.image);
  const height =
    attrs.height === 'short' ? 'short' : attrs.height === 'tall' ? 'tall' : 'medium';
  const align = attrs.align === 'center' ? 'center' : 'left';
  return (
    <NodeViewWrapper
      className={cn('md-hero', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-directive={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
      data-height={height}
      data-align={align}
      data-break={attrs.break === 'page' ? 'page' : undefined}
      style={heroBackgroundStyle(heroImage)}
    >
      <div className="md-hero-content">
        <NodeViewContent className="md-hero-body" />
      </div>
      <DirectiveInspectorIfEditable editable={editable}
        className="md-hero-inspector"
        name={name}
        attrs={attrs}
        onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
      />
    </NodeViewWrapper>
  );
};

export const SplitBlockView: React.FC<DirectiveBlockCtx> = ({
  node,
  name,
  attrs,
  selected,
  editable,
  updateAttributes,
}) => {
  const side = attrs.side === 'right' ? 'right' : 'left';
  const ratio =
    attrs.ratio === 'square'
      ? '1 / 1'
      : attrs.ratio === 'portrait'
        ? '4 / 5'
        : '4 / 3';
  const fit = attrs.fit === 'contain' ? 'contain' : 'cover';
  return (
    <NodeViewWrapper
      className={cn('md-split', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-directive={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
      data-side={side}
      style={
        {
          '--md-split-ratio': ratio,
          '--md-split-fit': fit,
        } as React.CSSProperties
      }
    >
      <figure className="md-split-media" contentEditable={false}>
        {attrs.image ? (
          <AssetImage
            src={attrs.image}
            alt={attrs.alt || attrs.caption || '图文分栏图片'}
            className="md-split-image"
            zoom="dblclick"
          />
        ) : (
          <div className="md-split-empty">
            <ImageIcon className="h-5 w-5" />
            <span>在属性面板选择图片</span>
          </div>
        )}
        <DirectiveInspectorIfEditable editable={editable}
          className="md-split-inspector"
          name={name}
          attrs={attrs}
          onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
        />
        {attrs.caption ? <figcaption>{attrs.caption}</figcaption> : null}
      </figure>
      <div className="md-split-copy">
        <NodeViewContent className="md-split-body" />
      </div>
    </NodeViewWrapper>
  );
};


export const FlowBlockView: React.FC<DirectiveBlockCtx> = ({
  node,
  name,
  attrs,
  selected,
  editable,
  updateAttributes,
}) => {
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
        <DirectiveInspectorIfEditable editable={editable}
          name={name}
          attrs={attrs}
          onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
        />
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
};
