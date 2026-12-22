import type { MentionOption } from '../FloatingCommandMenus';
import type { WorkspaceMentionSnapshot } from '../mentionStore';
import { formatDateOffset, type TriggerState } from './richEditorTriggers';

export function buildMentionItems(
  trigger: TriggerState | null,
  mentionData: WorkspaceMentionSnapshot
): MentionOption[] {
  if (trigger?.mode !== 'mention') return [];
  const q = trigger.query.trim().toLowerCase();
  const out: MentionOption[] = [];

  const matchedDocs = mentionData.notes
    .filter(
      (n) =>
        !q ||
        n.displayTitle.toLowerCase().includes(q) ||
        n.title.toLowerCase().includes(q)
    )
    .slice(0, 8);
  for (const doc of matchedDocs) {
    out.push({
      id: `doc:${doc.id}`,
      group: '引用文档',
      label: doc.displayTitle,
      subtitle: doc.type === 'memo' ? '小记' : '笔记 · 点击可跳转打开',
      kind: doc.type,
      value: doc.id,
    });
  }

  const dates: MentionOption[] = [
    { id: 'date:today', group: '快捷日期', label: '今天', subtitle: formatDateOffset(0), kind: 'date', value: formatDateOffset(0) },
    { id: 'date:tomorrow', group: '快捷日期', label: '明天', subtitle: formatDateOffset(1), kind: 'date', value: formatDateOffset(1) },
    { id: 'date:yesterday', group: '快捷日期', label: '昨天', subtitle: formatDateOffset(-1), kind: 'date', value: formatDateOffset(-1) },
  ];
  for (const d of dates) {
    if (!q || d.label.includes(q) || d.value.includes(q) || 'today date 日期'.includes(q)) {
      out.push(d);
    }
  }

  const matchedLabels = mentionData.labels
    .filter((lb) => !q || lb.name.toLowerCase().includes(q))
    .slice(0, 6);
  for (const lb of matchedLabels) {
    out.push({
      id: `label:${lb.id}`,
      group: '标签',
      label: `#${lb.name}`,
      subtitle: '插入标签文本',
      kind: 'label',
      value: lb.name,
    });
  }

  return out;
}
