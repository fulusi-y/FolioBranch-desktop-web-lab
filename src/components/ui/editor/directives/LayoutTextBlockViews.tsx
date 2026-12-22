import React from 'react';
import { NodeViewContent, NodeViewWrapper } from '@tiptap/react';
import { Gauge, ListOrdered } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { DirectiveInspectorIfEditable, type DirectiveBlockCtx } from './directiveBlockContext';

export const SidenoteBlockView: React.FC<DirectiveBlockCtx> = ({
  node,
  name,
  attrs,
  selected,
  editable,
  updateAttributes,
}) => (
    <NodeViewWrapper
      className={cn('md-sidenote', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-directive={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
      data-side={attrs.side === 'left' ? 'left' : 'right'}
    >
      <div className="md-sidenote-title" contentEditable={false}>
        {attrs.title || '旁注'}
      </div>
      <NodeViewContent className="md-sidenote-body" />
      <DirectiveInspectorIfEditable editable={editable}
        className="md-sidenote-inspector"
        name={name}
        attrs={attrs}
        onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
      />
    </NodeViewWrapper>
);

export const PullquoteBlockView: React.FC<DirectiveBlockCtx> = ({
  node,
  name,
  attrs,
  selected,
  editable,
  updateAttributes,
}) => (
    <NodeViewWrapper
      className={cn('md-pullquote', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-directive={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
    >
      <blockquote>
        <NodeViewContent className="md-pullquote-body" />
      </blockquote>
      {attrs.cite ? <figcaption>— {attrs.cite}</figcaption> : null}
      <DirectiveInspectorIfEditable editable={editable}
        className="md-pullquote-inspector"
        name={name}
        attrs={attrs}
        onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
      />
    </NodeViewWrapper>
);

export const SummaryBlockView: React.FC<DirectiveBlockCtx> = ({
  node,
  name,
  attrs,
  selected,
  editable,
  updateAttributes,
}) => (
    <NodeViewWrapper
      className={cn('md-summary', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-directive={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
    >
      <div className="md-summary-head" contentEditable={false}>
        <div className="md-summary-title">{attrs.title || '摘要'}</div>
        <DirectiveInspectorIfEditable editable={editable}
          className="md-summary-inspector"
          name={name}
          attrs={attrs}
          onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
        />
      </div>
      <NodeViewContent className="md-summary-body" />
    </NodeViewWrapper>
);

export const StatsBlockView: React.FC<DirectiveBlockCtx> = ({
  node,
  name,
  attrs,
  selected,
  editable,
  updateAttributes,
}) => (
    <NodeViewWrapper
      className={cn('md-stats', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-directive={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
    >
      <div className="md-stats-head" contentEditable={false}>
        <Gauge className="h-3.5 w-3.5" />
        <span className="md-stats-title">{attrs.title || '关键指标'}</span>
        <DirectiveInspectorIfEditable editable={editable}
          className="md-stats-inspector"
          name={name}
          attrs={attrs}
          onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
        />
      </div>
      <NodeViewContent className="md-stats-body" />
    </NodeViewWrapper>
);

export const StepsBlockView: React.FC<DirectiveBlockCtx> = ({
  node,
  name,
  attrs,
  selected,
  editable,
  updateAttributes,
}) => (
    <NodeViewWrapper
      className={cn('md-steps', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-directive={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
    >
      <div className="md-steps-head" contentEditable={false}>
        <ListOrdered className="h-3.5 w-3.5" />
        <span className="md-steps-title">{attrs.title || '操作步骤'}</span>
        <DirectiveInspectorIfEditable editable={editable}
          className="md-steps-inspector"
          name={name}
          attrs={attrs}
          onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
        />
      </div>
      <NodeViewContent className="md-steps-body" />
    </NodeViewWrapper>
);

export const SectionBlockView: React.FC<DirectiveBlockCtx> = ({
  node,
  name,
  attrs,
  selected,
  editable,
  updateAttributes,
}) => (
    <NodeViewWrapper
      className={cn('md-section', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-directive={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
      data-break={attrs.break === 'page' ? 'page' : undefined}
    >
      <div className="md-section-head" contentEditable={false}>
        {attrs.eyebrow ? (
          <div className="md-section-eyebrow">{attrs.eyebrow}</div>
        ) : null}
        <h2 className="md-section-title">{attrs.title || '新章节'}</h2>
        {attrs.lead ? <p className="md-section-lead">{attrs.lead}</p> : null}
        <DirectiveInspectorIfEditable editable={editable}
          className="md-section-inspector"
          name={name}
          attrs={attrs}
          onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
        />
      </div>
      <NodeViewContent className="md-section-body" />
    </NodeViewWrapper>
);
