export interface AccountPlansProps {
  onPurchased?: (licenseCode: string, planCode: string) => void;
  onExistingCode?: () => void;
}

export const ACCOUNT_PLANS = [
  {
    code: 'pro_monthly',
    name: '月度会员',
    term: '30 天',
    description: '适合短期项目或先体验完整 Pro。',
    featured: false,
  },
  {
    code: 'pro_yearly',
    name: '年度会员',
    term: '365 天',
    description: '适合长期写作与知识库维护。',
    featured: true,
  },
  {
    code: 'pro_lifetime',
    name: '永久会员',
    term: '一次买断',
    description: '长期持有，永久有效，不用续费。',
    featured: false,
  },
] as const;

export type AccountPlan = (typeof ACCOUNT_PLANS)[number];

export const CHECKOUT_POLL_INTERVAL_MS = 2000;
export const CHECKOUT_TIMEOUT_MS = 15 * 60 * 1000;
