import { Image } from '@tiptap/extension-image';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { AssetImageView } from './assetImage/AssetImageView';

/**
 * Standard Markdown image node with workspace asset resolution.
 * The Markdown codec still sees a normal `img` through renderHTML; width and
 * alignment are persisted through the `::image` directive only when set.
 */
export const FolioImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      align: {
        default: null,
        parseHTML: (element) =>
          element.getAttribute('data-align') || element.getAttribute('align'),
        renderHTML: (attributes) =>
          attributes.align ? { 'data-align': attributes.align } : {},
      },
      caption: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-caption'),
        renderHTML: (attributes) =>
          attributes.caption ? { 'data-caption': attributes.caption } : {},
      },
      credit: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-credit'),
        renderHTML: (attributes) =>
          attributes.credit ? { 'data-credit': attributes.credit } : {},
      },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(AssetImageView);
  },
});
