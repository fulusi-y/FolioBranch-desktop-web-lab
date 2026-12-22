import type React from 'react';

export interface DirectiveDivProps extends React.HTMLAttributes<HTMLDivElement> {
  node?: unknown;
  'data-md-directive'?: string;
  'data-md-leaf'?: string;
  'data-md-attrs'?: string;
  'data-md-code'?: string;
  'data-md-count'?: string;
  'data-md-toc-id'?: string;
  'data-md-unsupported'?: string;
}
