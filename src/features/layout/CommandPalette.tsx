import React from 'react';
import { CommandPaletteDialog } from './commandPalette/CommandPaletteDialog';
import { useCommandPalette } from './commandPalette/useCommandPalette';
import type { CommandPaletteProps } from './commandPalette/commandPaletteTypes';

export type { CommandPaletteProps };

export const CommandPalette: React.FC<CommandPaletteProps> = (props) => {
  const palette = useCommandPalette(props);

  if (!props.open) return null;

  return <CommandPaletteDialog palette={palette} />;
};
