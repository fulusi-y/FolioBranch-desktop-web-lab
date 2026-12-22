import { isTauriRuntime } from '../../lib/runtimeEngine';
import { registerEditorAction } from '../../registries/editorActions';
import { DictationButton } from './DictationButton';

let started = false;

/**
 * Registers speech as a host action in the editor slot.
 *
 * This module is the presentation-side seam: the editor knows only
 * "floating-actions"; it does not import speech directly.
 */
export function bootstrapDictation(): void {
  if (started) return;
  started = true;

  registerEditorAction({
    id: 'speech.dictation',
    slot: 'floating-actions',
    order: 50,
    when: (context) => context.editable && isTauriRuntime() && context.compact,
    render: (context) => <DictationButton compact={context.compact} />,
  });
}
