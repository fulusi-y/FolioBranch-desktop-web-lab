import { useAuthEntitlements } from '../../../hooks/useAuthEntitlements';
import {
  useRailLabelsPref,
  useThemeMode,
} from '../../../hooks/usePrefs';
import { buildRailSpaceItems } from './activityRailModel';

export function useActivityRail({
  activeTab,
  memoCount,
  labelCount,
}: {
  activeTab: string;
  memoCount: number;
  labelCount: number;
}) {
  const { isDark, toggleQuick } = useThemeMode();
  const [showLabels] = useRailLabelsPref();
  const { entitlements } = useAuthEntitlements();
  const isNotesMode = activeTab === 'notes' || activeTab.startsWith('doc:');

  const spaceItems = buildRailSpaceItems({ memoCount, labelCount });
  const iconSize = showLabels ? 'h-[17px] w-[17px]' : 'h-[18px] w-[18px]';
  const showHoverTip = !showLabels;

  return {
    isDark,
    toggleQuick,
    showLabels,
    entitlements,
    isNotesMode,
    spaceItems,
    iconSize,
    showHoverTip,
  };
}

export type ActivityRailState = ReturnType<typeof useActivityRail>;
