export interface PlanCopy {
  code: string;
  index: string;
  name: string;
  term: string;
  description: string;
  features: string[];
  featured?: boolean;
}

export const PLAN_COPY: PlanCopy[] = [
  {
    code: 'pro_monthly',
    index: '01',
    name: '月度会员',
    term: '30 天',
    description: '适合短期项目，或先完整使用一个月。',
    features: ['全部 Pro 能力', '最多 3 台设备', '到期手动续费'],
  },
  {
    code: 'pro_yearly',
    index: '02',
    name: '年度会员',
    term: '365 天',
    description: '适合长期写作与知识库维护。',
    features: ['全部 Pro 能力', '最多 3 台设备', '平均每月更划算'],
    featured: true,
  },
  {
    code: 'pro_lifetime',
    index: '03',
    name: '永久会员',
    term: '一次买断',
    description: '长期持有，永久有效，不用续费。',
    features: ['全部 Pro 能力', '最多 3 台设备', '一次购买，永久有效'],
  },
];

export const COMPARE_GROUPS = [
  {
    title: '写作与版本',
    rows: [
      {
        label: '单篇文档多分支版本演进',
        free: '主分支 + 1 个实验分支',
        pro: '无限分支与并行探索',
      },
      { label: '独立知识仓', free: '个人区 + 内置示例库', pro: '无限自定义工作区' },
      { label: 'Markdown 排版主题', free: '6 套官方纸感主题', pro: '外部 .css 与源码级定制' },
    ],
  },
  {
    title: '导出与归档',
    rows: [
      { label: '全库导出', free: '单篇 .md 与 JSON 备份', pro: '整库目录树 .zip + Frontmatter + HTML 站点' },
      { label: '版本与快照', free: '本地保留', pro: '完整时间线与分支快照' },
    ],
  },
  {
    title: '采集与 Agent',
    rows: [
      { label: '浏览器扩展', free: '划词小记 + 离线队列', pro: '正文剪藏为结构化笔记' },
      { label: 'MCP / Agent 写入', free: '同一 Token 写入快速小记', pro: '结构化笔记归档与受控写入' },
      { label: '写入审计日志', free: '暂未开放', pro: '来源域名与时间线审计' },
    ],
  },
];

export const FAQ = [
  {
    q: '需要注册账户吗？',
    a: '不需要。选择套餐并填写邮箱即可购买，支付完成后授权码会直接显示在结算页。',
  },
  {
    q: '会自动续费吗？',
    a: '不会。月度、年度、永久都是一次性购买；到期后手动续费，不会自动扣款。',
  },
  {
    q: '可以换电脑吗？',
    a: '可以。每个授权最多绑定 3 台设备；换机前在桌面端解绑旧设备即可。',
  },
  {
    q: '离线能用吗？',
    a: '可以。授权码在桌面端用 Ed25519 公钥离线验签，激活后断网也能使用 Pro。',
  },
  {
    q: '支持哪些支付方式？',
    a: '当前预览版在结算台提供 Mock 渠道，用于验证完整购买链路；正式环境将接入微信支付与支付宝。',
  },
];
