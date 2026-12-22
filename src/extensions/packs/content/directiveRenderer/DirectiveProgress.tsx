import React from 'react';
import type { DirectiveAttrs } from '../../../../lib/markdownDirectives';

interface DirectiveProgressProps {
  name: string;
  attrs: DirectiveAttrs;
  title?: string;
}

export const DirectiveProgress: React.FC<DirectiveProgressProps> = ({
  name,
  attrs,
  title,
}) => {
  const raw = Number.parseInt(attrs.value ?? '0', 10);
  const value = Number.isFinite(raw) ? Math.min(100, Math.max(0, raw)) : 0;
  return (
    <div
      className="md-progress"
      data-md-pack-directive={name}
    >
      <div className="md-progress-label">
        <span>{title || attrs.label || '进度'}</span>
        <span className="tabular-nums">{value}%</span>
      </div>
      <div className="md-progress-track">
        <div className="md-progress-fill" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
};
