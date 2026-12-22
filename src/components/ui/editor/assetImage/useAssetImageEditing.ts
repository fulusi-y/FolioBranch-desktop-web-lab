import { useRef, useState } from 'react';
import type { ReactNodeViewProps } from '@tiptap/react';
import { toast } from 'sonner';
import { dispatchDataChanged } from '../../../../hooks/usePrefs';
import { api } from '../../../../lib/api';
import { dispatchAssetReferencesReplaced } from '../../../../lib/assetReferenceEvents';
import {
  assetDisplayName,
  replaceImageReferences,
} from '../../../../lib/mediaInsertion';
import { isTauriRuntime } from '../../../../lib/runtimeEngine';
import { openMediaLibrary } from '../../../../features/media/mediaLibrary';
import {
  moveImageInGallery,
  resolveImageLayoutContext,
} from './assetImageModel';

export function useAssetImageEditing({
  node,
  editor,
  getPos,
  updateAttributes,
}: ReactNodeViewProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const [draftWidth, setDraftWidth] = useState<number | null>(null);
  const [resizing, setResizing] = useState(false);
  const [altEditing, setAltEditing] = useState(false);
  const [altDraft, setAltDraft] = useState('');
  const [captionEditing, setCaptionEditing] = useState(false);
  const [captionDraft, setCaptionDraft] = useState('');
  const [creditDraft, setCreditDraft] = useState('');

  const layoutContext = resolveImageLayoutContext(editor, getPos);

  const galleryContext = layoutContext.gallery;
  const isTableImage = layoutContext.inTable;
  const isBlockImage = !isTableImage && !galleryContext && layoutContext.onlyImage;
  const editable = editor.isEditable;

  const storedWidth = Number(node.attrs.width) || null;
  const width = draftWidth ?? storedWidth;
  const align = String(node.attrs.align || 'center');
  const role = isTableImage
    ? 'thumbnail'
    : galleryContext
      ? 'gallery'
      : isBlockImage
        ? 'figure'
        : 'inline';
  const currentAlt = String(node.attrs.alt || '');
  const currentCaption = String(node.attrs.caption || '');
  const currentCredit = String(node.attrs.credit || '');
  const columnWidth = Math.max(120, Math.round(editor.view.dom.clientWidth));

  const keepNodeSelected = () => {
    const position = getPos();
    if (typeof position !== 'number') return;
    requestAnimationFrame(() => {
      if (!editor.isDestroyed) {
        editor.chain().focus().setNodeSelection(position).run();
      }
    });
  };

  const commitAlt = () => {
    updateAttributes({ alt: altDraft.trim() || null });
    setAltEditing(false);
    keepNodeSelected();
  };

  const commitCaption = () => {
    updateAttributes({
      caption: captionDraft.trim() || null,
      credit: creditDraft.trim() || null,
    });
    setCaptionEditing(false);
    keepNodeSelected();
  };

  const updateAndKeepSelection = (attrs: Record<string, unknown>) => {
    updateAttributes(attrs);
    keepNodeSelected();
  };

  const startAltEditing = () => {
    setAltDraft(currentAlt);
    setAltEditing(true);
  };

  const startCaptionEditing = () => {
    setCaptionDraft(currentCaption);
    setCreditDraft(currentCredit);
    setCaptionEditing(true);
  };

  const replaceImage = () => {
    const previousSrc = String(node.attrs.src || '');
    if (isTauriRuntime()) {
      openMediaLibrary(editor, {
        mode: 'replace',
        onPick: (asset, options) => {
          const nextSrc = asset.relativePath;
          const nextAlt = assetDisplayName(asset);
          const replaceAll =
            options?.replaceAll &&
            (previousSrc.startsWith('assets/') ||
              previousSrc.startsWith('./assets/'));
          if (!replaceAll) {
            updateAndKeepSelection({ src: nextSrc, alt: nextAlt });
            return;
          }
          void (async () => {
            try {
              const result = await api.replaceAssetReferences(
                previousSrc,
                nextSrc,
              );
              let position: number | undefined;
              try {
                const currentPosition = getPos();
                if (typeof currentPosition === 'number') {
                  position = currentPosition;
                }
              } catch {
                // The node may have been removed while the rewrite was in flight.
              }
              replaceImageReferences(
                editor,
                previousSrc,
                nextSrc,
                position,
                nextAlt,
              );
              dispatchAssetReferencesReplaced({
                from: previousSrc,
                to: nextSrc,
              });
              dispatchDataChanged();
              keepNodeSelected();
              toast.success(
                result.updatedNotes > 0
                  ? `已替换 ${result.updatedNotes} 篇笔记中的 ${result.updatedReferences} 处引用`
                  : '已替换当前文档中的引用',
                {
                  description:
                    result.historyReferences > 0
                      ? `历史版本仍有 ${result.historyReferences} 处引用，不会被改写。`
                      : undefined,
                },
              );
            } catch (err) {
              toast.error(
                err instanceof Error ? err.message : '替换资源引用失败',
              );
            }
          })();
        },
      });
      return;
    }
    const url = window.prompt('粘贴图片 URL');
    const trimmed = url?.trim();
    if (trimmed) {
      updateAndKeepSelection({ src: trimmed, alt: currentAlt || trimmed });
    }
  };

  const startResize = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (!isBlockImage) return;
    event.preventDefault();
    event.stopPropagation();
    const image = wrapperRef.current?.querySelector('img');
    if (!image) return;
    const startX = event.clientX;
    const startWidth = image.getBoundingClientRect().width;
    const maxWidth = editor.view.dom.clientWidth;
    let latest = startWidth;
    setResizing(true);
    setDraftWidth(Math.round(startWidth));

    const onMove = (moveEvent: PointerEvent) => {
      latest = Math.min(maxWidth, Math.max(120, startWidth + moveEvent.clientX - startX));
      setDraftWidth(Math.round(latest));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      setResizing(false);
      setDraftWidth(null);
      updateAttributes({
        width: Math.round(latest),
        height: null,
        ...(align === 'full' || align === 'bleed' ? { align: 'center' } : {}),
      });
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const moveInGallery = (direction: -1 | 1) => {
    moveImageInGallery(editor, getPos, direction);
  };

  return {
    node,
    wrapperRef,
    draftWidth,
    resizing,
    setAltEditing,
    altEditing,
    altDraft,
    setAltDraft,
    captionEditing,
    setCaptionEditing,
    captionDraft,
    setCaptionDraft,
    creditDraft,
    setCreditDraft,
    galleryContext,
    isTableImage,
    isBlockImage,
    editable,
    storedWidth,
    width,
    align,
    role,
    currentAlt,
    currentCaption,
    currentCredit,
    columnWidth,
    commitAlt,
    commitCaption,
    updateAndKeepSelection,
    startAltEditing,
    startCaptionEditing,
    replaceImage,
    startResize,
    moveInGallery,
  };
}

export type AssetImageEditingState = ReturnType<typeof useAssetImageEditing>;
