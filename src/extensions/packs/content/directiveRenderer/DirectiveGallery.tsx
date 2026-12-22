import React from 'react';
import { Images } from 'lucide-react';
import type { DirectiveAttrs } from '../../../../lib/markdownDirectives';

interface DirectiveGalleryProps {
  name: string;
  attrs: DirectiveAttrs;
  title?: string;
  count: number;
  children?: React.ReactNode;
}

export const DirectiveGallery: React.FC<DirectiveGalleryProps> = ({
  name,
  attrs,
  title,
  count,
  children,
}) => {
  const columns = ['2', '3', '4'].includes(attrs.columns)
    ? attrs.columns
    : '3';
  const fit = attrs.fit === 'contain' ? 'contain' : 'cover';
  const ratio =
    attrs.ratio === 'landscape'
      ? '4 / 3'
      : attrs.ratio === 'portrait'
        ? '4 / 5'
        : '1 / 1';
  const grid = (
    <div
      className="md-gallery-grid"
      style={
        {
          '--md-gallery-cols': columns,
          '--md-gallery-fit': fit,
          '--md-gallery-ratio': ratio,
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
  if (attrs.collapsed === 'true') {
    return (
      <details
        className="md-gallery md-gallery-collapsed"
        data-md-pack-directive={name}
      >
        <summary onMouseDown={(event) => event.preventDefault()}>
          <Images className="h-3.5 w-3.5" />
          <span>{title || '图片网格'}</span>
          {count > 0 ? (
            <span className="md-gallery-count">{count} 张</span>
          ) : null}
        </summary>
        {grid}
      </details>
    );
  }
  return (
    <div className="md-gallery" data-md-pack-directive={name}>
      {title ? (
        <div className="md-gallery-heading">
          <Images className="h-3.5 w-3.5" />
          <span>{title}</span>
          {count > 0 ? (
            <span className="md-gallery-count">{count} 张</span>
          ) : null}
        </div>
      ) : null}
      {grid}
    </div>
  );
};
