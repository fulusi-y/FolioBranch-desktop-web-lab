import type { EntitlementFeatureKey } from '../../lib/gitkeep';

export interface FeatureRow {
  featureKey?: EntitlementFeatureKey;
  label: string;
  freeDesc: string;
  proDesc: string;
}

export const SHARED_PLAN_CAPABILITIES =
  '本地纯 Markdown 笔记、小记、时间线与行级 Diff，以及两种工作台形态和 4 套图标';

export const PLAN_MATRIX: FeatureRow[] = [
  {
    featureKey: 'unlimitedBranches',
    label: '单篇文档多分支版本演进',
    freeDesc: '主分支 + 1 个实验分支',
    proDesc: '无限分支与并行探索',
  },
  {
    featureKey: 'customWorkspaces',
    label: '独立知识仓（多工作区目录）',
    freeDesc: '个人区 + 内置示例库',
    proDesc: '无限自定义独立知识仓',
  },
  {
    featureKey: 'customThemeCss',
    label: 'Markdown 排版主题（Typora / GitHub .css）',
    freeDesc: '6 套官方纸感主题 + 导出',
    proDesc: '导入外部 .css 与源码级定制',
  },
  {
    featureKey: 'markdownZipExport',
    label: '全库导出与发布',
    freeDesc: '单篇 .md 与全库 JSON 备份',
    proDesc: '整库 .zip + YAML Frontmatter + HTML 站点包',
  },
  {
    featureKey: 'extensionNoteClip',
    label: '浏览器扩展网页剪藏',
    freeDesc: '划词 / 悬浮快速小记 + 离线队列',
    proDesc: '一键提取正文剪藏为结构化笔记',
  },
  {
    featureKey: 'mcpIngestion',
    label: 'MCP Server 与 AI Agent 写入',
    freeDesc: '同一 Token 写入快速小记',
    proDesc: '结构化笔记归档与完整审计',
  },
  {
    featureKey: 'ingestAuditLog',
    label: '外部采集与 MCP 写入审计日志',
    freeDesc: '暂未开放',
    proDesc: '完整来源域名与时间线审计',
  },
];

export const FEATURE_LABELS: Record<EntitlementFeatureKey, string> = {
  customWorkspaces: '无限自定义工作区',
  unlimitedBranches: '单文档无限多分支',
  customThemeCss: '外部 Typora .css 主题导入与编辑',
  markdownZipExport: '整库 Markdown / HTML 站点导出',
  extensionNoteClip: '浏览器扩展网页正文剪藏为笔记',
  mcpIngestion: 'MCP Server / AI Agent 结构化写入与归档',
  ingestAuditLog: '外部采集与 MCP 实时审计日志',
};
