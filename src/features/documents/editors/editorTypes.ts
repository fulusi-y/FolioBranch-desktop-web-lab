import type { ComponentType, ReactNode, RefObject } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { NoteType } from '../../../lib/gitkeep';

export interface EditorProps {
  noteType: NoteType;
  title: string;
  content: string;
  onContentChange: (content: string) => void;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onSubmitRequest: () => void;
  onRequestEdit?: () => void;
  splitPreview?: boolean;
  surfaceColor?: string;
  readOnly?: boolean;
  /** Document recipe key, used by the WYSIWYG insert menu. */
  recipe?: string | null;
  /** Contextual toolbar rendered inside the source editor, not fixed to the viewport. */
  toolbar?: ReactNode;
}

export interface EditorDefinition {
  id: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  noteOnly: boolean;
  component: ComponentType<EditorProps>;
}
