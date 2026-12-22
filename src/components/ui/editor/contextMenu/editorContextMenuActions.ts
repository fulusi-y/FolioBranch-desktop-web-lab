import type { Editor } from '@tiptap/react';
import {
  ArrowDownToLine,
  Bold,
  CheckSquare,
  Clipboard,
  ClipboardPaste,
  Code,
  Columns3,
  Copy,
  CopyPlus,
  FileText,
  Italic,
  Rows3,
  Scissors,
  Strikethrough,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import type { BlockTarget } from '../BlockActionsMenu';
import {
  MOD,
  copyMarkdown,
  copySelection,
  cutSelection,
  pasteFromClipboard,
  type ActionItem,
} from './editorContextMenuModel';

export interface FormatAction {
  id: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  run: () => unknown;
}

export function buildFormatActions(editor: Editor): FormatAction[] {
return [
  {
    id: 'bold',
    label: '加粗',
    icon: Bold,
    active: editor.isActive('bold'),
    run: () => editor.chain().focus().toggleBold().run(),
  },
  {
    id: 'italic',
    label: '斜体',
    icon: Italic,
    active: editor.isActive('italic'),
    run: () => editor.chain().focus().toggleItalic().run(),
  },
  {
    id: 'strike',
    label: '删除线',
    icon: Strikethrough,
    active: editor.isActive('strike'),
    run: () => editor.chain().focus().toggleStrike().run(),
  },
  {
    id: 'code',
    label: '行内代码',
    icon: Code,
    active: editor.isActive('code'),
    run: () => editor.chain().focus().toggleCode().run(),
  },
];
}

export function buildSelectionActions(editor: Editor, editable: boolean): ActionItem[] {
const selectionActions: ActionItem[] = [];
if (editable) {
  selectionActions.push({
    id: 'cut',
    label: '剪切',
    icon: Scissors,
    shortcut: `${MOD}+X`,
    onSelect: () => cutSelection(editor),
  });
}
selectionActions.push(
  {
    id: 'copy',
    label: '复制',
    icon: Copy,
    shortcut: `${MOD}+C`,
    onSelect: () => copySelection(editor),
  },
  {
    id: 'copy-markdown',
    label: '复制为 Markdown',
    icon: FileText,
    onSelect: () => void copyMarkdown(editor),
  },
);
if (editable) {
  selectionActions.push(
    {
      id: 'paste',
      label: '粘贴',
      icon: ClipboardPaste,
      shortcut: `${MOD}+V`,
      onSelect: () => void pasteFromClipboard(editor, false),
    },
    {
      id: 'paste-plain',
      label: '粘贴为纯文本',
      icon: Clipboard,
      shortcut: `${MOD}+Shift+V`,
      onSelect: () => void pasteFromClipboard(editor, true),
    },
  );
}
  return selectionActions;
}

export function buildBlockActions(
  editor: Editor,
  editable: boolean,
  blockTarget: BlockTarget | null,
): ActionItem[] {
const blockActions: ActionItem[] = [];
if (editable) {
  blockActions.push(
    {
      id: 'paste',
      label: '粘贴',
      icon: ClipboardPaste,
      shortcut: `${MOD}+V`,
      onSelect: () => void pasteFromClipboard(editor, false),
    },
    {
      id: 'paste-plain',
      label: '粘贴为纯文本',
      icon: Clipboard,
      shortcut: `${MOD}+Shift+V`,
      onSelect: () => void pasteFromClipboard(editor, true),
    },
  );
}
if (blockTarget) {
  blockActions.push({
    id: 'copy-block-markdown',
    label: '复制块为 Markdown',
    icon: FileText,
    onSelect: () => void copyMarkdown(editor, blockTarget),
  });
}
if (editable && blockTarget) {
  blockActions.push(
    {
      id: 'insert-below',
      label: '在下方插入正文',
      icon: ArrowDownToLine,
      onSelect: () => {
        const pos = blockTarget.pos + blockTarget.node.nodeSize;
        editor
          .chain()
          .focus()
          .insertContentAt(pos, { type: 'paragraph' })
          .setTextSelection(pos + 1)
          .run();
      },
    },
    {
      id: 'duplicate',
      label: '创建副本',
      icon: CopyPlus,
      onSelect: () => {
        editor
          .chain()
          .focus()
          .insertContentAt(
            blockTarget.pos + blockTarget.node.nodeSize,
            blockTarget.node.toJSON(),
          )
          .run();
      },
    },
    {
      id: 'delete',
      label: '删除块',
      icon: Trash2,
      danger: true,
      onSelect: () => {
        editor
          .chain()
          .focus()
          .deleteRange({
            from: blockTarget.pos,
            to: blockTarget.pos + blockTarget.node.nodeSize,
          })
          .run();
      },
    },
  );
}
blockActions.push({
  id: 'select-all',
  label: '全选',
  icon: CheckSquare,
  shortcut: `${MOD}+A`,
  onSelect: () => editor.chain().focus().selectAll().run(),
});
  return blockActions;
}

export function buildTableActions(
  editor: Editor,
  inTable: boolean,
  editable: boolean,
): ActionItem[] {
  return inTable && editable
  ? [
      {
        id: 'add-row',
        label: '在下方加行',
        icon: Rows3,
        onSelect: () => editor.chain().focus().addRowAfter().run(),
      },
      {
        id: 'add-column',
        label: '在右侧加列',
        icon: Columns3,
        onSelect: () => editor.chain().focus().addColumnAfter().run(),
      },
      {
        id: 'delete-row',
        label: '删除当前行',
        icon: Trash2,
        onSelect: () => editor.chain().focus().deleteRow().run(),
      },
      {
        id: 'delete-column',
        label: '删除当前列',
        icon: Trash2,
        onSelect: () => editor.chain().focus().deleteColumn().run(),
      },
      {
        id: 'delete-table',
        label: '删除表格',
        icon: Trash2,
        danger: true,
        onSelect: () => editor.chain().focus().deleteTable().run(),
      },
    ]
  : [];
}
