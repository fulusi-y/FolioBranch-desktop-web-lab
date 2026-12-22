import React from 'react';
import { Upload } from 'lucide-react';
import { Tabs } from '../../../components/ui/Tabs';
import { EXTENSION_TYPE_LABELS } from '../labels';
import type { Filter } from './packManagerModel';
import type { PackManagerState } from './usePackManager';

interface PackManagerToolbarProps {
  manager: PackManagerState;
}

export const PackManagerToolbar: React.FC<PackManagerToolbarProps> = ({ manager }) => {
  const {
    inputRef,
    handleImport,
    activeFilter,
    setFilter,
    totalModules,
    availableTypes,
    counts,
  } = manager;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Tabs
        ariaLabel="扩展类型"
        value={activeFilter}
        onChange={(id) => setFilter(id as Filter)}
        items={[
          { id: 'all', label: `全部 ${totalModules}` },
          ...availableTypes.map((type) => ({
            id: type,
            label: `${EXTENSION_TYPE_LABELS[type]} ${counts[type]}`,
          })),
        ]}
      />

      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={handleImport}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-subtle)]"
        >
          <Upload className="h-3.5 w-3.5 text-[var(--color-accent)]" />
          <span>导入扩展 JSON</span>
        </button>
      </div>
    </div>
  );
};
