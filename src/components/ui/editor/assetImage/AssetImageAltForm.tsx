import React from 'react';
import { cn } from '../../../../lib/utils';
import type { AssetImageEditingState } from './useAssetImageEditing';

interface AssetImageAltFormProps {
  image: AssetImageEditingState;
}

export const AssetImageAltForm: React.FC<AssetImageAltFormProps> = ({ image }) => {
  const {
    isTableImage,
    captionEditing,
    altDraft,
    captionDraft,
    creditDraft,
    setAltDraft,
    setCaptionDraft,
    setCreditDraft,
    setAltEditing,
    setCaptionEditing,
    commitAlt,
    commitCaption,
  } = image;

  return (
<span
  className={cn(
    isTableImage ? 'md-image-cell-tools' : 'md-image-toolbar',
    'md-image-alt-form'
  )}
  contentEditable={false}
  onMouseDown={(event) => event.stopPropagation()}
>
  <input
    autoFocus
    value={captionEditing ? captionDraft : altDraft}
    onChange={(event) =>
      captionEditing
        ? setCaptionDraft(event.target.value)
        : setAltDraft(event.target.value)
    }
    onKeyDown={(event) => {
      event.stopPropagation();
      if (event.key === 'Enter') {
        event.preventDefault();
        if (captionEditing) commitCaption();
        else commitAlt();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        setAltEditing(false);
        setCaptionEditing(false);
      }
    }}
    className="md-image-alt-input"
    placeholder={captionEditing ? '图片图注' : '图片说明'}
    aria-label={captionEditing ? '图片图注' : '图片替代文字'}
  />
  {captionEditing ? (
    <input
      value={creditDraft}
      onChange={(event) => setCreditDraft(event.target.value)}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === 'Enter') {
          event.preventDefault();
          commitCaption();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          setCaptionEditing(false);
        }
      }}
      className="md-image-alt-input"
      placeholder="来源（可选）"
      aria-label="图片来源"
    />
  ) : null}
  <button
    type="button"
    onClick={captionEditing ? commitCaption : commitAlt}
    className="md-image-tool"
  >
    保存
  </button>
  <button
    type="button"
    onClick={() => {
      setAltEditing(false);
      setCaptionEditing(false);
    }}
    className="md-image-tool"
  >
    取消
  </button>
</span>
  );
};
