import React from 'react';
import {
  NodeViewWrapper,
  type ReactNodeViewProps,
} from '@tiptap/react';
import { Image as ImageIcon, RefreshCw, Trash2 } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { ContentDirectiveView } from '../../../../extensions/packs/content/DirectiveRenderer';
import { getContentDirective } from '../../../../extensions/packs/content/store';
import { decodeDirectiveAttrs } from '../../../../lib/markdownDirectives';
import { DirectiveMedia } from '../../DirectiveMedia';
import { AssetImage } from '../../AssetImage';
import { assetDisplayName } from '../../../../lib/mediaInsertion';
import { isTauriRuntime } from '../../../../lib/runtimeEngine';
import { openMediaLibrary } from '../../../../features/media/mediaLibrary';
import { DirectiveInspectorIfEditable } from './directiveBlockContext';
import { TableOfContentsView } from './TableOfContentsView';

export const DirectiveLeafView: React.FC<ReactNodeViewProps> = ({
  node,
  selected,
  updateAttributes,
  editor,
  deleteNode,
}) => {
  const name = String(node.attrs.name || '');
  const attrs = decodeDirectiveAttrs(String(node.attrs.attrs || '{}'));
  const packDefinition = getContentDirective(name);

  const pickCover = () => {
    if (!isTauriRuntime()) {
      const url = window.prompt('粘贴封面图片 URL');
      const trimmed = url?.trim();
      if (trimmed) {
        updateAttributes({
          attrs: JSON.stringify({ ...attrs, src: trimmed, alt: '文档封面' }),
        });
      }
      return;
    }
    openMediaLibrary(editor, {
      mode: 'insert',
      onPick: (asset) =>
        updateAttributes({
          attrs: JSON.stringify({
            ...attrs,
            src: asset.relativePath,
            alt: assetDisplayName(asset),
          }),
        }),
    });
  };

  if (name === 'toc') {
    const depth = attrs.depth === '3' ? 3 : 2;
    return (
      <NodeViewWrapper
        className={cn('md-toc-node', selected && 'ring-1 ring-[var(--color-accent)]')}
        data-md-leaf={name}
        data-md-attrs={String(node.attrs.attrs || '{}')}
        contentEditable={false}
      >
        <TableOfContentsView
          editor={editor}
          title={attrs.title || '目录'}
          depth={depth}
          attrs={attrs}
          updateAttributes={updateAttributes}
        />
      </NodeViewWrapper>
    );
  }

  if (name === 'cover') {
    const src = String(attrs.src || '');
    return (
      <NodeViewWrapper
        className={cn(
          'md-cover md-cover-node group',
          selected && 'ring-1 ring-[var(--color-accent)]',
        )}
        data-md-leaf={name}
        data-md-attrs={String(node.attrs.attrs || '{}')}
        data-md-selected={selected ? 'true' : undefined}
        contentEditable={false}
      >
        {src ? (
          <>
            <AssetImage
              src={src}
              alt={attrs.alt || '文档封面'}
              title={attrs.title}
              className="md-cover-image"
              zoom="dblclick"
            />
            {editor.isEditable ? (
              <div className="md-cover-toolbar">
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={pickCover}
                  className="md-cover-tool"
                  aria-label="更换封面"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  更换
                </button>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => deleteNode()}
                  className="md-cover-tool"
                  aria-label="移除封面"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  移除
                </button>
              </div>
            ) : null}
          </>
        ) : (
          <div className="md-cover-empty">
            <ImageIcon className="h-5 w-5" />
            <span>还没有文档封面</span>
            {editor.isEditable ? (
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={pickCover}
                className="md-cover-tool"
              >
                选择封面
              </button>
            ) : null}
          </div>
        )}
      </NodeViewWrapper>
    );
  }

  if (packDefinition) {
    return (
      <NodeViewWrapper
        className={cn('relative', selected && 'ring-1 ring-[var(--color-accent)]')}
        data-md-leaf={name}
        data-md-attrs={String(node.attrs.attrs || '{}')}
        contentEditable={false}
      >
        <ContentDirectiveView definition={packDefinition} attrs={attrs} />
      </NodeViewWrapper>
    );
  }

  if (name === 'audio' || name === 'video') {
    return (
      <NodeViewWrapper
        className={cn('md-embed', `md-${name}`, 'relative', selected && 'ring-1 ring-[var(--color-accent)]')}
        data-md-leaf={name}
        data-md-attrs={String(node.attrs.attrs || '{}')}
        contentEditable={false}
      >
        <DirectiveInspectorIfEditable editable={editor.isEditable}
          className="absolute right-2 top-2 z-10"
          name={name}
          attrs={attrs}
          onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
        />
        <DirectiveMedia kind={name} attrs={attrs} />
      </NodeViewWrapper>
    );
  }

  if (name === 'progress') {
    const rawValue = Number.parseInt(attrs.value ?? '0', 10);
    const value = Number.isFinite(rawValue) ? Math.min(100, Math.max(0, rawValue)) : 0;
    const label = attrs.label || '进度';
    return (
      <NodeViewWrapper
        className={cn('md-progress', 'relative', selected && 'ring-1 ring-[var(--color-accent)]')}
        data-md-leaf={name}
        data-md-attrs={String(node.attrs.attrs || '{}')}
        contentEditable={false}
      >
        <DirectiveInspectorIfEditable editable={editor.isEditable}
          className="absolute right-2 top-2 z-10"
          name={name}
          attrs={attrs}
          onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
        />
        <div className="md-progress-label">
          <span>{label}</span>
          <span className="tabular-nums">{value}%</span>
        </div>
        <div className="md-progress-track">
          <div className="md-progress-fill" style={{ width: `${value}%` }} />
        </div>
      </NodeViewWrapper>
    );
  }

  return (
    <NodeViewWrapper
      className={cn('md-unknown-directive', selected && 'ring-1 ring-[var(--color-accent)]')}
      data-md-leaf={name}
      data-md-attrs={String(node.attrs.attrs || '{}')}
      contentEditable={false}
    >
      <div className="md-unknown-directive-title">未识别扩展块 · {name || 'unknown'}</div>
    </NodeViewWrapper>
  );
};
