import React from 'react';
import { Info } from 'lucide-react';
import type { ContentExtension } from '../../contracts/content';
import { CatalogChip } from './CatalogDetailPrimitives';

interface CatalogContentPreviewProps {
  manifest: ContentExtension;
}

export const CatalogContentPreview: React.FC<CatalogContentPreviewProps> = ({
  manifest,
}) => {
  const calloutRenderer = manifest.renderers?.find(
    (renderer) => renderer.spec?.primitive === 'callout',
  );
  const kpiRenderer = manifest.renderers?.find(
    (renderer) => renderer.spec?.primitive === 'kpi',
  );
  return (
    <div className="space-y-3">
      <div className="gk-markdown md-theme-paper rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
        <div className="md-callout md-callout-tip">
          <div className="md-callout-heading">
            <Info className="h-3.5 w-3.5" />
            <span>{calloutRenderer?.spec?.title ?? '内容预览'}</span>
          </div>
          <div className="md-callout-body text-2xs leading-relaxed">
            这是该内容包提供的 directive 预览；安装后可在编辑器输入 / 插入。
          </div>
        </div>
        {kpiRenderer ? (
          <div className="md-kpi">
            <div className="md-kpi-label">
              {kpiRenderer.spec?.title ?? '指标'}
            </div>
            <div className="md-kpi-value">18h</div>
            <div className="md-kpi-trend">+2h</div>
          </div>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {(manifest.directives ?? []).map((directive) => (
          <CatalogChip key={directive.name}>::{directive.name}</CatalogChip>
        ))}
        {(manifest.templates ?? []).map((template) => (
          <CatalogChip key={template.id}>模板 · {template.name}</CatalogChip>
        ))}
      </div>
    </div>
  );
};
