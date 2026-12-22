import { useCallback } from 'react';
import {
  speechApi,
  SpeechApiError,
  toSpeechApiError,
} from '../../lib/speech';
import type { DictationState } from './useDictationState';

export function useDictationSessionActions(state: DictationState) {
  const {
    optionsRef,
    phase,
    setPhase,
    model,
    setPreflight,
    busy,
    setBusy,
  } = state;

  const start = useCallback(async () => {
    if (phase !== 'idle' || busy) return;
    setBusy(true);
    try {
      const checks = await speechApi.preflight();
      setPreflight(checks);
      const blockers = checks.checks.filter((check) => check.level === 'block');
      if (!checks.ok || blockers.length > 0) {
        throw new SpeechApiError(
          'PREFLIGHT_BLOCKED',
          `当前环境不满足语音输入条件：\n${blockers
            .map((check) => `${check.label}：${check.detail}`)
            .join('\n')}`,
        );
      }
      const warnings = checks.checks.filter((check) => check.level === 'warn');
      if (warnings.length > 0) {
        optionsRef.current.onWarning?.(
          warnings.map((check) => `${check.label}：${check.detail}`).join('\n'),
        );
      }
      setPhase(await speechApi.start());
    } catch (error) {
      optionsRef.current.onError?.(toSpeechApiError(error));
    } finally {
      setBusy(false);
    }
  }, [busy, phase]);

  const stop = useCallback(async () => {
    if (phase !== 'recording') return;
    optionsRef.current.onTranscribing?.();
    setPhase('transcribing');
    try {
      const transcript = await speechApi.stop();
      if (transcript.text.trim()) optionsRef.current.onTranscript?.(transcript);
      else optionsRef.current.onEmpty?.();
    } catch (error) {
      optionsRef.current.onError?.(toSpeechApiError(error));
    } finally {
      setPhase('idle');
    }
  }, [phase]);

  const cancel = useCallback(async () => {
    try {
      await speechApi.cancel();
      setPhase('idle');
    } catch (error) {
      const normalized = toSpeechApiError(error);
      // The backend rejects cancel while transcribing; keep the local phase in
      // sync instead of pretending the session ended.
      if (normalized.code === 'SPEECH_BUSY') return;
      optionsRef.current.onError?.(normalized);
      setPhase('idle');
    }
  }, []);

  const toggle = useCallback(async () => {
    if (phase === 'recording') {
      await stop();
      return;
    }
    if (phase !== 'idle' || !model?.downloaded) return;
    await start();
  }, [model?.downloaded, phase, start, stop]);

  return {
    start,
    stop,
    cancel,
    toggle,
  };
}

export type DictationSessionActions = ReturnType<typeof useDictationSessionActions>;
