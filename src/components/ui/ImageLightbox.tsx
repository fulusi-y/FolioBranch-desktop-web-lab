import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Minimize2, X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ImageLightboxProps {
  src: string;
  alt?: string;
  onClose: () => void;
}

/**
 * Full-resolution image preview. Notes keep their images inside the text
 * column; the lightbox is the escape hatch for tall screenshots and photos.
 * The image starts fit-to-window and can be toggled to actual size with scroll.
 */
export const ImageLightbox: React.FC<ImageLightboxProps> = ({ src, alt, onClose }) => {
  const [actualSize, setActualSize] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[var(--color-overlay)] p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={alt ? `图片预览：${alt}` : '图片预览'}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="absolute right-4 top-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActualSize((value) => !value)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-lg transition-colors hover:bg-[var(--color-surface-subtle)]"
          title={actualSize ? '适应窗口' : '原始尺寸（可滚动）'}
          aria-label={actualSize ? '适应窗口' : '原始尺寸'}
        >
          {actualSize ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-lg transition-colors hover:bg-[var(--color-surface-subtle)]"
          aria-label="关闭图片预览"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <figure
        className="flex max-h-full max-w-full flex-col items-center gap-2"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div
          className={cn(
            'max-h-[84vh] max-w-[92vw] overflow-auto rounded-lg',
            !actualSize && 'flex items-center justify-center'
          )}
        >
          <img
            src={src}
            alt={alt || ''}
            draggable={false}
            onClick={() => setActualSize((value) => !value)}
            className={cn(
              'rounded-lg shadow-2xl',
              actualSize
                ? 'max-h-none max-w-none cursor-zoom-out'
                : 'max-h-[84vh] max-w-[92vw] cursor-zoom-in object-contain'
            )}
          />
        </div>
        {alt ? (
          <figcaption className="max-w-[80vw] rounded-md bg-[var(--color-surface)] px-2.5 py-1 text-center text-xs text-[var(--color-text-secondary)] shadow-sm">
            {alt}
          </figcaption>
        ) : null}
      </figure>
    </div>,
    document.body
  );
};
