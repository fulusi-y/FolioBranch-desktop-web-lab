import React from 'react';
import { CALLOUT_TYPES, type DirectiveAttrs } from '../../../../lib/markdownDirectives';
import { cn } from '../../../../lib/utils';
import { CALLOUT_META } from './contentDirectiveModel';

interface DirectiveCalloutProps {
  name: string;
  attrs: DirectiveAttrs;
  title?: string;
  children?: React.ReactNode;
}

export const DirectiveCallout: React.FC<DirectiveCalloutProps> = ({
  name,
  attrs,
  title,
  children,
}) => {
  const type = CALLOUT_TYPES.has(attrs.type) ? attrs.type : 'info';
  const meta = CALLOUT_META[type] ?? CALLOUT_META.info;
  const Icon = meta.icon;
  return (
    <div
      className={cn('md-callout', `md-callout-${type}`)}
      data-kind={type}
      data-md-pack-directive={name}
    >
      <div className="md-callout-heading">
        <span className="md-callout-icon">
          <Icon className="h-4 w-4" />
        </span>
        <span className="md-callout-title">{title || meta.label}</span>
      </div>
      <div className="md-callout-body">{children}</div>
    </div>
  );
};
