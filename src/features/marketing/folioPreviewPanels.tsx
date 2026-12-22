import React from 'react';
import {
  Check,
  Download,
  FileText,
  GitCommitHorizontal,
  HardDrive,
  StickyNote,
} from 'lucide-react';

export type PreviewTab = 'memo' | 'note' | 'version' | 'export';

export const PREVIEW_TABS: Array<{ id: PreviewTab; label: string; icon: typeof FileText }> = [
  { id: 'memo', label: '小记', icon: StickyNote },
  { id: 'note', label: '笔记', icon: FileText },
  { id: 'version', label: '版本', icon: GitCommitHorizontal },
  { id: 'export', label: '导出', icon: Download },
];

export const PREVIEW_RAIL: Array<{ label: string; tab: PreviewTab }> = [
  { label: '速记', tab: 'memo' },
  { label: '正文', tab: 'note' },
  { label: '版本', tab: 'version' },
  { label: '文件', tab: 'export' },
];

const COMMITS = [
  { time: '09:14', label: '收紧第一部分', branch: 'main' },
  { time: '11:02', label: '补一个反例', branch: 'draft' },
  { time: '昨天', label: '合并读者视角', branch: 'main' },
];

const MemoPanel: React.FC = () => (
  <div>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="marketing-label">Memo · 07:42</span>
      <span className="rounded-full border border-[var(--mk-line)] px-2 py-0.5 text-2xs text-[var(--mk-muted)]">
        未整理 · 本机
      </span>
    </div>
    <div className="mt-4 rounded-xl border border-[var(--mk-line)] bg-[var(--mk-surface-2)]/45 p-4">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border border-[var(--mk-line-strong)]">
          <Check className="h-3 w-3 text-[var(--mk-accent)]" />
        </span>
        <p className="text-xs leading-6 text-[var(--mk-ink)]">
          好的写作工具，应该像一张干净的桌面。
        </p>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--mk-line)] pt-2.5 text-2xs text-[var(--mk-muted)]">
        <span>来源 · reading.example</span>
        <span className="h-1 w-1 rounded-full bg-[var(--mk-line-strong)]" />
        <span>划词速记</span>
      </div>
    </div>
    <p className="mt-3 text-xs leading-6 text-[var(--mk-ink-soft)]">
      不要求标题、目录或格式。先接住这一句，等它长成一篇笔记，再决定归到哪里。
    </p>
  </div>
);

const NotePanel: React.FC = () => (
  <div>
    <h3 className="marketing-display text-[26px] leading-[1.2] text-[var(--mk-ink)] sm:text-[30px]">
      关于注意力的三种练习
      <span className="mk-caret-pill">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--mk-on-accent)]" />
        v04
      </span>
    </h3>
    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-2xs text-[var(--mk-muted)]">
      <span>2026.12.07</span>
      <span className="h-1 w-1 rounded-full bg-[var(--mk-line-strong)]" />
      <span>1,240 字</span>
      <span className="h-1 w-1 rounded-full bg-[var(--mk-line-strong)]" />
      <span>main · 3 个版本</span>
    </div>
    <p className="mt-4 text-xs leading-[1.9] text-[var(--mk-ink-soft)]">
      我们总以为注意力是一种天赋。但真正写作的人都明白，
      <mark className="mk-selection-mark">注意力更像一个返回的动作</mark>
      ：走神，发现，再回来。
    </p>
    <blockquote className="mt-3 border-l-2 border-[var(--mk-accent)] pl-4 text-xs leading-[1.8] text-[var(--mk-ink)]">
      写作不是把脑中的东西倒出来，而是让自己有一个地方，可以反复回来。
    </blockquote>
    <div className="mk-type-dock mt-5">
      <span className="mk-type-stat">
        <strong>版心</strong> A5
      </span>
      <span className="mk-type-stat">
        <strong>行距</strong> 1.9
      </span>
      <span className="mk-type-stat">
        <strong>分支</strong> main
      </span>
      <span className="mk-type-stat">
        <strong>格式</strong> .md
      </span>
    </div>
  </div>
);

const VersionPanel: React.FC = () => (
  <div>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="marketing-label">版本时间线</span>
      <span className="font-mono text-2xs text-[var(--mk-muted)]">main → draft · 3 commits</span>
    </div>
    <div className="mt-4 grid gap-2">
      {COMMITS.map((commit, index) => (
        <div key={commit.label} className="flex items-center gap-2.5">
          <span className="relative flex w-4 justify-center">
            {index < COMMITS.length - 1 ? (
              <span className="absolute top-3 h-[18px] w-px bg-[var(--mk-line-strong)]" />
            ) : null}
            <GitCommitHorizontal className="relative z-10 h-3.5 w-3.5 text-[var(--mk-accent)]" />
          </span>
          <span className="font-mono text-2xs tabular-nums text-[var(--mk-muted)]">{commit.time}</span>
          <span className="min-w-0 flex-1 truncate text-2xs text-[var(--mk-ink-soft)]">
            {commit.label}
          </span>
          <span className="rounded-full border border-[var(--mk-line)] px-2 py-0.5 font-mono text-2xs text-[var(--mk-muted)]">
            {commit.branch}
          </span>
        </div>
      ))}
    </div>
    <div className="mt-4 rounded-xl border border-[var(--mk-line)] bg-[var(--mk-surface-2)]/45 p-3">
      <div className="flex items-center justify-between gap-2 text-2xs text-[var(--mk-muted)]">
        <span className="font-mono">@@ 关于注意力 · 第 2 段</span>
        <span>行级 Diff</span>
      </div>
      <div className="mt-2 grid gap-1">
        <span className="mk-diff-line" data-kind="remove">
          - 注意力是一种天赋。
        </span>
        <span className="mk-diff-line" data-kind="add">
          + 注意力是一种可以练习的返回动作。
        </span>
      </div>
    </div>
  </div>
);

const ExportPanel: React.FC = () => (
  <div>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="marketing-label">本地导出</span>
      <span className="inline-flex items-center gap-1.5 font-mono text-2xs text-[var(--mk-muted)]">
        <HardDrive className="h-3 w-3" />
        ~/Documents/FolioBranch
      </span>
    </div>
    <div className="mt-4 grid gap-2">
      {[
        ['写作/关于注意力.md', 'Markdown'],
        ['写作/读者视角.md', 'Markdown'],
        ['.keep/gitkeep.db', '本地版本库'],
      ].map(([path, type]) => (
        <div
          key={path}
          className="flex items-center justify-between gap-3 border-b border-[var(--mk-line)] pb-2 text-2xs last:border-b-0 last:pb-0"
        >
          <span className="min-w-0 truncate font-mono text-[var(--mk-ink-soft)]">{path}</span>
          <span className="shrink-0 text-[var(--mk-muted)]">{type}</span>
        </div>
      ))}
    </div>
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-2xs text-[var(--mk-muted)]">
      <span className="inline-flex items-center gap-1.5">
        <Check className="h-3 w-3 text-[var(--mk-accent)]" />
        随时可导出
      </span>
      <span>纯 .md 正文</span>
      <span>目录可直接备份</span>
    </div>
  </div>
);

export const FOLIO_PANELS: Record<PreviewTab, React.FC> = {
  memo: MemoPanel,
  note: NotePanel,
  version: VersionPanel,
  export: ExportPanel,
};
