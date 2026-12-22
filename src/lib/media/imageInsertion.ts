import type { Editor } from '@tiptap/react';

function selectionInTable(editor: Editor): boolean {
  const { $from } = editor.state.selection;
  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const name = $from.node(depth).type.name;
    if (name === 'tableCell' || name === 'tableHeader') return true;
  }
  return false;
}

/**
 * Insert one image reference at the current context.
 *
 * - table cell → inline image (the cell context renders it as a thumbnail);
 * - empty paragraph → standalone figure;
 * - paragraph with text → a dedicated figure paragraph after the current block,
 *   so a normal photo never becomes a giant inline glyph in the sentence.
 *
 * Inline images remain valid when authored directly in Markdown; normal upload
 * defaults to a figure because the asset dimensions are not known yet.
 */
export function insertImageReference(editor: Editor, src: string, alt: string): void {
  if (!src) return;
  const { $from } = editor.state.selection;
  if (selectionInTable(editor)) {
    editor
      .chain()
      .focus()
      .insertContent({ type: 'image', attrs: { src, alt } })
      .run();
    return;
  }

  const paragraph = $from.parent;
  const isEmptyParagraph =
    $from.depth >= 1 &&
    paragraph.type.name === 'paragraph' &&
    paragraph.content.size === 0;
  if (isEmptyParagraph) {
    editor
      .chain()
      .focus()
      .insertContent({ type: 'image', attrs: { src, alt } })
      .run();
    return;
  }

  const insertAt = $from.depth > 0 ? $from.after($from.depth) : $from.pos;
  editor
    .chain()
    .focus()
    .insertContentAt(insertAt, {
      type: 'paragraph',
      content: [{ type: 'image', attrs: { src, alt } }],
    })
    .run();
}

/**
 * Replace every image node that points at `from` inside the open editor in
 * one undoable transaction. Used by the media library's "replace all" action;
 * persisted notes are rewritten by the Rust engine separately.
 */
export function replaceImageReferences(
  editor: Editor,
  from: string,
  to: string,
  currentPos?: number,
  currentAlt?: string,
): number {
  if (!from || from === to) return 0;
  const { tr } = editor.state;
  let count = 0;
  editor.state.doc.descendants((node, pos) => {
    if (node.type.name !== 'image' || node.attrs.src !== from) return;
    const attrs: Record<string, unknown> = { ...node.attrs, src: to };
    if (currentPos === pos && currentAlt) attrs.alt = currentAlt;
    tr.setNodeMarkup(pos, undefined, attrs);
    count += 1;
  });
  if (count > 0) editor.view.dispatch(tr);
  return count;
}

/**
 * Set the document cover. The Markdown representation is a single top-level
 * `::cover` leaf; an existing cover is replaced instead of duplicated.
 */
export function setDocumentCover(
  editor: Editor,
  src: string,
  alt = '',
): boolean {
  if (!src) return false;
  let coverPos: number | null = null;
  editor.state.doc.descendants((node, pos) => {
    if (
      coverPos === null &&
      node.type.name === 'folioDirectiveLeaf' &&
      node.attrs.name === 'cover'
    ) {
      coverPos = pos;
    }
  });
  const attrs = JSON.stringify(alt ? { src, alt } : { src });
  if (coverPos !== null) {
    const existing = editor.state.doc.nodeAt(coverPos);
    if (!existing) return false;
    editor.view.dispatch(
      editor.state.tr.setNodeMarkup(coverPos, undefined, {
        ...existing.attrs,
        attrs,
      }),
    );
    editor.chain().focus().setNodeSelection(coverPos).run();
    return true;
  }
  editor
    .chain()
    .focus()
    .insertContentAt(0, {
      type: 'folioDirectiveLeaf',
      attrs: { name: 'cover', attrs },
    })
    .run();
  return true;
}
