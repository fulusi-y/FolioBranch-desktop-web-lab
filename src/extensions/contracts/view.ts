import type { ExtensionManifest } from './manifest';

export type ViewLayout =
  | 'list'
  | 'board'
  | 'table'
  | 'calendar'
  | 'graph'
  | 'dashboard';

export type ViewSource = 'notes' | 'memos' | 'timeline' | 'custom';

export const VIEW_LAYOUTS: readonly ViewLayout[] = [
  'list',
  'board',
  'table',
  'calendar',
  'graph',
  'dashboard',
];

export const VIEW_SOURCES: readonly ViewSource[] = [
  'notes',
  'memos',
  'timeline',
  'custom',
];

export const VIEW_QUERY_FIELDS = [
  'id',
  'type',
  'title',
  'displayTitle',
  'content',
  'color',
  'pinned',
  'archived',
  'folderId',
  'createdAt',
  'updatedAt',
  'deletedAt',
  'commitCount',
  'branchCount',
  'labelNames',
  'labelIds',
] as const;

export type ViewQueryField = (typeof VIEW_QUERY_FIELDS)[number];

export const VIEW_QUERY_OPS = [
  'eq',
  'neq',
  'in',
  'contains',
  'gt',
  'lt',
  'between',
] as const;

export type ViewQueryOp = (typeof VIEW_QUERY_OPS)[number];

export const VIEW_SORT_FIELDS = [
  'title',
  'displayTitle',
  'createdAt',
  'updatedAt',
  'commitCount',
  'branchCount',
] as const;

export const VIEW_GROUP_FIELDS = [
  'folderId',
  'type',
  'color',
  'pinned',
] as const;

export const VIEW_ACTION_IDS = ['pin', 'archive', 'delete'] as const;
export type ViewActionId = (typeof VIEW_ACTION_IDS)[number];

export function isViewActionId(value: string): value is ViewActionId {
  return (VIEW_ACTION_IDS as readonly string[]).includes(value);
}

export interface QueryNode {
  and?: QueryNode[];
  or?: QueryNode[];
  field?: string;
  op?: ViewQueryOp;
  value?: unknown;
}

export interface QueryDSL {
  filter?: QueryNode;
  sort?: { field: string; direction: 'asc' | 'desc' }[];
  groupBy?: string;
  limit?: number;
}

export interface ViewSlots {
  toolbar?: string;
  item?: string;
  empty?: string;
  detail?: string;
  sidebar?: string;
}

export interface ViewDefinition {
  id: string;
  label: string;
  icon?: string;
  source: ViewSource;
  query?: QueryDSL;
  layout: ViewLayout;
  slots?: ViewSlots;
  actions?: string[];
}

export interface ViewExtension extends ExtensionManifest {
  type: 'view';
  views?: ViewDefinition[];
}

const MAX_FILTER_DEPTH = 8;
const MAX_FILTER_NODES = 64;

export function isViewQueryField(value: string): value is ViewQueryField {
  return (VIEW_QUERY_FIELDS as readonly string[]).includes(value);
}

export function isViewQueryOp(value: string): value is ViewQueryOp {
  return (VIEW_QUERY_OPS as readonly string[]).includes(value);
}

/**
 * Validates the read-only query DSL without executing it. The same rules are
 * used at install time and at runtime, so a persisted pack cannot smuggle in a
 * field or operator the evaluator does not know.
 */
export function validateViewQuery(query?: QueryDSL): string[] {
  if (!query) return [];
  const errors: string[] = [];
  let nodes = 0;

  const visit = (node: QueryNode, depth: number): void => {
    nodes += 1;
    if (depth > MAX_FILTER_DEPTH) {
      errors.push('query.filter is nested too deeply.');
      return;
    }
    if (nodes > MAX_FILTER_NODES) {
      errors.push('query.filter contains too many nodes.');
      return;
    }

    if (node.and !== undefined || node.or !== undefined) {
      const branches = node.and ?? node.or ?? [];
      if (!Array.isArray(branches) || branches.length === 0) {
        errors.push('query.filter groups must contain at least one node.');
        return;
      }
      if (branches.length > 16) {
        errors.push('query.filter groups are limited to 16 nodes.');
        return;
      }
      if (node.field !== undefined || node.op !== undefined) {
        errors.push('query.filter cannot combine a group with field/op.');
      }
      for (const branch of branches) visit(branch, depth + 1);
      return;
    }

    if (typeof node.field !== 'string' || !isViewQueryField(node.field)) {
      errors.push(`unknown query field: ${String(node.field)}.`);
      return;
    }
    if (typeof node.op !== 'string' || !isViewQueryOp(node.op)) {
      errors.push(`unknown query operator: ${String(node.op)}.`);
      return;
    }

    if (node.op === 'in') {
      if (
        !Array.isArray(node.value) ||
        node.value.length === 0 ||
        node.value.length > 50
      ) {
        errors.push('query operator "in" requires 1–50 values.');
      }
    } else if (node.op === 'between') {
      if (!Array.isArray(node.value) || node.value.length !== 2) {
        errors.push('query operator "between" requires two values.');
      }
    } else if (
      node.value !== null &&
      typeof node.value !== 'string' &&
      typeof node.value !== 'number' &&
      typeof node.value !== 'boolean'
    ) {
      errors.push('query comparison values must be string, number, or boolean.');
    }
  };

  if (query.filter) visit(query.filter, 0);

  if (query.sort) {
    if (!Array.isArray(query.sort) || query.sort.length > 4) {
      errors.push('query.sort is limited to 4 fields.');
    } else {
      for (const entry of query.sort) {
        if (!(VIEW_SORT_FIELDS as readonly string[]).includes(entry.field)) {
          errors.push(`unknown sort field: ${String(entry.field)}.`);
        }
        if (entry.direction !== 'asc' && entry.direction !== 'desc') {
          errors.push(`unknown sort direction: ${String(entry.direction)}.`);
        }
      }
    }
  }

  if (
    query.groupBy !== undefined &&
    !(VIEW_GROUP_FIELDS as readonly string[]).includes(query.groupBy)
  ) {
    errors.push(`unknown group field: ${String(query.groupBy)}.`);
  }

  if (query.limit !== undefined) {
    if (
      !Number.isInteger(query.limit) ||
      query.limit < 1 ||
      query.limit > 500
    ) {
      errors.push('query.limit must be an integer between 1 and 500.');
    }
  }

  return errors;
}
