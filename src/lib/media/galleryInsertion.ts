import type { Editor } from '@tiptap/react';
import type { GalleryImage } from './mediaAssets';

/**
 * Append images to the end of an existing gallery directive. The caller must
 * pass the position returned by the gallery NodeView's `getPos`.
 */
export function appendGalleryImages(
  editor: Editor,
  galleryPos: number,
  images: GalleryImage[],
): boolean {
  if (images.length === 0) return false;
  const gallery = editor.state.doc.nodeAt(galleryPos);
  if (
    !gallery ||
    gallery.type.name !== 'folioDirectiveBlock' ||
    gallery.attrs.name !== 'gallery'
  ) {
    return false;
  }
  const insertAt = galleryPos + gallery.nodeSize - 1;
  editor
    .chain()
    .focus()
    .insertContentAt(
      insertAt,
      images.map((image) => ({
        type: 'paragraph',
        content: [
          {
            type: 'image',
            attrs: { src: image.src, alt: image.alt || '' },
          },
        ],
      })),
    )
    .run();
  return true;
}

export function insertGallery(
  editor: Editor,
  images: GalleryImage[],
  options: {
    columns?: number;
    title?: string;
    fit?: 'cover' | 'contain';
    ratio?: 'square' | 'landscape' | 'portrait';
    layout?: 'grid' | 'justified';
  } = {}
): void {
  if (images.length === 0) return;
  const attrs = {
    columns: String(options.columns ?? 3),
    ...(options.title ? { title: options.title } : {}),
    ...(options.fit === 'contain' ? { fit: 'contain' } : {}),
    ...(options.ratio && options.ratio !== 'square'
      ? { ratio: options.ratio }
      : {}),
    ...(options.layout === 'justified' ? { layout: 'justified' } : {}),
  };
  editor
    .chain()
    .focus()
    .insertContent([
      {
        type: 'folioDirectiveBlock',
        attrs: { name: 'gallery', attrs: JSON.stringify(attrs) },
        content: images.map((image) => ({
          type: 'paragraph',
          content: [
            {
              type: 'image',
              attrs: { src: image.src, alt: image.alt || '' },
            },
          ],
        })),
      },
      { type: 'paragraph' },
    ])
    .run();
}
