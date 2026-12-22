import type { Editor, ReactNodeViewProps } from '@tiptap/react';

export interface ImageGalleryContext {
  position: number;
  index: number;
  count: number;
}

export interface ImageLayoutContext {
  gallery: ImageGalleryContext | null;
  inTable: boolean;
  onlyImage: boolean;
}

export function resolveImageLayoutContext(
  editor: Editor,
  getPos: ReactNodeViewProps['getPos'],
): ImageLayoutContext {
  try {
    const position = getPos();
    if (typeof position !== 'number') {
      return { gallery: null, inTable: false, onlyImage: false };
    }
    const $pos = editor.state.doc.resolve(position);
    let gallery: ImageGalleryContext | null = null;
    let inTable = false;
    for (let depth = $pos.depth; depth > 0; depth -= 1) {
      const ancestor = $pos.node(depth);
      if (ancestor.type.name === 'tableCell' || ancestor.type.name === 'tableHeader') {
        inTable = true;
      }
      if (
        !gallery &&
        ancestor.type.name === 'folioDirectiveBlock' &&
        ancestor.attrs.name === 'gallery'
      ) {
        const paragraphDepth = depth + 1;
        gallery = {
          position,
          index: $pos.index(paragraphDepth),
          count: ancestor.childCount,
        };
      }
    }
    const parent = $pos.parent;
    const onlyImage =
      parent.type.name === 'paragraph' &&
      parent.childCount === 1 &&
      parent.firstChild?.type.name === 'image';
    return { gallery, inTable, onlyImage };
  } catch {
    return { gallery: null, inTable: false, onlyImage: false };
  }
}

export function moveImageInGallery(
  editor: Editor,
  getPos: ReactNodeViewProps['getPos'],
  direction: -1 | 1,
): void {
  const position = getPos();
  if (typeof position !== 'number') return;
  const $pos = editor.state.doc.resolve(position);
  let galleryDepth = -1;
  for (let depth = $pos.depth; depth > 0; depth -= 1) {
    const ancestor = $pos.node(depth);
    if (ancestor.type.name === 'folioDirectiveBlock' && ancestor.attrs.name === 'gallery') {
      galleryDepth = depth;
      break;
    }
  }
  if (galleryDepth < 0) return;
  const paragraphDepth = galleryDepth + 1;
  const gallery = $pos.node(galleryDepth);
  const paragraph = $pos.node(paragraphDepth);
  const currentIndex = $pos.index(paragraphDepth);
  const targetIndex = currentIndex + direction;
  if (targetIndex < 0 || targetIndex >= gallery.childCount) return;

  const galleryContentStart = $pos.before(galleryDepth) + 1;
  const paragraphPos = $pos.before(paragraphDepth);
  let targetPos = galleryContentStart;
  if (direction > 0) {
    for (let index = 0; index <= targetIndex; index += 1) {
      targetPos += gallery.child(index).nodeSize;
    }
    targetPos -= paragraph.nodeSize;
  } else {
    for (let index = 0; index < targetIndex; index += 1) {
      targetPos += gallery.child(index).nodeSize;
    }
  }
  const transaction = editor.state.tr;
  transaction.delete(paragraphPos, paragraphPos + paragraph.nodeSize);
  transaction.insert(targetPos, paragraph);
  editor.view.dispatch(transaction);
  editor.commands.focus();
}
