import React, { useState } from 'react';
import { EditorialNoteCard } from './noteCard/EditorialNoteCard';
import { StandardNoteCard } from './noteCard/StandardNoteCard';
import type { NoteCardProps } from './noteCard/noteCardTypes';
import { NoteContextMenu } from './NoteContextMenu';

export type { NoteCardProps };

export const NoteCard: React.FC<NoteCardProps> = (props) => {
  const {
    note,
    variant = 'card',
    onOpen,
    onTogglePin,
    onToggleArchive,
    onMove,
    onPromote,
    onDelete,
  } = props;
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);

  const handleContextMenu = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setMenuPos({ x: event.clientX, y: event.clientY });
  };

  const contextMenu = menuPos ? (
    <NoteContextMenu
      note={note}
      x={menuPos.x}
      y={menuPos.y}
      onClose={() => setMenuPos(null)}
      onOpen={onOpen}
      onTogglePin={onTogglePin}
      onToggleArchive={onToggleArchive}
      onMove={onMove}
      onPromote={onPromote}
      onDelete={onDelete}
    />
  ) : null;

  if (variant === 'editorial') {
    return (
      <>
        <EditorialNoteCard {...props} variant={variant} onContextMenu={handleContextMenu} />
        {contextMenu}
      </>
    );
  }

  return (
    <>
      <StandardNoteCard {...props} variant={variant} onContextMenu={handleContextMenu} />
      {contextMenu}
    </>
  );
};
