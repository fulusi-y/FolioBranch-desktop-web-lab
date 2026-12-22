import type { LabelDTO } from '../../lib/gitkeep';

export type LabelSort = 'count' | 'name';

export interface TaxonomyNode {
  segment: string;
  fullPath: string;
  label: LabelDTO | null;
  children: TaxonomyNode[];
  descendantLabelIds: string[];
  totalCount: number;
  memoCount: number;
  docCount: number;
  archivedCount: number;
}

export interface LabelsPageProps {
  labels: LabelDTO[];
}
