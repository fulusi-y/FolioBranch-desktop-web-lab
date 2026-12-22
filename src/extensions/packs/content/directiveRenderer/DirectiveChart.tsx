import React from 'react';
import type { DirectiveAttrs } from '../../../../lib/markdownDirectives';
import { parseChartRows } from './contentDirectiveModel';

interface DirectiveChartProps {
  name: string;
  attrs: DirectiveAttrs;
  title?: string;
}

export const DirectiveChart: React.FC<DirectiveChartProps> = ({
  name,
  attrs,
  title,
}) => {
  const rows = parseChartRows(attrs.data);
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <div className="md-chart" data-md-pack-directive={name}>
      {title ? <div className="md-chart-heading">{title}</div> : null}
      {rows.length > 0 ? (
        <div className="md-chart-rows">
          {rows.map((row, index) => (
            <div
              className="md-chart-row"
              key={`${row.label}-${index}`}
            >
              <span className="md-chart-label">{row.label}</span>
              <span className="md-chart-track">
                <span
                  className="md-chart-bar"
                  style={{ width: `${(row.value / max) * 100}%` }}
                />
              </span>
              <span className="md-chart-value">
                {row.value}
                {attrs.unit ?? ''}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="md-chart-empty">暂无数据</div>
      )}
    </div>
  );
};
