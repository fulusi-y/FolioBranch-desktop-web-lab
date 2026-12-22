import type {
  DictationController,
  UseDictationOptions,
} from './dictationTypes';
import { useDictationModelActions } from './useDictationModelActions';
import { useDictationSessionActions } from './useDictationSessionActions';
import { useDictationState } from './useDictationState';

export type { DictationController, UseDictationOptions } from './dictationTypes';

export function useDictation(options: UseDictationOptions = {}): DictationController {
  const state = useDictationState(options);
  const modelActions = useDictationModelActions(state);
  const sessionActions = useDictationSessionActions(state);

  return {
    phase: state.phase,
    models: state.models,
    model: state.model,
    accelerator: state.accelerator,
    preflight: state.preflight,
    downloading: state.downloading,
    busy: state.busy,
    available: state.available,
    refreshPreflight: modelActions.refreshPreflight,
    selectModel: modelActions.selectModel,
    setAccelerator: modelActions.setAccelerator,
    refreshAccelerator: modelActions.refreshAccelerator,
    download: modelActions.download,
    deleteModel: modelActions.deleteModel,
    cancelDownload: modelActions.cancelDownload,
    start: sessionActions.start,
    stop: sessionActions.stop,
    cancel: sessionActions.cancel,
    toggle: sessionActions.toggle,
  };
}
