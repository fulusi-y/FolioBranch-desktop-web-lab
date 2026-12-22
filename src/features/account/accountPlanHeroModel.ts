import { formatDateTime, type EntitlementsDTO } from '../../lib/gitkeep';

export interface AccountPlanHeroProps {
  variant?: 'page' | 'dialog';
  onManageLicense?: () => void;
  onCompare?: () => void;
}

export const TRIAL_REASON_LABELS: Record<string, string> = {
  already_used: '当前机器已使用过试用。',
  already_pro: '当前已是 Pro 会员。',
};

export function deriveAccountPlanHero(entitlements: EntitlementsDTO) {
  const plan = entitlements.plan;
  const membershipTier = entitlements.membershipTier ?? '';
  const isTrialActive =
    entitlements.isPro &&
    (plan === 'trial' || plan === 'pro_trial' || membershipTier === 'pro_trial');
  const isActivePro = entitlements.isPro && !isTrialActive;
  const isFree = !entitlements.isPro && (plan === 'free' || !plan);
  const isExpired = !entitlements.isPro && plan !== 'free' && Boolean(plan);
  const isLifetime = plan === 'pro_lifetime' || membershipTier === 'pro_lifetime';
  const isMonthly = plan === 'pro_monthly' || membershipTier === 'pro_monthly';
  const isYearly = plan === 'pro_yearly' || membershipTier === 'pro_yearly';
  const isGrace = entitlements.status === 'grace';

  const trialDaysLeft = entitlements.trialEndsAt
    ? Math.max(
        0,
        Math.ceil(
          (new Date(entitlements.trialEndsAt).getTime() - Date.now()) / (24 * 60 * 60 * 1000),
        ),
      )
    : null;

  const planTitle = isTrialActive
    ? 'Pro 试用中'
    : isActivePro
      ? isLifetime
        ? 'Pro 永久会员'
        : isMonthly
          ? 'Pro 月度会员'
          : isYearly
            ? 'Pro 年度会员'
            : 'Pro 专业版'
      : isExpired
        ? entitlements.licenseLabel || 'Pro 会员已过期'
        : 'Free 版';

  const planDesc = isGrace
    ? '会员已到期，当前处于 7 天离线宽限期；续费后可继续使用 Pro。'
    : isTrialActive
      ? '14 天全功能试用中。到期后自动回到 Free，笔记与分支历史不受影响。'
      : isActivePro
        ? isLifetime
          ? '永久有效，授权绑定本机，断网也能正常验证。'
          : entitlements.expiresAt
            ? `会员有效期至 ${formatDateTime(entitlements.expiresAt)}，到期后回到 Free。`
            : '全部 Pro 能力已解锁。授权绑定本机，断网也能正常验证。'
        : isExpired
          ? '会员已过期，数据与笔记不受影响；续费或输入授权码即可恢复 Pro。'
          : '本地优先，笔记、时间线与工作台完整可用。';

  const statusLabel = isGrace
    ? '宽限中'
    : isTrialActive
      ? `剩余 ${trialDaysLeft ?? 0} 天`
      : isActivePro
        ? '已激活'
        : isExpired
          ? entitlements.status === 'revoked'
            ? '已撤销'
            : '已过期'
          : '永久免费';

  const statusTone = isFree || isExpired ? 'ui-account-chip-neutral' : 'ui-account-chip-warm';

  const meta = [
    {
      label: '授权方式',
      value: isTrialActive
        ? '14 天全功能试用'
        : isLifetime
          ? '永久买断授权'
          : isMonthly
            ? '月度会员'
            : isYearly
              ? '年度会员'
              : isExpired
                ? '已过期'
                : '本机版',
    },
    {
      label: isTrialActive ? '试用到期' : '授权有效期',
      value: isTrialActive || isActivePro || isExpired
        ? entitlements.expiresAt
          ? formatDateTime(entitlements.expiresAt)
          : isLifetime
            ? '长期有效'
            : '—'
        : '永久',
    },
    {
      label: '设备绑定',
      value: isFree
        ? '无需绑定'
        : isTrialActive
          ? '试用不绑定'
          : entitlements.boundMachineId &&
              entitlements.machineId &&
              entitlements.boundMachineId === entitlements.machineId
            ? '已绑定本机'
            : entitlements.boundMachineId
              ? '已绑定其他设备'
              : '未绑定',
    },
  ];

  const trialEligible = Boolean(
    entitlements.trialEligible ?? (!entitlements.trialUsed && isFree),
  );
  const trialReason = entitlements.trialEligibilityReason
    ? TRIAL_REASON_LABELS[entitlements.trialEligibilityReason]
    : null;
  const trialHint = isFree
    ? !trialEligible
      ? trialReason || '当前机器暂不具备试用资格。'
      : null
    : null;

  return {
    isTrialActive,
    isActivePro,
    isFree,
    isExpired,
    isLifetime,
    isMonthly,
    isYearly,
    isGrace,
    trialDaysLeft,
    planTitle,
    planDesc,
    statusLabel,
    statusTone,
    meta,
    trialEligible,
    trialReason,
    trialHint,
  };
}
