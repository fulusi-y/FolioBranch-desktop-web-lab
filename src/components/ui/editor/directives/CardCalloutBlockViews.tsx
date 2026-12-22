import React from 'react';
import { NodeViewContent, NodeViewWrapper } from '@tiptap/react';
import { cn } from '../../../../lib/utils';
import { directiveCardIcon } from '../directiveIcons';
import {
  CALLOUT_META,
  DirectiveInspectorIfEditable,
  calloutType,
  type DirectiveBlockCtx,
} from './directiveBlockContext';

export const DetailsBlockView: React.FC<DirectiveBlockCtx> = ({
  node,
  name,
  attrs,
  selected,
  editable,
  updateAttributes,
}) => (
    <NodeViewWrapper
      className={cn('md-details', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-directive={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
    >
      <details open>
        <summary contentEditable={false} onMouseDown={(event) => event.preventDefault()}>
          <span className="flex-1">{attrs.title || '更多说明'}</span>
          <DirectiveInspectorIfEditable editable={editable}
            name={name}
            attrs={attrs}
            onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
          />
        </summary>
        <NodeViewContent className="md-details-body" />
      </details>
    </NodeViewWrapper>
);

export const CardsBlockView: React.FC<DirectiveBlockCtx> = ({
  node,
  name,
  selected,
}) => (
    <NodeViewWrapper
      className={cn('md-cards', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-directive={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
    >
      <NodeViewContent className="md-cards-body" />
    </NodeViewWrapper>
);

export const CardBlockView: React.FC<DirectiveBlockCtx> = ({
  node,
  name,
  attrs,
  selected,
  editable,
  updateAttributes,
}) => {
  const Icon = directiveCardIcon(attrs.icon);
  return (
    <NodeViewWrapper
      className={cn('md-card', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-directive={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
    >
      <div className="md-card-heading" contentEditable={false}>
        <span className="md-card-icon">
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="md-card-title">{attrs.title || '卡片'}</div>
          {attrs.subtitle ? <div className="md-card-subtitle">{attrs.subtitle}</div> : null}
        </div>
        <DirectiveInspectorIfEditable editable={editable}
          name={name}
          attrs={attrs}
          onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
        />
      </div>
      <NodeViewContent className="md-card-body" />
    </NodeViewWrapper>
  );
};

export const CalloutBlockView: React.FC<DirectiveBlockCtx> = ({
  node,
  name,
  attrs,
  selected,
  editable,
  updateAttributes,
}) => {
  const type = calloutType(attrs.type);
  const meta = CALLOUT_META[type] ?? CALLOUT_META.info;
  const Icon = meta.icon;
  const title = attrs.title || meta.label;
  return (
  <NodeViewWrapper
    className={cn('md-callout', `md-callout-${type}`, selected && 'ring-1 ring-[var(--color-accent)]')}
    data-md-directive={name}
    data-md-attrs={String(node.attrs.attrs || '{}')}
    data-kind={type}
  >
    <div className="md-callout-heading" contentEditable={false}>
      <span className="md-callout-icon">
        <Icon className="h-4 w-4" />
      </span>
      <span className="md-callout-title flex-1">{title}</span>
      <DirectiveInspectorIfEditable editable={editable}
        name={name}
        attrs={attrs}
        onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
      />
    </div>
    <NodeViewContent className="md-callout-body" />
  </NodeViewWrapper>
  );
};
