import React from 'react';
import { LabelsHeader } from './components/LabelsHeader';
import { TaxonomyPanel } from './components/TaxonomyPanel';
import type { LabelsPageProps } from './labelsTypes';
import { useLabelCrud } from './useLabelCrud';

export const LabelsWorkspace: React.FC<LabelsPageProps> = ({ labels }) => {
  const crud = useLabelCrud({ labels });

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-transparent">
      <LabelsHeader crud={crud} labels={labels} />
      <TaxonomyPanel crud={crud} labels={labels} />
    </div>
  );
};
