import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import { Mic } from 'lucide-react';
import { toast } from 'sonner';
import { registerCommand } from '../../lib/commands';
import {
  getActiveEditorTarget,
  subscribeEditorTarget,
  type EditorTarget,
} from '../../lib/editorTargets';
import { useDictation, type DictationController } from './useDictation';

const SpeechContext = createContext<DictationController | null>(null);

/**
 * One speech controller for the whole app.
 *
 * The editor only registers an active insertion target; it does not own a
 * microphone state machine per editor instance.
 */
export const SpeechProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const transcriptTargetRef = useRef<EditorTarget | null>(null);
  const controller = useDictation({
    onTranscribing: () => {
      transcriptTargetRef.current = getActiveEditorTarget();
    },
    onTranscript: (transcript) => {
      const target = transcriptTargetRef.current;
      transcriptTargetRef.current = null;
      const active = getActiveEditorTarget();
      if (target && active?.id === target.id) target.insertText(transcript.text);
      else toast.info('编辑器已切换，本次转写未插入。');
    },
    onEmpty: () => {
      transcriptTargetRef.current = null;
      toast.info('未识别到语音，请再试一次。');
    },
    onError: (error) => toast.error(error.message),
    onWarning: (message) => toast.warning(message),
  });

  const controllerRef = useRef(controller);
  controllerRef.current = controller;

  // Switching notes unmounts the old editor and mounts another. Never let a
  // recording keep running across that boundary: the transcript could land in
  // the wrong note.
  const lastTargetIdRef = useRef<string | null>(null);
  useEffect(() => {
    return subscribeEditorTarget((target) => {
      const previous = lastTargetIdRef.current;
      const next = target?.id ?? null;
      lastTargetIdRef.current = next;
      if (!previous || next === previous) return;
      if (controllerRef.current.phase === 'recording') {
        void controllerRef.current.cancel();
        toast.info('编辑器已切换，录音已取消。');
      }
    });
  }, []);

  const executeToggle = useCallback(async () => {
    const current = controllerRef.current;
    if (!current.model?.downloaded) {
      toast.info('请先在设置 → 写作与编辑 → 语音输入选择并下载模型。');
      return;
    }
    if (current.phase === 'recording') await current.stop();
    else await current.toggle();
  }, []);

  useEffect(() => {
    return registerCommand({
      id: 'speech.toggle',
      title: '语音输入',
      description: '在光标处开始或停止语音听写',
      keys: 'Ctrl+Shift+M',
      icon: Mic,
      when: () => controllerRef.current.available && getActiveEditorTarget() !== null,
      run: executeToggle,
    });
  }, [executeToggle]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing) return;
      const target = getActiveEditorTarget();
      if (!target?.isFocused()) return;

      if (
        (event.ctrlKey || event.metaKey) &&
        event.shiftKey &&
        event.key.toLowerCase() === 'm'
      ) {
        event.preventDefault();
        void executeToggle();
        return;
      }
      if (event.key === 'Escape' && controllerRef.current.phase === 'recording') {
        event.preventDefault();
        void controllerRef.current.cancel();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [executeToggle]);

  return <SpeechContext.Provider value={controller}>{children}</SpeechContext.Provider>;
};

export function useSpeechController(): DictationController {
  const controller = useContext(SpeechContext);
  if (!controller) {
    throw new Error('useSpeechController must be used inside <SpeechProvider>');
  }
  return controller;
}
