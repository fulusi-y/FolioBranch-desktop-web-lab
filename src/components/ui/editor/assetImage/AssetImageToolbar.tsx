import React from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Maximize2,
  MessageSquareText,
  RefreshCw,
  Type,
} from 'lucide-react';
import { cn } from '../../../../lib/utils';
import type { AssetImageEditingState } from './useAssetImageEditing';

interface AssetImageToolbarProps {
  image: AssetImageEditingState;
}

export const AssetImageToolbar: React.FC<AssetImageToolbarProps> = ({ image }) => {
  const {
    isTableImage,
    isBlockImage,
    galleryContext,
    align,
    storedWidth,
    columnWidth,
    replaceImage,
    startAltEditing,
    startCaptionEditing,
    updateAndKeepSelection,
    moveInGallery,
  } = image;

  return isTableImage ? (
<span className="md-image-cell-tools" contentEditable={false}>
  <button
    type="button"
    onMouseDown={(event) => event.preventDefault()}
    onClick={replaceImage}
    className="md-image-tool inline-flex items-center gap-1"
    title="替换图片"
    aria-label="替换图片"
  >
    <RefreshCw className="h-3 w-3" />
    替换
  </button>
  <button
    type="button"
    onMouseDown={(event) => event.preventDefault()}
    onClick={startAltEditing}
    className="md-image-tool inline-flex items-center gap-1"
    title="编辑图片说明"
    aria-label="编辑图片说明"
  >
    <Type className="h-3 w-3" />
    说明
  </button>
</span>
  ) : (
<span className="md-image-toolbar" contentEditable={false}>
  {galleryContext ? (
    <>
      <button
        type="button"
        disabled={galleryContext.index === 0}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => moveInGallery(-1)}
        className="md-image-tool disabled:opacity-35"
        title="在网格中前移"
        aria-label="在网格中前移"
      >
        <ChevronLeft className="h-3 w-3" />
      </button>
      <button
        type="button"
        disabled={galleryContext.index >= galleryContext.count - 1}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => moveInGallery(1)}
        className="md-image-tool disabled:opacity-35"
        title="在网格中后移"
        aria-label="在网格中后移"
      >
        <ChevronRight className="h-3 w-3" />
      </button>
    </>
  ) : null}

  {isBlockImage ? (
    <>
      {[
        { id: 'left', label: '左对齐', Icon: AlignLeft },
        { id: 'center', label: '居中', Icon: AlignCenter },
        { id: 'right', label: '右对齐', Icon: AlignRight },
        { id: 'full', label: '通栏', Icon: Maximize2 },
        { id: 'bleed', label: '出血', Icon: Expand },
      ].map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() =>
            updateAndKeepSelection({
              align: id,
              ...(id === 'full' || id === 'bleed'
                ? { width: null, height: null }
                : {}),
            })
          }
          className={cn(
            'md-image-tool',
            align === id && 'text-[var(--color-accent)]'
          )}
          title={label}
          aria-label={label}
          aria-pressed={align === id}
        >
          <Icon className="h-3.5 w-3.5" />
        </button>
      ))}
    </>
  ) : null}

  {storedWidth && isBlockImage ? (
    <button
      type="button"
      onMouseDown={(event) => event.preventDefault()}
      onClick={() =>
        updateAndKeepSelection({
          width: null,
          height: null,
          ...(align === 'full' || align === 'bleed'
            ? { align: 'center' }
            : {}),
        })
      }
      className="md-image-tool"
    >
      原始大小
    </button>
  ) : null}
  {isBlockImage ? (
    <>
      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() =>
          updateAndKeepSelection({
            width: Math.max(120, Math.round(columnWidth * 0.5)),
            height: null,
            ...(align === 'full' || align === 'bleed'
              ? { align: 'center' }
              : {}),
          })
        }
        className="md-image-tool"
      >
        50%
      </button>
      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() =>
          updateAndKeepSelection({
            width: columnWidth,
            height: null,
            ...(align === 'full' || align === 'bleed'
              ? { align: 'center' }
              : {}),
          })
        }
        className="md-image-tool"
      >
        栏宽
      </button>
    </>
  ) : null}

  <button
    type="button"
    onMouseDown={(event) => event.preventDefault()}
    onClick={replaceImage}
    className="md-image-tool"
    title="替换图片"
    aria-label="替换图片"
  >
    <RefreshCw className="h-3.5 w-3.5" />
  </button>
  <button
    type="button"
    onMouseDown={(event) => event.preventDefault()}
    onClick={startAltEditing}
    className="md-image-tool"
    title="编辑图片说明"
    aria-label="编辑图片说明"
  >
    <Type className="h-3.5 w-3.5" />
  </button>
  {isBlockImage ? (
    <button
      type="button"
      onMouseDown={(event) => event.preventDefault()}
      onClick={startCaptionEditing}
      className="md-image-tool"
      title="编辑图注"
      aria-label="编辑图注"
    >
      <MessageSquareText className="h-3.5 w-3.5" />
    </button>
  ) : null}
</span>
  );
};
