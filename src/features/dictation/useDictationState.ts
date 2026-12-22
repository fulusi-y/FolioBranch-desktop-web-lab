import { useEffect, useRef, useState } from 'react';
import type { UnlistenFn } from '@tauri-apps/api/event';
import { isTauriRuntime } from '../../lib/runtimeEngine';
import {
  speechApi,
  toSpeechApiError,
  type SpeechAcceleratorStatus,
  type SpeechDownloadProgress,
  type SpeechModelStatus,
  type SpeechPhase,
  type SpeechPreflight,
} from '../../lib/speech';
import type { UseDictationOptions } from './dictationTypes';

export function useDictationState(options: UseDictationOptions = {}) {
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const [phase, setPhase] = useState<SpeechPhase>('idle');
  const [models, setModels] = useState<SpeechModelStatus[]>([]);
  const [accelerator, setAcceleratorStatus] = useState<SpeechAcceleratorStatus | null>(null);
  const [preflight, setPreflight] = useState<SpeechPreflight | null>(null);
  const [downloading, setDownloading] = useState<SpeechDownloadProgress | null>(null);
  const [busy, setBusy] = useState(false);
  const [available, setAvailable] = useState(() => isTauriRuntime());
  const model = models.find((item) => item.selected) ?? models[0] ?? null;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    if (!isTauriRuntime()) {
      setAvailable(false);
      return;
    }
    let cancelled = false;
    const fail = (error: unknown) => {
      if (cancelled) return;
      setAvailable(false);
      optionsRef.current.onError?.(toSpeechApiError(error));
    };
    void speechApi
      .listModels()
      .then((list) => {
        if (cancelled) return;
        setModels(list);
        setAvailable(true);
      })
      .catch(() => {
        // Older desktop builds expose only the single-model status command.
        void speechApi
          .modelStatus()
          .then((status) => {
            if (cancelled) return;
            setModels([
              {
                ...status,
                description: status.description ?? '',
                selected: true,
                languages: status.languages ?? [],
                capabilities: status.capabilities ?? [],
                recommended: status.recommended ?? false,
              },
            ]);
            setAvailable(true);
          })
          .catch(fail);
      });
    void speechApi
      .status()
      .then((current) => {
        if (!cancelled) setPhase(current);
      })
      .catch(() => {
        // Status is best-effort; a missing command means speech is disabled.
      });
    void speechApi
      .preflight()
      .then((result) => {
        if (!cancelled) setPreflight(result);
      })
      .catch(() => {
        // Preflight is advisory here; start() re-checks before recording.
      });
    void speechApi
      .acceleratorStatus()
      .then((status) => {
        if (!cancelled) setAcceleratorStatus(status);
      })
      .catch(() => {
        // Older builds may not expose accelerator selection.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let unlisten: UnlistenFn | null = null;
    let cancelled = false;
    void speechApi
      .onDownload((progress) => {
        if (!cancelled) setDownloading(progress);
      })
      .then((fn) => {
        if (cancelled) fn();
        else unlisten = fn;
      });
    return () => {
      cancelled = true;
      unlisten?.();
    };
  }, []);

  // Switching notes / unmounting the editor must not leave the microphone
  // running in the background.
  useEffect(() => {
    return () => {
      if (phaseRef.current === 'recording') {
        void speechApi.cancel().catch(() => undefined);
      }
    };
  }, []);

  useEffect(() => {
    const onWindowBlur = () => {
      if (phaseRef.current !== 'recording') return;
      void speechApi
        .cancel()
        .then(() => setPhase('idle'))
        .catch(() => undefined);
    };
    window.addEventListener('blur', onWindowBlur);
    return () => window.removeEventListener('blur', onWindowBlur);
  }, []);

  return {
    optionsRef,
    phase,
    setPhase,
    models,
    setModels,
    accelerator,
    setAcceleratorStatus,
    preflight,
    setPreflight,
    downloading,
    setDownloading,
    busy,
    setBusy,
    available,
    setAvailable,
    model,
    phaseRef,
  };
}

export type DictationState = ReturnType<typeof useDictationState>;
