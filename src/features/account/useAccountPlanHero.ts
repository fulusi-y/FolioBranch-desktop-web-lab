import { useState } from 'react';
import { toast } from 'sonner';
import { useAuthEntitlements } from '../../hooks/useAuthEntitlements';
import {
  deriveAccountPlanHero,
  type AccountPlanHeroProps,
} from './accountPlanHeroModel';

export function useAccountPlanHero({
  variant = 'page',
  onManageLicense,
  onCompare,
}: AccountPlanHeroProps) {
  const { entitlements, startTrial } = useAuthEntitlements();
  const [trialBusy, setTrialBusy] = useState(false);

  const derived = deriveAccountPlanHero(entitlements);
  const isDialog = variant === 'dialog';

  const handleStartTrial = async () => {
    if (trialBusy) return;
    setTrialBusy(true);
    try {
      await startTrial();
      toast.success('已开启 14 天 Pro 全功能试用');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '开启试用失败');
    } finally {
      setTrialBusy(false);
    }
  };

  return {
    ...derived,
    entitlements,
    isDialog,
    onManageLicense,
    onCompare,
    trialBusy,
    handleStartTrial,
  };
}

export type AccountPlanHeroState = ReturnType<typeof useAccountPlanHero>;
