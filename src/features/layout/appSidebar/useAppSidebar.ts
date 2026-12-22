import { useAuthEntitlements } from '../../../hooks/useAuthEntitlements';
import { useThemeMode } from '../../../hooks/usePrefs';

export function useAppSidebar(activeTab: string) {
  const { isDark, toggleQuick } = useThemeMode();
  const { entitlements, openUpgradeModal } = useAuthEntitlements();
  const isViewingDoc = activeTab.startsWith('doc:');

  return {
    isDark,
    toggleQuick,
    entitlements,
    openUpgradeModal,
    isViewingDoc,
  };
}

export type AppSidebarState = ReturnType<typeof useAppSidebar>;
