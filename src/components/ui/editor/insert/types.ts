import type { Editor } from '@tiptap/react';
import type { LucideIcon } from 'lucide-react';
import type { ContentTemplateRecord } from '../../../../extensions/packs/content/store';

export type InsertCommandGroup =
  | '推荐'
  | '基础'
  | '列表'
  | '媒体与表格'
  | '高级块'
  | '公式与脚注'
  | '模板';

export interface InsertCommandContext {
  compact: boolean;
  inTable: boolean;
  inCodeBlock: boolean;
}

export interface InsertCommand {
  id: string;
  group: InsertCommandGroup;
  label: string;
  desc: string;
  keywords: string[];
  icon: LucideIcon;
  action: (editor: Editor) => void;
  /** Markdown syntax hint, e.g. `#` or `- [ ]`. Not a keyboard hotkey. */
  syntax?: string;
  /** Higher weight sorts earlier inside its group. */
  weight?: number;
  /** Last-resort visibility guard; prefer context rules in filterInsertCommands. */
  when?: (context: InsertCommandContext) => boolean;
}

export interface InsertCommandOptions {
  onTemplate?: (template: ContentTemplateRecord, editor: Editor) => void;
  recents?: string[];
  quick?: boolean;
  /** When true, use the flat memo capture menu (searchable, no recents/templates). */
  capture?: boolean;
  /** Document recipe key; its recommended blocks are surfaced first. */
  recipe?: string | null;
}
