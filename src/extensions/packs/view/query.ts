import type { NoteListItemDTO } from '../../../lib/gitkeep';
import {
  isViewQueryField,
  type QueryNode,
  type ViewDefinition,
} from '../../contracts/view';

function fieldValue(note: NoteListItemDTO, field: string): unknown {
  switch (field) {
    case 'id':
      return note.id;
    case 'type':
      return note.type;
    case 'title':
      return note.title;
    case 'displayTitle':
      return note.displayTitle;
    case 'content':
      return note.content;
    case 'color':
      return note.color;
    case 'pinned':
      return note.pinned;
    case 'archived':
      return note.archived;
    case 'folderId':
      return note.folderId;
    case 'createdAt':
      return note.createdAt;
    case 'updatedAt':
      return note.updatedAt;
    case 'deletedAt':
      return note.deletedAt;
    case 'commitCount':
      return note.commitCount;
    case 'branchCount':
      return note.branchCount;
    case 'labelNames':
      return note.labels.map((label) => label.name);
    case 'labelIds':
      return note.labels.map((label) => label.id);
    default:
      return undefined;
  }
}

function primitiveEquals(left: unknown, right: unknown): boolean {
  if (typeof left === 'boolean' || typeof right === 'boolean') {
    return Boolean(left) === Boolean(right);
  }
  if (typeof left === 'number' || typeof right === 'number') {
    return Number(left) === Number(right);
  }
  return String(left ?? '') === String(right ?? '');
}

function comparePrimitive(left: unknown, right: unknown): number {
  if (typeof left === 'number' || typeof right === 'number') {
    const a = Number(left);
    const b = Number(right);
    return a === b ? 0 : a < b ? -1 : 1;
  }
  const a = String(left ?? '');
  const b = String(right ?? '');
  return a === b ? 0 : a < b ? -1 : 1;
}

function includesValue(
  actual: unknown,
  expected: unknown,
): boolean {
  if (Array.isArray(actual)) {
    return actual.some((entry) => primitiveEquals(entry, expected));
  }
  return String(actual ?? '')
    .toLowerCase()
    .includes(String(expected ?? '').toLowerCase());
}

function matchesNode(note: NoteListItemDTO, node: QueryNode): boolean {
  if (node.and) return node.and.every((child) => matchesNode(note, child));
  if (node.or) return node.or.some((child) => matchesNode(note, child));
  if (!node.field || !node.op || !isViewQueryField(node.field)) return false;

  const actual = fieldValue(note, node.field);
  switch (node.op) {
    case 'eq':
      return primitiveEquals(actual, node.value);
    case 'neq':
      return !primitiveEquals(actual, node.value);
    case 'in':
      return (
        Array.isArray(node.value) &&
        node.value.some((entry) =>
          Array.isArray(actual)
            ? actual.some((item) => primitiveEquals(item, entry))
            : primitiveEquals(actual, entry),
        )
      );
    case 'contains':
      return includesValue(actual, node.value);
    case 'gt':
      return comparePrimitive(actual, node.value) > 0;
    case 'lt':
      return comparePrimitive(actual, node.value) < 0;
    case 'between':
      return (
        Array.isArray(node.value) &&
        node.value.length === 2 &&
        comparePrimitive(actual, node.value[0]) >= 0 &&
        comparePrimitive(actual, node.value[1]) <= 0
      );
    default:
      return false;
  }
}

/**
 * Applies a view's read-only filter and sort. The caller applies UI narrowing
 * (folder/search) and the view limit afterwards so a limit never hides an
 * explicitly selected folder or search result.
 */
export function filterAndSortNotes(
  definition: ViewDefinition,
  notes: NoteListItemDTO[],
): NoteListItemDTO[] {
  const query = definition.query;
  if (!query) return notes;

  let result = query.filter
    ? notes.filter((note) => matchesNode(note, query.filter as QueryNode))
    : notes;

  if (query.sort && query.sort.length > 0) {
    result = [...result].sort((left, right) => {
      for (const entry of query.sort ?? []) {
        const compared = comparePrimitive(
          fieldValue(left, entry.field),
          fieldValue(right, entry.field),
        );
        if (compared !== 0) {
          return entry.direction === 'asc' ? compared : -compared;
        }
      }
      return 0;
    });
  }

  return result;
}

export function noteViewLimit(definition: ViewDefinition): number {
  const limit = definition.query?.limit;
  if (!Number.isInteger(limit) || !limit || limit < 1) return 200;
  return Math.min(limit, 500);
}

export function noteGroupValue(
  note: NoteListItemDTO,
  groupBy: string,
): string {
  switch (groupBy) {
    case 'folderId':
      return note.folderId ?? '__root__';
    case 'type':
      return note.type;
    case 'color':
      return note.color;
    case 'pinned':
      return note.pinned ? 'pinned' : 'other';
    default:
      return 'other';
  }
}

export function queryFieldLabel(field: string): string {
  const labels: Record<string, string> = {
    displayTitle: '标题',
    updatedAt: '更新时间',
    createdAt: '创建时间',
    commitCount: '提交数',
    branchCount: '分支数',
  };
  return labels[field] ?? field;
}
