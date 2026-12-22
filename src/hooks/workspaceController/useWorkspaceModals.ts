import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import { flushAllDocuments } from '../../lib/documentFlush';
import {
  ensureRuntimeMode,
  hasEnteredSandboxSession,
  markSandboxSessionEntered,
} from '../../lib/runtimeEngine';
import { syncPrefsFromAppState } from '../usePrefs';

interface UseWorkspaceModalsOptions {
  guardSampleWorkspace: () => boolean;
}

export function useWorkspaceModals({ guardSampleWorkspace }: UseWorkspaceModalsOptions) {
  // Modals, Welcome onboarding & active memo
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [activeMemoId, setActiveMemoId] = useState<string | null>(null);
  const [quickCaptureOpen, setQuickCaptureOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  // Load persisted onboarding / UI state + resolve Web Sandbox landing once on mount
  useEffect(() => {
    let cancelled = false;
    Promise.all([ensureRuntimeMode(), api.getAppState().catch(() => null)]).then(
      ([runtimeMode, state]) => {
        if (cancelled) return;
        if (state) {
          syncPrefsFromAppState(state);
          setIsNewUser(state.isNewUser);
        }
        if (runtimeMode === 'browser-sandbox') {
          if (!hasEnteredSandboxSession()) {
            setWelcomeOpen(true);
          }
        } else if (state?.isNewUser) {
          setWelcomeOpen(true);
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const openWelcome = useCallback(() => {
    void flushAllDocuments().then((result) => {
      if (!result.ok) {
        toast.error('还有文档未保存成功，已取消打开欢迎页');
        return;
      }
      setWelcomeOpen(true);
    });
  }, []);

  const openQuickCapture = useCallback(() => {
    if (!guardSampleWorkspace()) return;
    setQuickCaptureOpen(true);
  }, [guardSampleWorkspace]);

  const closeWelcome = useCallback(() => {
    setWelcomeOpen(false);
    markSandboxSessionEntered();
    if (isNewUser) {
      setIsNewUser(false);
      api.updateAppState({ isNewUser: false }).catch(() => {});
    }
  }, [isNewUser]);

  const resetOnboarding = useCallback(async () => {
    try {
      const updated = await api.updateAppState({ isNewUser: true });
      setIsNewUser(updated.isNewUser);
      setWelcomeOpen(true);
    } catch {
      setIsNewUser(true);
      setWelcomeOpen(true);
    }
  }, []);

  return {
    welcomeOpen,
    isNewUser,
    activeMemoId,
    setActiveMemoId,
    quickCaptureOpen,
    setQuickCaptureOpen,
    commandOpen,
    setCommandOpen,
    openWelcome,
    closeWelcome,
    resetOnboarding,
    openQuickCapture,
  };
}
