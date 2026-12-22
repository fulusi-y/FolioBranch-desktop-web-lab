import React, { useEffect, useRef } from 'react';
import { NodeViewContent, NodeViewWrapper } from '@tiptap/react';
import { ChevronDown, ChevronUp, Images, Plus } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { appendGalleryImages } from '../../../../lib/mediaInsertion';
import { isTauriRuntime } from '../../../../lib/runtimeEngine';
import { openMediaLibrary } from '../../../../features/media/mediaLibrary';
import { watchJustifiedGallery } from '../../../../lib/justifiedGallery';
import { DirectiveInspectorIfEditable, type DirectiveBlockCtx } from './directiveBlockContext';

export const GalleryBlockView: React.FC<DirectiveBlockCtx> = ({
  node,
  name,
  attrs,
  selected,
  editable,
  updateAttributes,
  editor,
  getPos,
}) => {
  const galleryRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (name !== 'gallery' || attrs.layout !== 'justified') return;
    let stop: (() => void) | null = null;
    let frame = 0;
    let attempts = 0;
    const connect = () => {
      const grid = galleryRef.current?.querySelector<HTMLElement>(
        '.md-gallery-grid',
      );
      if (!grid && attempts < 30) {
        attempts += 1;
        frame = requestAnimationFrame(connect);
        return;
      }
      if (grid) stop = watchJustifiedGallery(grid);
    };
    connect();
    return () => {
      cancelAnimationFrame(frame);
      stop?.();
    };
  }, [name, attrs.layout, node]);
  const columns = attrs.columns || '3';
  const fit = attrs.fit === 'contain' ? 'contain' : 'cover';
  const ratio =
    attrs.ratio === 'landscape'
      ? '4 / 3'
      : attrs.ratio === 'portrait'
        ? '4 / 5'
        : '1 / 1';
  const layout = attrs.layout === 'justified' ? 'justified' : 'grid';
  const collapsed = attrs.collapsed === 'true';
  let count = 0;
  node.descendants((child) => {
    if (child.type.name === 'image') count += 1;
  });
  return (
    <NodeViewWrapper
      className={cn('md-gallery', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-directive={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
    >
      <div className="md-gallery-heading" contentEditable={false}>
        <Images className="h-3.5 w-3.5" />
        <span className="flex-1 truncate">{attrs.title || '图片网格'}</span>
        <span className="md-gallery-count">{count} 张</span>
        {isTauriRuntime() && editable ? (
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              let position: number | undefined;
              try {
                const current = getPos();
                if (typeof current === 'number') position = current;
              } catch {
                // The gallery may disappear while the picker is open.
              }
              if (position === undefined) return;
              const galleryPosition = position;
              openMediaLibrary(editor, {
                mode: 'insert',
                multiple: true,
                onPick: (asset) =>
                  appendGalleryImages(editor, galleryPosition, [
                    {
                      src: asset.relativePath,
                      alt: asset.originalName || asset.fileName,
                    },
                  ]),
                onPickMany: (assets) =>
                  appendGalleryImages(
                    editor,
                    galleryPosition,
                    assets.map((asset) => ({
                      src: asset.relativePath,
                      alt: asset.originalName || asset.fileName,
                    })),
                  ),
              });
            }}
            className="md-gallery-toggle"
            aria-label="添加图片"
            title="添加图片"
          >
            <Plus className="h-3.5 w-3.5" />
            添加
          </button>
        ) : null}
        {editable ? (
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              const next = { ...attrs };
              if (collapsed) delete next.collapsed;
              else next.collapsed = 'true';
              updateAttributes({ attrs: JSON.stringify(next) });
            }}
            className="md-gallery-toggle md-gallery-toggle-icon"
            aria-label={collapsed ? '阅读时展开' : '阅读时折叠'}
            title={collapsed ? '阅读时展开' : '阅读时折叠'}
          >
            {collapsed ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5" />
            )}
          </button>
        ) : null}
        <DirectiveInspectorIfEditable editable={editable}
          name={name}
          attrs={attrs}
          onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
        />
      </div>
      <div ref={galleryRef} className="md-gallery-layout">
        <NodeViewContent
          className="md-gallery-grid"
          data-layout={layout}
          style={
            {
              '--md-gallery-cols': columns,
              '--md-gallery-fit': fit,
              '--md-gallery-ratio': ratio,
            } as React.CSSProperties
          }
        />
      </div>
      {collapsed ? (
        <div className="md-gallery-hint" contentEditable={false}>
          阅读与导出时折叠为摘要；编辑时保持展开以便调整顺序。
        </div>
      ) : null}
    </NodeViewWrapper>
  );
};
