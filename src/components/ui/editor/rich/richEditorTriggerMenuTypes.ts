import type { Dispatch, RefObject, SetStateAction } from 'react';
import type { Editor } from '@tiptap/react';

export interface UseRichEditorTriggerMenuOptions {
  compact: boolean;
  recipe?: string | null;
  editableRef: RefObject<boolean>;
  editorRef: RefObject<Editor | null>;
  wrapperRef: RefObject<HTMLDivElement | null>;
  setBubbleRect: Dispatch<SetStateAction<{ top: number; left: number } | null>>;
  setGutterTop: Dispatch<SetStateAction<number | null>>;
  setTemplatePickerOpen: Dispatch<SetStateAction<boolean>>;
}
