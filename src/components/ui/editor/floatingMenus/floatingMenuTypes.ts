import type React from 'react';
import type { InsertCommand } from '../insertCommands';
import type {
  CaretPopupCoords,
  MentionOption,
  PopupBounds,
} from './popupPlacement';

export interface FloatingSlashMenuProps {
  items: InsertCommand[];
  selectedIndex: number;
  coords: CaretPopupCoords;
  query: string;
  variant?: 'palette' | 'quick' | 'capture';
  recentIds?: string[];
  surfaceColor?: string;
  compact?: boolean;
  bounds?: PopupBounds;
  popupRef: React.RefObject<HTMLDivElement | null>;
  isKeyboardNavRef: React.MutableRefObject<boolean>;
  onSelect: (item: InsertCommand) => void;
  onHover: (idx: number) => void;
  onBrowseAll?: () => void;
}

export interface FloatingMentionMenuProps {
  items: MentionOption[];
  selectedIndex: number;
  coords: CaretPopupCoords;
  query: string;
  surfaceColor?: string;
  popupRef: React.RefObject<HTMLDivElement | null>;
  isKeyboardNavRef: React.MutableRefObject<boolean>;
  onSelect: (item: MentionOption) => void;
  onHover: (idx: number) => void;
}
