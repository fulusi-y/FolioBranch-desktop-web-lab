import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { useAssetResolution } from '../../hooks/useAssetUrl';
import { cn } from '../../lib/utils';
import { ImageLightbox } from './ImageLightbox';

type AssetImageProps = Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src?: string;
  /**
   * `click` opens the lightbox in read previews; `dblclick` keeps a single
   * click available for selecting the image inside the WYSIWYG editor.
   */
  zoom?: 'click' | 'dblclick';
};

/** Native `<img>` with workspace asset resolution, fallback and lightbox. */
export const AssetImage: React.FC<AssetImageProps> = ({
  src,
  alt,
  title,
  zoom,
  className,
  onClick,
  onDoubleClick,
  onKeyDown,
  onError,
  ...props
}) => {
  const { url, resolving } = useAssetResolution(src);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setFailed(false);
    setOpen(false);
  }, [url]);

  if (!src) return null;

  const label = alt?.trim() || '图片';
  if (failed) {
    return (
      <span className="md-image-fallback" role="img" aria-label={`${label}无法加载`}>
        <ImageOff className="h-4 w-4 shrink-0" />
        <span className="min-w-0">
          <span className="block truncate">{label}无法加载</span>
          <code className="block truncate">{src}</code>
        </span>
      </span>
    );
  }

  const zoomable = Boolean(zoom && url);
  const openPreview = (event: React.SyntheticEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setOpen(true);
  };

  return (
    <>
      <img
        {...props}
        src={url || undefined}
        alt={alt || ''}
        title={
          title ||
          (zoomable
            ? zoom === 'dblclick'
              ? '双击查看大图'
              : '点击查看大图'
            : undefined)
        }
        draggable={false}
        loading="lazy"
        className={cn(className, zoomable && 'md-zoomable')}
        tabIndex={zoomable ? 0 : undefined}
        role={zoomable ? 'button' : undefined}
        aria-busy={resolving || undefined}
        aria-label={
          zoomable
            ? `${label}，${zoom === 'dblclick' ? '双击' : '点击'}查看大图`
            : undefined
        }
        onClick={(event) => {
          onClick?.(event);
          if (zoomable && zoom === 'click') openPreview(event);
        }}
        onDoubleClick={(event) => {
          onDoubleClick?.(event);
          if (zoomable && zoom === 'dblclick') openPreview(event);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (zoomable && (event.key === 'Enter' || event.key === ' ')) openPreview(event);
        }}
        onError={(event) => {
          onError?.(event);
          if (!resolving) setFailed(true);
        }}
      />
      {open ? <ImageLightbox src={url} alt={alt} onClose={() => setOpen(false)} /> : null}
    </>
  );
};
