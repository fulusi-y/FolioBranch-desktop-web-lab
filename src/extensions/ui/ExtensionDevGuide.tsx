import React from 'react';
import { BookOpen, ShieldCheck, Workflow } from 'lucide-react';
import {
  EXTENSION_PERMISSIONS,
  PERMISSION_DESCRIPTIONS,
} from '../contracts/permissions';
import { ExtensionDevGuideCodeBlock } from './extensionDevGuide/ExtensionDevGuideCodeBlock';
import {
  AI_EXAMPLE,
  APPEARANCE_EXAMPLE,
  CONTENT_EXAMPLE,
  EXTENSION_POINTS,
  VIEW_EXAMPLE,
} from './extensionDevGuide/extensionDevGuideContent';

export const ExtensionDevGuide: React.FC = () => (
  <div data-extension-guide="" className="space-y-5">
    <div className="border-b border-[var(--color-border)] pb-4">
      <div className="flex items-center gap-2">
        <BookOpen className="h-4 w-4 text-[var(--color-accent)]" />
        <h3 className="text-sm font-semibold text-[var(--color-text)]">
          扩展开发指南
        </h3>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
        扩展是声明式 JSON 包：提供数据与扩展点选择，不注入任意 JS，也不直接访问数据库或文件系统。安装后由宿主校验、授权、投影到运行时。
      </p>
    </div>

    <section className="space-y-2">
      <h4 className="flex items-center gap-1.5 text-2xs font-semibold text-[var(--color-text)]">
        <Workflow className="h-3.5 w-3.5 text-[var(--color-accent)]" />
        四类扩展点
      </h4>
      <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
        <table className="w-full min-w-[520px] text-left text-2xs">
          <thead className="bg-[var(--color-surface-subtle)] text-[var(--color-text-faint)]">
            <tr>
              <th className="px-3 py-2 font-medium">type</th>
              <th className="px-3 py-2 font-medium">增强什么</th>
              <th className="px-3 py-2 font-medium">贡献形式</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border-subtle)]">
            {EXTENSION_POINTS.map(([type, purpose, form]) => (
              <tr key={type}>
                <td className="px-3 py-2 font-mono text-[var(--color-text)]">
                  {type}
                </td>
                <td className="px-3 py-2 text-[var(--color-text-muted)]">
                  {purpose}
                </td>
                <td className="px-3 py-2 text-[var(--color-text-muted)]">
                  {form}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>

    <section className="space-y-2">
      <h4 className="text-2xs font-semibold text-[var(--color-text)]">
        最小 manifest
      </h4>
      <p className="text-2xs leading-relaxed text-[var(--color-text-muted)]">
        `id` 使用反向域名；`apiVersion` 是宿主契约版本；`capabilities` 表示贡献什么，
        `permissions` 表示访问什么，两者必须如实声明。`compatibility` 可选，用于限制应用版本范围。
      </p>
      <ExtensionDevGuideCodeBlock label="appearance 示例" code={APPEARANCE_EXAMPLE} />
      <ExtensionDevGuideCodeBlock label="content 示例" code={CONTENT_EXAMPLE} />
      <ExtensionDevGuideCodeBlock label="view 示例" code={VIEW_EXAMPLE} />
      <ExtensionDevGuideCodeBlock label="ai 示例" code={AI_EXAMPLE} />
    </section>

    <section className="space-y-2">
      <h4 className="flex items-center gap-1.5 text-2xs font-semibold text-[var(--color-text)]">
        <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-accent)]" />
        权限
      </h4>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {EXTENSION_PERMISSIONS.map((permission) => (
          <div
            key={permission}
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1.5"
          >
            <div className="font-mono text-2xs text-[var(--color-text)]">
              {permission}
            </div>
            <div className="mt-0.5 text-2xs text-[var(--color-text-muted)]">
              {PERMISSION_DESCRIPTIONS[permission]}
            </div>
          </div>
        ))}
      </div>
    </section>

    <section className="space-y-2">
      <h4 className="text-2xs font-semibold text-[var(--color-text)]">
        生命周期与安装
      </h4>
      <p className="text-2xs leading-relaxed text-[var(--color-text-muted)]">
        安装：校验 manifest / 权限 / 版本 → 写入本地存储。启用：向运行时投影贡献。停用：保留安装记录，撤下运行时贡献。更新：保存上一版本快照。回滚：与上一版本交换。卸载：移除本地记录。内置扩展随应用提供，不需要安装文件，可选内置可以启停。
      </p>
      <p className="text-2xs leading-relaxed text-[var(--color-text-muted)]">
        打包：单个 `.json` 文件即可；本地导入后会持久化。在线社区市场后续接入签名、审核、更新与权限变更通道。
      </p>
    </section>

    <section className="rounded-xl border border-[color-mix(in_srgb,var(--color-highlight)_25%,transparent)] bg-[var(--color-highlight-soft)] p-3">
      <h4 className="text-2xs font-semibold text-[var(--color-highlight-strong)]">
        安全边界
      </h4>
      <ul className="mt-1.5 space-y-1 text-2xs leading-relaxed text-[var(--color-text-muted)]">
        <li>· 不执行扩展提供的任意 JavaScript。</li>
        <li>· 外观 CSS 必须限域，禁止外部 URL、`@import`、`!important`。</li>
        <li>· 视图查询只接受字段 / 操作符 allowlist，不允许 SQL / 函数。</li>
        <li>· AI 只产出 proposal，用户确认后由宿主提交，可撤销、可审计。</li>
      </ul>
    </section>
  </div>
);
