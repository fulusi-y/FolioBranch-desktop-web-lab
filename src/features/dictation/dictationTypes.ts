import type {
  SpeechAccelerator,
  SpeechAcceleratorStatus,
  SpeechApiError,
  SpeechDownloadProgress,
  SpeechModelStatus,
  SpeechPhase,
  SpeechPreflight,
  SpeechTranscript,
} from '../../lib/speech';

export interface UseDictationOptions {
  onTranscript?: (transcript: SpeechTranscript) => void;
  onEmpty?: () => void;
  onError?: (error: SpeechApiError) => void;
  onWarning?: (message: string) => void;
  /** Called synchronously when the user stops; capture the insertion target. */
  onTranscribing?: () => void;
}

export interface DictationController {
  phase: SpeechPhase;
  models: SpeechModelStatus[];
  model: SpeechModelStatus | null;
  accelerator: SpeechAcceleratorStatus | null;
  preflight: SpeechPreflight | null;
  downloading: SpeechDownloadProgress | null;
  busy: boolean;
  available: boolean;
  refreshPreflight: () => Promise<SpeechPreflight | null>;
  selectModel: (modelId: string) => Promise<boolean>;
  setAccelerator: (accelerator: SpeechAccelerator) => Promise<boolean>;
  refreshAccelerator: () => Promise<SpeechAcceleratorStatus | null>;
  download: (modelId?: string) => Promise<SpeechModelStatus | null>;
  deleteModel: (modelId?: string) => Promise<SpeechModelStatus | null>;
  cancelDownload: () => Promise<void>;
  start: () => Promise<void>;
  stop: () => Promise<void>;
  cancel: () => Promise<void>;
  toggle: () => Promise<void>;
}
