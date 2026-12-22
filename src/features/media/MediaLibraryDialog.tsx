import React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/utils';
import { MediaLibraryFooter } from './mediaLibrary/MediaLibraryFooter';
import { MediaLibraryGrid } from './mediaLibrary/MediaLibraryGrid';
import { MediaLibraryHeader } from './mediaLibrary/MediaLibraryHeader';
import {
  useMediaLibrary,
  type MediaLibraryDialogProps,
} from './mediaLibrary/useMediaLibrary';

export type { MediaLibraryDialogProps };

export const MediaLibraryDialog: React.FC<MediaLibraryDialogProps> = (props) => {
  const library = useMediaLibrary(props);
  const { draggingAsset, onClose } = library;

  const node = (
    <div
      className={cn(
        'fixed inset-0 z-[90] flex items-center justify-center bg-[var(--color-overlay)] p-4 backdrop-blur-[2px]',
        draggingAsset && 'pointer-events-none',
      )}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="媒体库"
        data-testid="media-library"
        className={cn(
          'pointer-events-auto flex max-h-[84vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl transition-opacity',
          draggingAsset && 'pointer-events-none opacity-75',
        )}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <MediaLibraryHeader library={library} />
        <MediaLibraryGrid library={library} />
        <MediaLibraryFooter library={library} />
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
};
