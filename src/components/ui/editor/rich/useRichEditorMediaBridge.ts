import { useEffect } from 'react';
import type { Dispatch, RefObject, SetStateAction } from 'react';
import type { BlockActionsTarget } from '../BlockActionsMenu';
import {
  MEDIA_LIBRARY_EVENT,
  type MediaLibraryRequest,
} from '../../../../features/media/mediaLibrary';
import type { TriggerState } from './richEditorTriggers';

interface UseRichEditorMediaBridgeOptions {
  wrapperRef: RefObject<HTMLDivElement | null>;
  setTrigger: Dispatch<SetStateAction<TriggerState | null>>;
  setBlockActions: Dispatch<SetStateAction<BlockActionsTarget | null>>;
  setContextMenu: Dispatch<SetStateAction<{ x: number; y: number } | null>>;
  setMediaLibraryRequest: Dispatch<SetStateAction<MediaLibraryRequest | null>>;
}

export function useRichEditorMediaBridge({
  wrapperRef,
  setTrigger,
  setBlockActions,
  setContextMenu,
  setMediaLibraryRequest,
}: UseRichEditorMediaBridgeOptions) {
  useEffect(() => {
    const host = wrapperRef.current;
    if (!host) return;
    const onOpenMediaLibrary = (event: Event) => {
      const detail = (event as CustomEvent<MediaLibraryRequest>).detail;
      if (!detail) return;
      event.preventDefault();
      setTrigger(null);
      setBlockActions(null);
      setContextMenu(null);
      setMediaLibraryRequest(detail);
    };
    host.addEventListener(MEDIA_LIBRARY_EVENT, onOpenMediaLibrary as EventListener);
    return () =>
      host.removeEventListener(
        MEDIA_LIBRARY_EVENT,
        onOpenMediaLibrary as EventListener,
      );
  }, [setTrigger]);
}
