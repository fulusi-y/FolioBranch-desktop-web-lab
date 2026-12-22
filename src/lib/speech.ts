import { invoke } from '@tauri-apps/api/core';
import { listen, type UnlistenFn } from '@tauri-apps/api/event';
import { isTauriRuntime } from './runtimeEngine';

export type SpeechPhase = 'idle' | 'recording' | 'transcribing';

export interface SpeechModelStatus {
  id: string;
  label: string;
  description: string;
  sizeBytes: number;
  downloaded: boolean;
  selected: boolean;
  engineAvailable: boolean;
  license: string;
  licenseUrl: string;
  languages: string[];
  capabilities: string[];
  recommended: boolean;
}

export interface SpeechTranscript {
  text: string;
  language: string | null;
  durationMs: number;
}

export interface SpeechDownloadProgress {
  modelId: string;
  downloaded: number;
  total: number | null;
}

export type SpeechPreflightLevel = 'ok' | 'warn' | 'block';

export interface SpeechPreflightCheck {
  id: string;
  label: string;
  level: SpeechPreflightLevel;
  detail: string;
}

export interface SpeechPreflight {
  ok: boolean;
  checks: SpeechPreflightCheck[];
}

export type SpeechAccelerator = 'auto' | 'cpu' | 'gpu';

export interface SpeechAcceleratorStatus {
  selected: SpeechAccelerator;
  gpuAvailable: boolean;
  gpuName: string | null;
  gpuDescription: string | null;
  gpuMemoryTotal: number;
  gpuMemoryFree: number;
  probeError: string | null;
}

export class SpeechApiError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'SpeechApiError';
    this.code = code;
  }
}

export function toSpeechApiError(error: unknown): SpeechApiError {
  if (error instanceof SpeechApiError) return error;
  if (error && typeof error === 'object') {
    const record = error as Record<string, unknown>;
    if (typeof record.code === 'string' && typeof record.message === 'string') {
      return new SpeechApiError(record.code, record.message);
    }
  }
  if (typeof error === 'string') {
    return new SpeechApiError('SPEECH_UNAVAILABLE', error);
  }
  return new SpeechApiError('SPEECH_UNAVAILABLE', '语音服务暂时不可用。');
}

async function call<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  if (!isTauriRuntime()) {
    throw new SpeechApiError('SPEECH_UNAVAILABLE', '语音听写仅在桌面正式版可用。');
  }
  try {
    return await invoke<T>(command, args);
  } catch (error) {
    throw toSpeechApiError(error);
  }
}

export const speechApi = {
  modelStatus(): Promise<SpeechModelStatus> {
    return call('speech_model_status');
  },
  listModels(): Promise<SpeechModelStatus[]> {
    return call('speech_list_models');
  },
  selectModel(modelId: string): Promise<SpeechModelStatus[]> {
    return call('speech_select_model', { modelId });
  },
  acceleratorStatus(refresh = false): Promise<SpeechAcceleratorStatus> {
    return call('speech_accelerator_status', { refresh });
  },
  setAccelerator(accelerator: SpeechAccelerator): Promise<SpeechAcceleratorStatus> {
    return call('speech_set_accelerator', { accelerator });
  },
  preflight(): Promise<SpeechPreflight> {
    return call('speech_preflight');
  },
  downloadModel(modelId?: string): Promise<SpeechModelStatus> {
    return call('speech_download_model', modelId ? { modelId } : undefined);
  },
  deleteModel(modelId?: string): Promise<SpeechModelStatus> {
    return call('speech_delete_model', modelId ? { modelId } : undefined);
  },
  cancelDownload(): Promise<void> {
    return call('speech_cancel_download');
  },
  start(): Promise<SpeechPhase> {
    return call('speech_start');
  },
  stop(): Promise<SpeechTranscript> {
    return call('speech_stop');
  },
  cancel(): Promise<SpeechPhase> {
    return call('speech_cancel');
  },
  status(): Promise<SpeechPhase> {
    return call('speech_status');
  },
  async onDownload(
    listener: (progress: SpeechDownloadProgress) => void,
  ): Promise<UnlistenFn> {
    if (!isTauriRuntime()) return () => undefined;
    return listen<SpeechDownloadProgress>('speech-download', (event) => {
      listener(event.payload);
    });
  },
};

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  return `${Math.round(bytes / (1024 * 1024))} MB`;
}
