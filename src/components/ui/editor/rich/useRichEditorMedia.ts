import { useCallback, useEffect, useState } from 'react';
import type { Editor } from '@tiptap/react';
import { getCurrentWebview } from '@tauri-apps/api/webview';
import { toast } from 'sonner';
import { api } from '../../../../lib/api';
import {
  appendGalleryImages,
  assetDisplayName,
  clipboardAssetName,
  insertGallery,
  insertImportedAsset,
} from '../../../../lib/mediaInsertion';
import type { ImportedAssetDTO } from '../../../../lib/gitkeep';
import { isTauriRuntime } from '../../../../lib/runtimeEngine';
import {
  MEDIA_ASSET_DRAG_MIME,
  readMediaAssetDragData,
  type MediaLibraryRequest,
} from '../../../../features/media/mediaLibrary';

interface UseRichEditorMediaOptions {
  editable: boolean;
  editableRef: React.RefObject<boolean>;
  editorRef: React.RefObject<Editor | null>;
  setMediaLibraryRequest: React.Dispatch<React.SetStateAction<MediaLibraryRequest | null>>;
}

export function useRichEditorMedia({
  editable,
  editableRef,
  editorRef,
  setMediaLibraryRequest,
}: UseRichEditorMediaOptions) {
  const [assetDragOver, setAssetDragOver] = useState(false);

  const importClipboardFiles = useCallback(
    async (files: File[]) => {
      const editor = editorRef.current;
      if (!editor || !editableRef.current) return;
      for (const file of files) {
        try {
          const asset = await api.importAssetBytes(file, clipboardAssetName(file));
          if (!editableRef.current) return;
          insertImportedAsset(editor, asset);
        } catch (err) {
          toast.error(err instanceof Error ? err.message : '粘贴资源失败');
          return;
        }
      }
    },
    [editableRef, editorRef]
  );

  const importDroppedPaths = useCallback(
    async (paths: string[], point?: { left: number; top: number }) => {
      const editor = editorRef.current;
      if (!editor || !editableRef.current) return;
      if (point) {
        const pos = editor.view.posAtCoords(point);
        if (pos) editor.commands.setTextSelection(pos.pos);
      }
      for (const path of paths) {
        try {
          const asset = await api.importAssetPath(path);
          if (!editableRef.current) return;
          insertImportedAsset(editor, asset);
        } catch (err) {
          toast.error(err instanceof Error ? err.message : '拖入资源失败');
        }
      }
    },
    [editableRef, editorRef]
  );

  const insertDroppedMediaAssets = useCallback(
    (assets: ImportedAssetDTO[]) => {
      const editor = editorRef.current;
      if (!editor || !editableRef.current || assets.length === 0) return;
      const images = assets.filter((asset) => asset.mimeType.startsWith('image/'));
      if (images.length === assets.length && images.length > 0) {
        const { from } = editor.state.selection;
        const $pos = editor.state.doc.resolve(from);
        for (let depth = $pos.depth; depth > 0; depth -= 1) {
          const container = $pos.node(depth);
          if (
            container.type.name === 'folioDirectiveBlock' &&
            container.attrs.name === 'gallery'
          ) {
            const appended = appendGalleryImages(
              editor,
              $pos.before(depth),
              images.map((asset) => ({
                src: asset.relativePath,
                alt: assetDisplayName(asset),
              }))
            );
            if (appended) return;
            break;
          }
        }
        if (images.length > 1 && !editor.isActive('table')) {
          insertGallery(
            editor,
            images.map((asset) => ({
              src: asset.relativePath,
              alt: assetDisplayName(asset),
            }))
          );
          return;
        }
      }
      for (const asset of assets) insertImportedAsset(editor, asset);
    },
    [editableRef, editorRef]
  );

  // Native file drops are intercepted by Tauri before HTML5 drop events fire.
  // Listen to the webview event, pick the editor under the cursor, and import
  // real workspace assets instead of trying to read blob URLs.
  useEffect(() => {
    if (!editable || !isTauriRuntime()) return;
    let disposed = false;
    let unlisten: (() => void) | null = null;

    void getCurrentWebview()
      .onDragDropEvent((event) => {
        const payload = event.payload;
        if (payload.type === 'leave') {
          setAssetDragOver(false);
          return;
        }

        const scale = window.devicePixelRatio || 1;
        const point = {
          left: payload.position.x / scale,
          top: payload.position.y / scale,
        };
        const dom = editorRef.current?.view.dom;
        const target = dom ? document.elementFromPoint(point.left, point.top) : null;
        const overEditor = !!dom && !!target && dom.contains(target);

        if (payload.type === 'enter' || payload.type === 'over') {
          setAssetDragOver(overEditor);
          return;
        }

        setAssetDragOver(false);
        if (payload.type === 'drop' && overEditor && payload.paths.length > 0) {
          void importDroppedPaths(payload.paths, point);
        }
      })
      .then((stop) => {
        if (disposed) stop();
        else unlisten = stop;
      })
      .catch(() => {
        // Drag/drop is an enhancement; never break the editor when unavailable.
      });

    return () => {
      disposed = true;
      unlisten?.();
    };
  }, [editable, editorRef, importDroppedPaths]);

  const handleMediaAssetDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    if (!editableRef.current) return;
    if (!event.dataTransfer.types.includes(MEDIA_ASSET_DRAG_MIME)) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = 'copy';
    setAssetDragOver(true);
  };

  const handleMediaAssetDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    if (!next || !event.currentTarget.contains(next)) {
      setAssetDragOver(false);
    }
  };

  const handleMediaAssetDrop = (event: React.DragEvent<HTMLDivElement>) => {
    if (!editableRef.current) return;
    const assets = readMediaAssetDragData(event.dataTransfer);
    if (assets.length === 0) return;
    event.preventDefault();
    event.stopPropagation();
    setAssetDragOver(false);
    const editor = editorRef.current;
    if (!editor) return;
    const position = editor.view.posAtCoords({
      left: event.clientX,
      top: event.clientY,
    });
    if (position) editor.commands.setTextSelection(position.pos);
    insertDroppedMediaAssets(assets);
    setMediaLibraryRequest(null);
  };

  return {
    assetDragOver,
    importClipboardFiles,
    handleMediaAssetDragOver,
    handleMediaAssetDragLeave,
    handleMediaAssetDrop,
  };
}
