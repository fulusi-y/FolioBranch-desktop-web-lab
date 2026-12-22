import { useMemo, useSyncExternalStore } from 'react';
import type { AppearancePack } from './contracts/packs';
import {
  getAppearancePacksVersion,
  listAppearancePacks,
  subscribeAppearancePacks,
} from './registry';

export function useAppearancePacks(): AppearancePack[] {
  const version = useSyncExternalStore(
    subscribeAppearancePacks,
    getAppearancePacksVersion,
    getAppearancePacksVersion,
  );
  return useMemo(() => listAppearancePacks(), [version]);
}
