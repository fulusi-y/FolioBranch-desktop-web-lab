import type { Editor } from '@tiptap/react';
import type { ImportedAssetDTO } from '../gitkeep';
import { insertImageReference } from './imageInsertion';
import { assetDisplayName } from './mediaAssets';

export function insertMediaDirective(
  editor: Editor,
  name: 'audio' | 'video',
  src: string
): void {
  editor
    .chain()
    .focus()
    .insertContent({
      type: 'folioDirectiveLeaf',
      attrs: {
        name,
        attrs: JSON.stringify({ src, controls: 'true' }),
      },
    })
    .run();
}

/**
 * Route one imported workspace asset to the matching editor node:
 * images use standard Markdown images; audio/video use directives.
 */
export function insertImportedAsset(editor: Editor, asset: ImportedAssetDTO): boolean {
  if (asset.mimeType.startsWith('image/')) {
    insertImageReference(editor, asset.relativePath, assetDisplayName(asset));
    return true;
  }
  if (asset.mimeType.startsWith('audio/')) {
    insertMediaDirective(editor, 'audio', asset.relativePath);
    return true;
  }
  if (asset.mimeType.startsWith('video/')) {
    insertMediaDirective(editor, 'video', asset.relativePath);
    return true;
  }
  return false;
}
