export const MARKETING_NAV_ITEMS = [
  { label: '产品', href: '/#product' },
  { label: '机制', href: '/#mechanisms' },
  { label: '定价', href: '/pricing' },
  { label: '桌面端下载', href: '/#download' },
];

export const MARKETING_FOOTER_GROUPS = [
  {
    title: '产品',
    links: [
      { label: '写作与版本', href: '/#mechanisms' },
      { label: '工作台形态', href: '/#workbench' },
      { label: '定价', href: '/pricing' },
    ],
  },
  {
    title: '获取',
    links: [
      { label: '桌面版下载', href: '/#download' },
      { label: '浏览器扩展', href: '/#integrations' },
      { label: 'MCP 接入', href: '/#integrations' },
    ],
  },
  {
    title: '说明',
    links: [
      { label: '数据与隐私', href: '/#ownership' },
      { label: '授权管理', href: '/license' },
      { label: '关于 FolioBranch', href: '/' },
    ],
  },
];

export interface MarketingHeaderProps {
  current?: 'home' | 'pricing' | 'checkout';
  onEnterWorkbench?: () => void;
  onDownload?: () => void;
  minimal?: boolean;
}
