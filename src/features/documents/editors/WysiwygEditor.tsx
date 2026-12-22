import React from 'react';
import { RichMarkdownEditor } from '../../../components/ui/RichMarkdownEditor';
import type { EditorProps } from './editorTypes';

/**
 * Mode 1: WYSIWYG Rich Text Editor (Tiptap / ProseMirror)
 * Renders HTML styled by the active Typora-compatible CSS theme while persisting pure Markdown.
 */
export const WysiwygEditor: React.FC<EditorProps> = ({
  content,
  onContentChange,
  onSubmitRequest,
  surfaceColor,
  readOnly = false,
  recipe,
}) => (
  <RichMarkdownEditor
    value={content}
    onChange={readOnly ? () => {} : onContentChange}
    onSubmitRequest={readOnly ? undefined : onSubmitRequest}
    surfaceColor={surfaceColor}
    editable={!readOnly}
    recipe={recipe}
  />
);
