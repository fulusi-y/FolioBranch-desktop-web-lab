import type { Editor } from '@tiptap/react';
import { LayoutTemplate } from 'lucide-react';
import { listContentTemplates, type ContentTemplateRecord } from '../../../extensions/packs/content/store';
import { markdownToEditorHtml } from '../../../lib/markdownCodec';
import { recommendedInsertIds } from '../../../lib/noteRecipes';
import { containerCommands } from './insert/commandsContainers';
import { layoutBlockCommands } from './insert/commandsLayoutBlocks';
import { mathCommands } from './insert/commandsMath';
import { mediaBasicCommands } from './insert/commandsMediaBasics';
import { mediaRichCommands } from './insert/commandsMediaRich';
import { textCommands } from './insert/commandsText';
import {
  CAPTURE_INSERT_IDS,
  COMPACT_ALLOWED,
  INSERT_GROUP_ORDER,
  MORE_TEMPLATES_COMMAND,
  PINYIN_ALIASES,
  QUICK_INSERT_IDS,
  TABLE_BLOCKED,
  TEMPLATE_GROUP_LIMIT,
  TEMPLATE_PREVIEW_LIMIT,
} from './insert/constants';
import { formatLocalDate, formatLocalDateTime } from './insert/helpers';
import type {
  InsertCommand,
  InsertCommandContext,
  InsertCommandOptions,
} from './insert/types';

export type {
  InsertCommand,
  InsertCommandContext,
  InsertCommandGroup,
  InsertCommandOptions,
} from './insert/types';
export {
  CAPTURE_INSERT_IDS,
  INSERT_GROUP_ORDER,
  MORE_TEMPLATES_ID,
  QUICK_INSERT_IDS,
} from './insert/constants';

export const INSERT_COMMANDS: InsertCommand[] = [
  ...textCommands,
  ...mediaBasicCommands,
  ...layoutBlockCommands,
  ...mediaRichCommands,
  ...containerCommands,
  ...mathCommands,
];

function isInsertCommandAvailable(
  command: InsertCommand,
  context: InsertCommandContext
): boolean {
  if (context.inCodeBlock) return false;
  if (context.inTable && TABLE_BLOCKED.has(command.id)) return false;
  if (
    context.compact &&
    !COMPACT_ALLOWED.has(command.id) &&
    !command.id.startsWith('template:')
  ) {
    return false;
  }
  return command.when?.(context) ?? true;
}

function sortByGroup(commands: InsertCommand[]): InsertCommand[] {
  return [...commands].sort((a, b) => {
    const groupDiff =
      INSERT_GROUP_ORDER.indexOf(a.group) - INSERT_GROUP_ORDER.indexOf(b.group);
    if (groupDiff !== 0) return groupDiff;
    return (b.weight ?? 0) - (a.weight ?? 0);
  });
}

export function matchInsertCommand(command: InsertCommand, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const label = command.label.toLowerCase();
  if (label.startsWith(q)) return 100;
  if (label.includes(q)) return 80;
  if (command.keywords.some((keyword) => keyword.toLowerCase().startsWith(q))) {
    return 70;
  }
  const pinyin = PINYIN_ALIASES[command.id] ?? [];
  if (pinyin.some((alias) => alias.startsWith(q))) return 68;
  if (command.keywords.some((keyword) => keyword.toLowerCase().includes(q))) {
    return 60;
  }
  if (pinyin.some((alias) => alias.includes(q))) return 55;
  if (command.group.toLowerCase().includes(q)) return 40;
  if (command.desc.toLowerCase().includes(q)) return 20;
  return 0;
}

export function filterInsertCommands(
  query: string,
  context: InsertCommandContext,
  options: InsertCommandOptions = {}
): InsertCommand[] {
  const available = [...INSERT_COMMANDS, ...templateCommands(options.onTemplate)].filter(
    (command) => isInsertCommandAvailable(command, context)
  );

  if (options.quick) {
    return QUICK_INSERT_IDS.map((id) =>
      available.find((command) => command.id === id)
    ).filter((command): command is InsertCommand => Boolean(command));
  }

  if (options.capture) {
    const q = query.trim().toLowerCase();
    const captureAvailable = available.filter(
      (command) => !command.id.startsWith('template:')
    );
    if (!q) {
      return CAPTURE_INSERT_IDS.map((id) =>
        captureAvailable.find((command) => command.id === id)
      ).filter((command): command is InsertCommand => Boolean(command));
    }
    return captureAvailable
      .map((command) => ({ command, score: matchInsertCommand(command, q) }))
      .filter((entry) => entry.score > 0)
      .sort(
        (a, b) =>
          b.score - a.score || (b.command.weight ?? 0) - (a.command.weight ?? 0)
      )
      .map((entry) => entry.command);
  }

  const q = query.trim().toLowerCase();
  if (!q) {
    const recommended = recommendedInsertIds(options.recipe)
      .map((id) => available.find((command) => command.id === id))
      .filter((command): command is InsertCommand => Boolean(command))
      .map((command, index) => ({
        ...command,
        group: '推荐' as const,
        weight: 1000 - index,
      }));
    const recommendedIds = new Set(recommended.map((command) => command.id));
    const recent = (options.recents ?? [])
      .map((id) => available.find((command) => command.id === id))
      .filter((command): command is InsertCommand => Boolean(command))
      .filter((command) => !recommendedIds.has(command.id));
    const recentIds = new Set(recent.map((command) => command.id));
    const rest = available.filter(
      (command) => !recentIds.has(command.id) && !recommendedIds.has(command.id)
    );
    const templates = sortByGroup(rest.filter((command) => command.group === '模板'));
    const templateTail =
      templates.length > TEMPLATE_GROUP_LIMIT
        ? [...templates.slice(0, TEMPLATE_PREVIEW_LIMIT), MORE_TEMPLATES_COMMAND]
        : templates;
    return [
      ...recommended,
      ...recent,
      ...sortByGroup(rest.filter((command) => command.group !== '模板')),
      ...templateTail,
    ];
  }

  return available
    .map((command) => ({ command, score: matchInsertCommand(command, q) }))
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || (b.command.weight ?? 0) - (a.command.weight ?? 0)
    )
    .map((entry) => entry.command);
}

export function defaultInsertIndex(
  items: InsertCommand[],
  recents: string[] = []
): number {
  for (const id of recents) {
    const index = items.findIndex((item) => item.id === id);
    if (index >= 0) return index;
  }
  const paragraphIndex = items.findIndex((item) => item.id === 'paragraph');
  return paragraphIndex >= 0 ? paragraphIndex : 0;
}

export function renderTemplateBody(
  body: string,
  values: Record<string, string> = {}
): string {
  return body
    .replace(/\{\{date\}\}/g, formatLocalDate(0))
    .replace(/\{\{datetime\}\}/g, formatLocalDateTime())
    .replace(/\{\{([a-z][a-z0-9-]*)\}\}/gi, (match, name: string) =>
      values[name] === undefined ? match : values[name]
    );
}

export function insertTemplateMarkdown(
  editor: Editor,
  template: ContentTemplateRecord,
  values: Record<string, string> = {}
): void {
  editor
    .chain()
    .focus()
    .insertContent(markdownToEditorHtml(renderTemplateBody(template.body, values)))
    .run();
}

function templateCommands(
  onTemplate?: InsertCommandOptions['onTemplate']
): InsertCommand[] {
  return listContentTemplates().map((template, index) => ({
    id: `template:${template.id}`,
    group: '模板',
    label: template.name,
    desc: template.description || '插入内容模板',
    keywords: [
      'template',
      '模板',
      template.id,
      ...template.variables.map((variable) => variable.name),
    ],
    icon: LayoutTemplate,
    weight: 50 - index,
    action: (ed) => {
      if (template.variables.length > 0 && onTemplate) {
        onTemplate(template, ed);
        return;
      }
      insertTemplateMarkdown(ed, template);
    },
  }));
}
