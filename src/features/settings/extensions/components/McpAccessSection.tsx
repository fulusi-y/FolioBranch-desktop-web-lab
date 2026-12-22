import React from 'react';
import { Bot, Check, Copy, Terminal } from 'lucide-react';
import { MCP_REQUEST_SAMPLE } from '../constants';
import type { CopyHandler } from '../types';
import { SectionHeader } from './SectionHeader';

interface McpAccessSectionProps {
  copiedKey: string | null;
  onCopy: CopyHandler;
}

const ENDPOINTS = [
  { method: 'POST', path: '/api/ingest', desc: '写入小记（Free）或正文笔记（Pro）' },
  { method: 'GET', path: '/api/ingest/context', desc: '查询当前工作区、权限与可用目录' },
  { method: 'GET', path: '/api/ingest/logs', desc: '查询最近写入记录（Pro）' },
];

const PARAM_FIELDS = [
  { field: 'type', desc: 'memo（Free）· note（Pro）' },
  { field: 'contentFormat', desc: 'quote（默认引用块）· raw' },
  { field: 'source.kind', desc: '仅来源标记，不参与授权' },
  { field: 'folderId', desc: '归档目录，仅 note' },
  { field: 'labels', desc: '不存在时自动创建' },
];

export const McpAccessSection: React.FC<McpAccessSectionProps> = ({ copiedKey, onCopy }) => (
  <section className="space-y-4">
    <SectionHeader
      icon={Bot}
      title="MCP / Agent 接入"
      subtitle="使用上方相同的本机地址与 Bearer Token，由本地引擎按当前授权自动放行。"
    />

    <div className="divide-y divide-[var(--color-border-subtle)] overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--color-border)_72%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_84%,transparent)]">
      {ENDPOINTS.map((ep) => (
        <div key={`${ep.method}-${ep.path}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-xs">
          <span className="w-11 shrink-0 rounded bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)] py-0.5 text-center font-mono text-2xs font-semibold text-[var(--color-accent-strong)]">
            {ep.method}
          </span>
          <code className="shrink-0 font-mono text-xs text-[var(--color-text)]">{ep.path}</code>
          <span className="min-w-0 text-2xs text-[var(--color-text-muted)]">{ep.desc}</span>
        </div>
      ))}
    </div>

    <div className="ui-proof-plate overflow-hidden rounded-2xl border border-[var(--color-code-border)] bg-[var(--color-code-bg)]">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-code-border)] px-4 py-2">
        <div className="flex items-center gap-1.5 font-mono text-2xs tracking-wider text-[var(--color-code-muted)]">
          <Terminal className="h-3.5 w-3.5" />
          <span>POST /api/ingest</span>
        </div>
        <button
          type="button"
          onClick={() => onCopy('mcp', MCP_REQUEST_SAMPLE, 'MCP 请求示例')}
          className="inline-flex items-center gap-1 rounded-md border border-[var(--color-code-border)] px-2.5 py-1 text-2xs font-medium text-[var(--color-code-text)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-code-text)_10%,transparent)]"
        >
          {copiedKey === 'mcp' ? (
            <Check className="h-3 w-3 text-[var(--color-code-accent)]" />
          ) : (
            <Copy className="h-3 w-3" />
          )}
          <span>{copiedKey === 'mcp' ? '已复制' : '复制示例'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[var(--color-code-text)]">
        {MCP_REQUEST_SAMPLE}
      </pre>
    </div>

    <dl className="grid gap-x-6 gap-y-2 border-t border-[color-mix(in_srgb,var(--color-border)_65%,transparent)] pt-4 text-xs sm:grid-cols-2">
      {PARAM_FIELDS.map((row) => (
        <div key={row.field} className="flex min-w-0 items-center justify-between gap-3">
          <dt className="shrink-0 font-mono text-2xs font-medium text-[var(--color-text)]">
            {row.field}
          </dt>
          <dd className="min-w-0 truncate text-right text-2xs text-[var(--color-text-muted)]">
            {row.desc}
          </dd>
        </div>
      ))}
    </dl>
  </section>
);
