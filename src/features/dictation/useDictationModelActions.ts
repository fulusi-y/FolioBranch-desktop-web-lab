import { useCallback } from 'react';
import {
  speechApi,
  toSpeechApiError,
  type SpeechAccelerator,
  type SpeechAcceleratorStatus,
  type SpeechModelStatus,
  type SpeechPreflight,
} from '../../lib/speech';
import type { DictationState } from './useDictationState';

export function useDictationModelActions(state: DictationState) {
  const {
    optionsRef,
    phase,
    setModels,
    model,
    setAcceleratorStatus,
    setPreflight,
    setDownloading,
    busy,
    setBusy,
  } = state;

  const download = useCallback(
    async (modelId?: string): Promise<SpeechModelStatus | null> => {
      if (busy) return null;
      const targetId = modelId ?? model?.id;
      if (!targetId) return null;
      setBusy(true);
      try {
        const status = await speechApi.downloadModel(targetId);
        setModels((previous) =>
          previous.map((item) => (item.id === status.id ? status : item)),
        );
        setDownloading(null);
        void speechApi.preflight().then(setPreflight).catch(() => undefined);
        return status;
      } catch (error) {
        const normalized = toSpeechApiError(error);
        if (normalized.code !== 'DOWNLOAD_CANCELLED') {
          optionsRef.current.onError?.(normalized);
        }
        return null;
      } finally {
        setDownloading(null);
        setBusy(false);
      }
    },
    [busy, model?.id],
  );

  const refreshPreflight = useCallback(async (): Promise<SpeechPreflight | null> => {
    try {
      const result = await speechApi.preflight();
      setPreflight(result);
      return result;
    } catch {
      return null;
    }
  }, []);

  const selectModel = useCallback(
    async (modelId: string): Promise<boolean> => {
      if (busy || phase !== 'idle') return false;
      setBusy(true);
      try {
        const list = await speechApi.selectModel(modelId);
        setModels(list);
        void speechApi.preflight().then(setPreflight).catch(() => undefined);
        return true;
      } catch (error) {
        optionsRef.current.onError?.(toSpeechApiError(error));
        return false;
      } finally {
        setBusy(false);
      }
    },
    [busy, phase],
  );

  const changeAccelerator = useCallback(
    async (next: SpeechAccelerator): Promise<boolean> => {
      if (busy || phase !== 'idle') return false;
      setBusy(true);
      try {
        const status = await speechApi.setAccelerator(next);
        setAcceleratorStatus(status);
        void speechApi.preflight().then(setPreflight).catch(() => undefined);
        return true;
      } catch (error) {
        optionsRef.current.onError?.(toSpeechApiError(error));
        return false;
      } finally {
        setBusy(false);
      }
    },
    [busy, phase],
  );

  const refreshAccelerator = useCallback(async (): Promise<SpeechAcceleratorStatus | null> => {
    try {
      const status = await speechApi.acceleratorStatus(true);
      setAcceleratorStatus(status);
      void speechApi.preflight().then(setPreflight).catch(() => undefined);
      return status;
    } catch (error) {
      optionsRef.current.onError?.(toSpeechApiError(error));
      return null;
    }
  }, []);

  const deleteModel = useCallback(
    async (modelId?: string): Promise<SpeechModelStatus | null> => {
      if (busy) return null;
      const targetId = modelId ?? model?.id;
      if (!targetId) return null;
      setBusy(true);
      try {
        const status = await speechApi.deleteModel(targetId);
        // Deleting the selected model may make Rust fall back to another
        // downloaded model; re-list so the UI's selected flag matches.
        const list = await speechApi.listModels().catch(() => null);
        if (list) {
          setModels(list);
        } else {
          setModels((previous) =>
            previous.map((item) => (item.id === status.id ? status : item)),
          );
        }
        setDownloading(null);
        void speechApi.preflight().then(setPreflight).catch(() => undefined);
        return status;
      } catch (error) {
        optionsRef.current.onError?.(toSpeechApiError(error));
        return null;
      } finally {
        setDownloading(null);
        setBusy(false);
      }
    },
    [busy, model?.id],
  );

  const cancelDownload = useCallback(async () => {
    try {
      await speechApi.cancelDownload();
      setDownloading(null);
    } catch (error) {
      optionsRef.current.onError?.(toSpeechApiError(error));
    }
  }, []);

  return {
    refreshPreflight,
    selectModel,
    setAccelerator: changeAccelerator,
    refreshAccelerator,
    download,
    deleteModel,
    cancelDownload,
  };
}

export type DictationModelActions = ReturnType<typeof useDictationModelActions>;
