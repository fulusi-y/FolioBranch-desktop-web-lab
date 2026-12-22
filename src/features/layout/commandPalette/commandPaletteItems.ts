import { FileText, Hash, StickyNote, Zap } from 'lucide-react';
import { toast } from 'sonner';
import {
  timeAgo,
  type LabelDTO,
  type NoteListItemDTO,
} from '../../../lib/gitkeep';
import { listCommands, runCommand } from '../../../lib/commands';
import { buildBuiltinPaletteActions } from './commandPaletteBuiltinActions';
import {
  buildDocumentExcerpt,
  parsePaletteTokens,
  scoreActionMatch,
  scoreDocumentMatch,
  scoreLabelMatch,
} from './commandPaletteSearch';
import type {
  CommandPaletteItemsContext,
  PaletteGroup,
  PaletteItem,
  PaletteScope,
} from './commandPaletteTypes';

const EMPTY_RECENT_LIMIT = 6;
const QUERY_SECTION_LIMIT = 6;
const SCOPE_LIMIT = 12;

interface RankedDoc {
  doc: NoteListItemDTO;
  score: number;
}

function updatedTime(doc: NoteListItemDTO): number {
  return new Date(doc.updatedAt).getTime();
}

function docItem(
  doc: NoteListItemDTO,
  group: PaletteGroup,
  tokens: string[],
  onOpen: (doc: NoteListItemDTO) => void,
): PaletteItem {
  const meta = [doc.type === 'memo' ? '小记' : '笔记'];
  if (doc.archived) meta.push('已归档');
  if (doc.headHash) meta.push(doc.headHash);
  meta.push(timeAgo(doc.updatedAt));
  return {
    id: `doc-${doc.id}`,
    group,
    label: doc.displayTitle || (doc.type === 'memo' ? '空白小记' : '未命名笔记'),
    sublabel: meta.join(' · '),
    excerpt: tokens.length > 0 ? buildDocumentExcerpt(doc.content, tokens) : undefined,
    icon: doc.type === 'memo' ? StickyNote : FileText,
    onSelect: () => onOpen(doc),
  };
}

function labelItem(
  label: LabelDTO,
  group: PaletteGroup,
  onOpen: (label: LabelDTO) => void,
): PaletteItem {
  const counts = [
    label.docCount ? `${label.docCount} 篇笔记` : '',
    label.memoCount ? `${label.memoCount} 条小记` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  return {
    id: `label-${label.id}`,
    group,
    label: `#${label.name}`,
    sublabel: counts || '暂无关联文档',
    icon: Hash,
    onSelect: () => onOpen(label),
  };
}

function buildActions(ctx: CommandPaletteItemsContext): PaletteItem[] {
  const builtin = buildBuiltinPaletteActions(ctx).map<PaletteItem>((action) => ({
    ...action,
    group: '操作与命令',
  }));
  const registered = listCommands()
    .filter((command) => !command.when || command.when())
    .map<PaletteItem>((command) => ({
      id: command.id,
      group: '操作与命令',
      label: command.title,
      sublabel: [command.description, command.keys].filter(Boolean).join(' · ') || undefined,
      icon: command.icon ?? Zap,
      onSelect: () => {
        ctx.onClose();
        void runCommand(command.id).catch(() => toast.error('命令执行失败'));
      },
    }));
  return [...builtin, ...registered];
}

function docLimit(scope: PaletteScope): number {
  return scope === 'all' ? QUERY_SECTION_LIMIT : SCOPE_LIMIT;
}

export function buildCommandPaletteItems(ctx: CommandPaletteItemsContext): PaletteItem[] {
  const {
    query,
    scope,
    notes,
    archivedNotes,
    labels,
    onClose,
    onOpenNote,
    onOpenMemo,
    onOpenLabelFilter,
  } = ctx;
  const tokens = parsePaletteTokens(query);
  const hasQuery = tokens.length > 0;
  const docs = [...notes, ...archivedNotes];
  const actions = buildActions(ctx);
  const items: PaletteItem[] = [];
  const openDoc = (doc: NoteListItemDTO) => {
    onClose();
    if (doc.type === 'memo') onOpenMemo(doc);
    else onOpenNote(doc.id);
  };
  const openLabel = (label: LabelDTO) => {
    onClose();
    onOpenLabelFilter(label);
  };

  const includeNotes = scope === 'all' || scope === 'notes';
  const includeMemos = scope === 'all' || scope === 'memos';
  const includeLabels = scope === 'all' || scope === 'labels';
  const includeActions = scope === 'all' || scope === 'commands';

  if (!hasQuery) {
    if (includeNotes || includeMemos) {
      const recent = docs
        .filter((doc) => (doc.type === 'note' ? includeNotes : includeMemos))
        .sort((a, b) => updatedTime(b) - updatedTime(a))
        .slice(0, scope === 'all' ? EMPTY_RECENT_LIMIT : SCOPE_LIMIT);
      items.push(...recent.map((doc) => docItem(doc, '最近文档', [], openDoc)));
    }
    if (scope === 'labels') {
      const recentLabels = [...labels]
        .sort(
          (a, b) =>
            (b.noteCount ?? 0) - (a.noteCount ?? 0) ||
            a.name.localeCompare(b.name, 'zh-CN'),
        )
        .slice(0, SCOPE_LIMIT);
      items.push(...recentLabels.map((label) => labelItem(label, '标签', openLabel)));
    }
    if (includeActions) {
      const list = scope === 'all' ? actions.slice(0, 5) : actions;
      items.push(...list);
    }
    return items;
  }

  const rankedDocs = docs
    .map<RankedDoc>((doc) => ({ doc, score: scoreDocumentMatch(doc, tokens) ?? -1 }))
    .filter((entry) => entry.score >= 0)
    .sort((a, b) => b.score - a.score || updatedTime(b.doc) - updatedTime(a.doc));

  if (includeNotes) {
    items.push(
      ...rankedDocs
        .filter((entry) => entry.doc.type === 'note')
        .slice(0, docLimit(scope))
        .map((entry) => docItem(entry.doc, '笔记', tokens, openDoc)),
    );
  }
  if (includeMemos) {
    items.push(
      ...rankedDocs
        .filter((entry) => entry.doc.type === 'memo')
        .slice(0, docLimit(scope))
        .map((entry) => docItem(entry.doc, '小记', tokens, openDoc)),
    );
  }
  if (includeLabels) {
    const rankedLabels = labels
      .map((label) => ({ label, score: scoreLabelMatch(label, tokens) }))
      .filter((entry): entry is { label: LabelDTO; score: number } => entry.score !== null)
      .sort(
        (a, b) =>
          b.score - a.score ||
          (b.label.noteCount ?? 0) - (a.label.noteCount ?? 0) ||
          a.label.name.localeCompare(b.label.name, 'zh-CN'),
      )
      .slice(0, scope === 'all' ? QUERY_SECTION_LIMIT : SCOPE_LIMIT);
    items.push(...rankedLabels.map((entry) => labelItem(entry.label, '标签', openLabel)));
  }
  if (includeActions) {
    const rankedActions = actions
      .map((action, index) => ({
        action,
        index,
        score: scoreActionMatch(action.label, action.sublabel, tokens),
      }))
      .filter(
        (entry): entry is { action: PaletteItem; index: number; score: number } =>
          entry.score !== null,
      )
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .slice(0, scope === 'commands' ? SCOPE_LIMIT : QUERY_SECTION_LIMIT);
    items.push(...rankedActions.map((entry) => entry.action));
  }
  return items;
}
