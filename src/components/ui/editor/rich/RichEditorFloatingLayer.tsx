import React from 'react';
import type { Editor } from '@tiptap/react';
import {
  listContentTemplates,
  type ContentTemplateRecord,
} from '../../../../extensions/packs/content/store';
import { insertTemplateMarkdown, type InsertCommand } from '../insertCommands';
import {
  FloatingMentionMenu,
  FloatingSlashMenu,
  type MentionOption,
} from '../FloatingCommandMenus';
import { FloatingBubbleMenu } from '../FloatingEditorBars';
import { TemplatePickerDialog } from '../TemplatePickerDialog';
import { TemplateVariableDialog } from '../TemplateVariableDialog';
import type { TriggerState } from './richEditorTriggers';

interface RichEditorFloatingLayerProps {
  editable: boolean;
  compact: boolean;
  editor: Editor | null;
  surfaceColor: string;
  bubbleRect: { top: number; left: number } | null;
  bubbleRef: React.RefObject<HTMLDivElement | null>;
  trigger: TriggerState | null;
  setTrigger: React.Dispatch<React.SetStateAction<TriggerState | null>>;
  slashItems: InsertCommand[];
  mentionItems: MentionOption[];
  selectedIndex: number;
  setSelectedIndex: React.Dispatch<React.SetStateAction<number>>;
  insertRecents: string[];
  popupRef: React.RefObject<HTMLDivElement | null>;
  isKeyboardNavRef: React.MutableRefObject<boolean>;
  popupBounds: DOMRect | undefined;
  executeSlashCommand: (item: InsertCommand) => void;
  executeMention: (item: MentionOption) => void;
  browseAllInsertCommands: () => void;
  templatePickerOpen: boolean;
  setTemplatePickerOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleTemplatePick: (template: ContentTemplateRecord) => void;
  pendingTemplate: {
    template: ContentTemplateRecord;
    editor: Editor;
  } | null;
  setPendingTemplate: React.Dispatch<
    React.SetStateAction<{
      template: ContentTemplateRecord;
      editor: Editor;
    } | null>
  >;
}

export const RichEditorFloatingLayer: React.FC<RichEditorFloatingLayerProps> = ({
  editable,
  compact,
  editor,
  surfaceColor,
  bubbleRect,
  bubbleRef,
  trigger,
  setTrigger,
  slashItems,
  mentionItems,
  selectedIndex,
  setSelectedIndex,
  insertRecents,
  popupRef,
  isKeyboardNavRef,
  popupBounds,
  executeSlashCommand,
  executeMention,
  browseAllInsertCommands,
  templatePickerOpen,
  setTemplatePickerOpen,
  handleTemplatePick,
  pendingTemplate,
  setPendingTemplate,
}) => (
  <>
  {/* Floating Selection Bubble Menu (Portal + Paper Tint) */}
  {editable && editor && bubbleRect ? (
    <FloatingBubbleMenu
      editor={editor}
      rect={bubbleRect}
      surfaceColor={surfaceColor}
      bubbleRef={bubbleRef}
    />
  ) : null}

  {/* Floating `/` Slash Command Palette (Portal + Paper Tint) */}
  {editable && trigger?.mode === 'slash' ? (
    <FloatingSlashMenu
      items={slashItems}
      selectedIndex={selectedIndex}
      coords={trigger.coords}
      query={trigger.query}
      variant={trigger.variant ?? 'palette'}
      compact={compact}
      bounds={popupBounds}
      recentIds={
        trigger.variant === 'quick' || trigger.query.trim() ? [] : insertRecents
      }
      onBrowseAll={
        trigger.variant === 'quick' && !compact ? browseAllInsertCommands : undefined
      }
      surfaceColor={surfaceColor}
      popupRef={popupRef}
      isKeyboardNavRef={isKeyboardNavRef}
      onHover={setSelectedIndex}
      onSelect={executeSlashCommand}
    />
  ) : null}

  {/* Floating `@` Mention & Workspace Document Reference Menu (Portal + Paper Tint) */}
  {editable && trigger?.mode === 'mention' ? (
    <FloatingMentionMenu
      items={mentionItems}
      selectedIndex={selectedIndex}
      coords={trigger.coords}
      query={trigger.query}
      surfaceColor={surfaceColor}
      popupRef={popupRef}
      isKeyboardNavRef={isKeyboardNavRef}
      onHover={setSelectedIndex}
      onSelect={executeMention}
    />
  ) : null}

  {templatePickerOpen ? (
    <TemplatePickerDialog
      templates={listContentTemplates()}
      onCancel={() => setTemplatePickerOpen(false)}
      onSelect={handleTemplatePick}
    />
  ) : null}

  {pendingTemplate ? (
    <TemplateVariableDialog
      template={pendingTemplate.template}
      onCancel={() => setPendingTemplate(null)}
      onConfirm={(values) => {
        insertTemplateMarkdown(
          pendingTemplate.editor,
          pendingTemplate.template,
          values,
        );
        setPendingTemplate(null);
        setTrigger(null);
        setSelectedIndex(0);
      }}
    />
  ) : null}
  </>
);
