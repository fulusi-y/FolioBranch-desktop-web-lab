import React from 'react';
import { ShieldCheck } from 'lucide-react';
import type { AIExtension } from '../../contracts/ai';
import type { AppearanceExtension } from '../../contracts/appearance';
import type { ContentExtension } from '../../contracts/content';
import { PERMISSION_DESCRIPTIONS } from '../../contracts/permissions';
import type { ViewExtension } from '../../contracts/view';
import type { ExtensionCatalogEntry } from '../../catalog/types';
import { CATALOG_TYPE_USAGE } from './catalogDetailModel';
import { CatalogAiPreview } from './CatalogAiPreview';
import { CatalogAppearancePreview } from './CatalogAppearancePreview';
import { CatalogContentPreview } from './CatalogContentPreview';
import { CatalogSection } from './CatalogDetailPrimitives';
import { CatalogViewPreview } from './CatalogViewPreview';

interface CatalogDetailBodyProps {
  entry: ExtensionCatalogEntry;
  sameTypeCount: number;
}

export const CatalogDetailBody: React.FC<CatalogDetailBodyProps> = ({
  entry,
  sameTypeCount,
}) => {
  const manifest = entry.manifest;
  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-3">
      <CatalogSection title="增强内容">
        {manifest.type === 'appearance' ? (
          <CatalogAppearancePreview manifest={manifest as AppearanceExtension} />
        ) : manifest.type === 'content' ? (
          <CatalogContentPreview manifest={manifest as ContentExtension} />
        ) : manifest.type === 'view' ? (
          <CatalogViewPreview manifest={manifest as ViewExtension} />
        ) : (
          <CatalogAiPreview manifest={manifest as AIExtension} />
        )}
      </CatalogSection>

      <CatalogSection title="权限">
        {manifest.permissions.length > 0 ? (
          <div className="space-y-1.5">
            {manifest.permissions.map((permission) => (
              <div
                key={permission}
                className="flex items-start gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1.5"
              >
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-highlight)]" />
                <div>
                  <div className="font-mono text-2xs text-[var(--color-text)]">
                    {permission}
                  </div>
                  <div className="mt-0.5 text-2xs text-[var(--color-text-muted)]">
                    {PERMISSION_DESCRIPTIONS[permission]}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-2xs text-[var(--color-text-muted)]">
            此扩展不申请额外权限。
          </p>
        )}
      </CatalogSection>

      <CatalogSection title="安装后在哪里使用">
        <p className="text-2xs leading-relaxed text-[var(--color-text-muted)]">
          {CATALOG_TYPE_USAGE[manifest.type]}
          当前同类已安装 {sameTypeCount} 个，可并存或单独启停。
        </p>
      </CatalogSection>
    </div>
  );
};
