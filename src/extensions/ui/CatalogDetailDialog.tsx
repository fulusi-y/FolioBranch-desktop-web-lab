import React, { useEffect } from 'react';
import { CatalogDetailBody } from './catalogDetail/CatalogDetailBody';
import { CatalogDetailFooter } from './catalogDetail/CatalogDetailFooter';
import { CatalogDetailHeader } from './catalogDetail/CatalogDetailHeader';
import type { CatalogDetailDialogProps } from './catalogDetail/catalogDetailModel';

export type { CatalogDetailDialogProps };

export const CatalogDetailDialog: React.FC<CatalogDetailDialogProps> = ({
  entry,
  installed,
  sameTypeCount,
  onClose,
  onInstall,
  onOpenUsage,
}) => {
  const manifest = entry.manifest;
  const displayName = manifest.preview.label ?? manifest.name;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-[var(--color-overlay)] p-3 backdrop-blur-[2px] sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="catalog-detail-title"
        data-catalog-detail=""
        className="flex max-h-[88vh] w-full max-w-2xl flex-col rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <CatalogDetailHeader
          entry={entry}
          displayName={displayName}
          sameTypeCount={sameTypeCount}
          onClose={onClose}
        />
        <CatalogDetailBody entry={entry} sameTypeCount={sameTypeCount} />
        <CatalogDetailFooter
          entry={entry}
          installed={installed}
          onClose={onClose}
          onInstall={onInstall}
          onOpenUsage={onOpenUsage}
        />
      </div>
    </div>
  );
};
