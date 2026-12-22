import { useEffect, useRef, useState } from 'react';
import type { NotePopoverKind } from './noteWorkspaceTypes';

export function useNotePopover() {
  const [openPopover, setOpenPopover] = useState<NotePopoverKind>('none');
  const popoverRootRef = useRef<HTMLDivElement | null>(null);

  // Close popovers on outside click / Esc
  useEffect(() => {
    if (openPopover === 'none') return;
    const onDown = (e: MouseEvent) => {
      if (
        popoverRootRef.current &&
        !popoverRootRef.current.contains(e.target as Node) &&
        openPopover !== 'info'
      ) {
        setOpenPopover('none');
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPopover('none');
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [openPopover]);

  return { openPopover, setOpenPopover, popoverRootRef };
}
