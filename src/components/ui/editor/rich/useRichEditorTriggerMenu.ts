import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { Editor } from '@tiptap/react';
import {
  getContentRuntimeVersion,
  subscribeContentRuntime,
  type ContentTemplateRecord,
} from '../../../../extensions/packs/content/store';
import { buildNoteRefHref, getWorkspaceMentions, subscribeWorkspaceMentions } from '../mentionStore';
import {
  defaultInsertIndex,
  filterInsertCommands,
  insertTemplateMarkdown,
  MORE_TEMPLATES_ID,
  type InsertCommand,
  type InsertCommandContext,
} from '../insertCommands';
import type { MentionOption } from '../FloatingCommandMenus';
import { loadInsertRecents, rememberInsertCommand } from '../../../../lib/insertRecents';
import type { TriggerState } from './richEditorTriggers';
import { buildMentionItems } from './richEditorMentions';
import type { UseRichEditorTriggerMenuOptions } from './richEditorTriggerMenuTypes';
import { useRichEditorOverlaySync } from './useRichEditorOverlaySync';

export function useRichEditorTriggerMenu({
  compact,
  recipe,
  editableRef,
  editorRef,
  wrapperRef,
  setBubbleRect,
  setGutterTop,
  setTemplatePickerOpen,
}: UseRichEditorTriggerMenuOptions) {
  const contentRuntimeVersion = useSyncExternalStore(
    subscribeContentRuntime,
    getContentRuntimeVersion,
    getContentRuntimeVersion
  );

  const [trigger, setTrigger] = useState<TriggerState | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [insertRecents, setInsertRecents] = useState<string[]>(() => loadInsertRecents());
  const [inTable, setInTable] = useState(false);
  const [inCodeBlock, setInCodeBlock] = useState(false);
  const [mentionData, setMentionData] = useState(() => getWorkspaceMentions());
  const [pendingTemplate, setPendingTemplate] = useState<{
    template: ContentTemplateRecord;
    editor: Editor;
  } | null>(null);

  const triggerRef = useRef<TriggerState | null>(null);
  const slashItemsRef = useRef<InsertCommand[]>([]);
  const mentionItemsRef = useRef<MentionOption[]>([]);
  const selectedIndexRef = useRef(0);

  useLayoutEffect(() => {
    return subscribeWorkspaceMentions(() => setMentionData(getWorkspaceMentions()));
  }, []);

  const handleTemplateRequest = useCallback(
    (template: ContentTemplateRecord, editor: Editor) => {
      setPendingTemplate({ template, editor });
    },
    []
  );

  const handleTemplatePick = useCallback(
    (template: ContentTemplateRecord) => {
      setTemplatePickerOpen(false);
      const ed = editorRef.current;
      if (!ed) return;
      if (template.variables.length > 0) {
        setPendingTemplate({ template, editor: ed });
        return;
      }
      insertTemplateMarkdown(ed, template);
    },
    [editorRef, setTemplatePickerOpen]
  );

  const insertContext = useMemo<InsertCommandContext>(
    () => ({
      compact,
      inTable,
      inCodeBlock,
    }),
    [compact, inTable, inCodeBlock]
  );

  const slashItems = useMemo(
    () =>
      trigger?.mode === 'slash'
        ? filterInsertCommands(trigger.query, insertContext, {
            onTemplate: handleTemplateRequest,
            recents: insertRecents,
            quick: trigger.variant === 'quick',
            capture: trigger.variant === 'capture',
            recipe,
          })
        : [],
    [
      trigger,
      insertContext,
      insertRecents,
      contentRuntimeVersion,
      handleTemplateRequest,
      recipe,
    ]
  );

  useLayoutEffect(() => {
    if (!trigger || trigger.mode !== 'slash') return;
    const nextIndex =
      trigger.variant === 'quick' ||
      trigger.variant === 'capture' ||
      trigger.query.trim()
        ? 0
        : defaultInsertIndex(slashItems, insertRecents);
    setSelectedIndex(nextIndex);
  }, [
    trigger?.mode,
    trigger?.variant,
    trigger?.query,
    trigger?.from,
    slashItems,
    insertRecents,
  ]);

  const mentionItems = useMemo<MentionOption[]>(
    () => buildMentionItems(trigger, mentionData),
    [trigger, mentionData]
  );

  triggerRef.current = trigger;
  slashItemsRef.current = slashItems;
  mentionItemsRef.current = mentionItems;
  selectedIndexRef.current = selectedIndex;

  const executeSlashCommand = useCallback(
    (item: InsertCommand) => {
      const ed = editorRef.current;
      const cur = triggerRef.current;
      if (!ed) return;
      if (cur && cur.to > cur.from) {
        ed.chain().focus().deleteRange({ from: cur.from, to: cur.to }).run();
      } else {
        ed.chain().focus().run();
      }
      if (item.id === MORE_TEMPLATES_ID) {
        setTrigger(null);
        setSelectedIndex(0);
        setTemplatePickerOpen(true);
        return;
      }
      item.action(ed);
      rememberInsertCommand(item.id);
      setInsertRecents(loadInsertRecents());
      setTrigger(null);
      setSelectedIndex(0);
    },
    [editorRef, setTemplatePickerOpen]
  );

  const executeMention = useCallback(
    (item: MentionOption) => {
      const ed = editorRef.current;
      const cur = triggerRef.current;
      if (!ed) return;
      const chain = ed.chain().focus();
      if (cur && cur.to > cur.from) {
        chain.deleteRange({ from: cur.from, to: cur.to });
      }
      if (item.kind === 'note' || item.kind === 'memo') {
        chain
          .insertContent([
            {
              type: 'text',
              text: `@${item.label}`,
              marks: [{ type: 'link', attrs: { href: buildNoteRefHref(item.value) } }],
            },
            { type: 'text', text: ' ' },
          ])
          .run();
      } else if (item.kind === 'label') {
        chain.insertContent(`#${item.value} `).run();
      } else {
        chain.insertContent(`${item.value} `).run();
      }
      setTrigger(null);
      setSelectedIndex(0);
    },
    [editorRef]
  );

  const syncFloatingOverlays = useRichEditorOverlaySync({
    compact,
    editableRef,
    wrapperRef,
    triggerRef,
    setTrigger,
    setBubbleRect,
    setGutterTop,
    setInTable,
    setInCodeBlock,
    setInsertRecents,
    setSelectedIndex,
  });

  return {
    trigger,
    setTrigger,
    selectedIndex,
    setSelectedIndex,
    insertRecents,
    setInsertRecents,
    inTable,
    setInTable,
    inCodeBlock,
    setInCodeBlock,
    slashItems,
    mentionItems,
    triggerRef,
    slashItemsRef,
    mentionItemsRef,
    selectedIndexRef,
    executeSlashCommand,
    executeMention,
    syncFloatingOverlays,
    pendingTemplate,
    setPendingTemplate,
    handleTemplatePick,
  };
}
