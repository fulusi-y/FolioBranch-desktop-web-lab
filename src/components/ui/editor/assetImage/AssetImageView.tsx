import React from 'react';
import {
  NodeViewWrapper,
  type ReactNodeViewProps,
} from '@tiptap/react';
import { cn } from '../../../../lib/utils';
import { figureNumberingOff } from '../../../../lib/figureCaption';
import { AssetImage } from '../../AssetImage';
import { AssetImageAltForm } from './AssetImageAltForm';
import { AssetImageToolbar } from './AssetImageToolbar';
import { useAssetImageEditing } from './useAssetImageEditing';

export const AssetImageView: React.FC<ReactNodeViewProps> = (props) => {
  const image = useAssetImageEditing(props);
  const { node, wrapperRef, draftWidth, resizing, editable, isBlockImage, isTableImage, width, align, role, currentAlt, currentCaption, currentCredit, startResize } = image;
  const selected = props.selected;

  return (
<NodeViewWrapper
  as="span"
  ref={wrapperRef}
  className={cn(
    'md-image-node',
    selected && 'ring-1 ring-[var(--color-accent)]',
    resizing && 'is-resizing'
  )}
  data-md-image="true"
  data-md-role={role}
  data-md-block={isBlockImage ? 'true' : undefined}
  data-md-align={isBlockImage ? align : undefined}
  data-md-selected={selected ? 'true' : undefined}
  contentEditable={false}
>
  <AssetImage
    src={String(node.attrs.src || '')}
    alt={currentAlt}
    title={String(node.attrs.title || '') || undefined}
    style={
      !isTableImage && width
        ? { width: `${width}px`, height: 'auto' }
        : undefined
    }
    zoom="dblclick"
    onMouseDown={!editable ? (event) => event.preventDefault() : undefined}
  />

  {isBlockImage && (currentCaption || currentCredit) ? (
    <span
      className="md-image-caption"
      data-md-figure-number={figureNumberingOff(currentCaption)}
    >
      {currentCaption}
      {currentCredit ? (
        <span className="md-image-credit">来源：{currentCredit}</span>
      ) : null}
    </span>
  ) : null}


      {editable && (selected || resizing) ? (
        image.altEditing || image.captionEditing ? (
          <AssetImageAltForm image={image} />
        ) : (
          <AssetImageToolbar image={image} />
        )
      ) : null}

  {editable && isBlockImage ? (
    <span
      role="button"
      tabIndex={-1}
      aria-label="拖动调整图片大小"
      title="拖动调整图片大小"
      className="md-image-resize-handle"
      onPointerDown={startResize}
    />
  ) : null}

  {draftWidth && editable && isBlockImage ? (
    <span className="md-image-size-badge">{draftWidth}px</span>
  ) : null}
</NodeViewWrapper>
  );
};
