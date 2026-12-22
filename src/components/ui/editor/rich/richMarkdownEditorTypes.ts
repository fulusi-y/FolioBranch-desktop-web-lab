import type { RichMarkdownEditorProps } from './richEditorTriggers';

export type RichMarkdownEditorHookProps = Pick<
  RichMarkdownEditorProps,
  | 'value'
  | 'onChange'
  | 'placeholder'
  | 'compact'
  | 'onFocusChange'
  | 'onSubmitRequest'
  | 'autoFocus'
  | 'editable'
  | 'recipe'
>;
