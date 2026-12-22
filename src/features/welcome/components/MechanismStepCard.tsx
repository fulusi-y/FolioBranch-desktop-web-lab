import React from 'react';
import {
  Check,
  FileText,
  GitBranch,
  GitCommitHorizontal,
  Paperclip,
  Zap,
} from 'lucide-react';

export type MechanismStepId = 'capture' | 'version' | 'diff' | 'markdown';

interface MechanismStepCardProps {
  id: MechanismStepId;
  index: string;
  label: string;
  title: string;
  body: string;
}

const COMMITS = [
  ['09:14', '收紧第一部分', 'main'],
  ['11:02', '补一个反例', 'draft'],
  ['昨天', '合并读者视角', 'main'],
];

const CaptureVisual: React.FC = () => (
  <div className="mt-4 border-l-2 border-[var(--mk-accent)] pl-3.5">
    <div className="flex items-center justify-between gap-3 text-2xs text-[var(--mk-muted)]">
      <span className="font-mono">Memo / 07:42</span>
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--mk-amber)]" />
    </div>
    <div className="mt-2.5 flex items-start gap-2.5">
      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border border-[var(--mk-line-strong)]">
        <Check className="h-3 w-3 text-[var(--mk-accent)]" />
      </span>
      <p className="text-xs leading-6 text-[var(--mk-ink-soft)]">
        先记一句：好的写作工具，应该像一张干净的桌面。
      </p>
    </div>
  </div>
);

const VersionVisual: React.FC = () => (
  <div className="mt-4 grid gap-2.5 border-t border-[var(--mk-line)] pt-4">
    {COMMITS.map(([time, label, branch], index) => (
      <div key={label} className="flex items-center gap-3">
        <span className="relative flex w-4 justify-center">
          {index < COMMITS.length - 1 ? (
            <span className="absolute top-3 h-5 w-px bg-[var(--mk-line-strong)]" />
          ) : null}
          <GitCommitHorizontal className="relative z-10 h-3.5 w-3.5 text-[var(--mk-accent)]" />
        </span>
        <span className="font-mono text-2xs tabular-nums text-[var(--mk-muted)]">{time}</span>
        <span className="min-w-0 flex-1 truncate text-xs text-[var(--mk-ink-soft)]">{label}</span>
        <span className="rounded-full border border-[var(--mk-line)] px-2 py-0.5 font-mono text-2xs text-[var(--mk-muted)]">
          {branch}
        </span>
      </div>
    ))}
  </div>
);

const DiffVisual: React.FC = () => (
  <div className="mt-4 grid gap-2 border-t border-[var(--mk-line)] pt-4">
    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-2xs text-[var(--mk-muted)]">
      <span>@@ 关于注意力 · 第 2 段</span>
      <span>main → draft</span>
    </div>
    <span className="mk-diff-line" data-kind="remove">
      - 注意力是一种天赋。
    </span>
    <span className="mk-diff-line" data-kind="add">
      + 注意力是一种可以练习的返回动作。
    </span>
    <span className="font-mono text-2xs text-[var(--mk-muted)]">
      走神，发现，再回来。
    </span>
  </div>
);

const MarkdownVisual: React.FC = () => (
  <div className="mt-4 border-t border-[var(--mk-line)] pt-4 font-mono text-2xs leading-6 text-[var(--mk-ink-soft)]">
    <div>写作/关于注意力.md</div>
    <div>写作/读者视角.md</div>
    <div className="text-[var(--mk-muted)]">.keep/gitkeep.db</div>
  </div>
);

const ICONS: Record<MechanismStepId, typeof Zap> = {
  capture: Zap,
  version: GitBranch,
  diff: GitCommitHorizontal,
  markdown: FileText,
};

const VISUALS: Record<MechanismStepId, React.FC> = {
  capture: CaptureVisual,
  version: VersionVisual,
  diff: DiffVisual,
  markdown: MarkdownVisual,
};

export const MechanismStepCard: React.FC<MechanismStepCardProps> = ({
  id,
  index,
  label,
  title,
  body,
}) => {
  const Icon = ICONS[id];
  const Visual = VISUALS[id];

  return (
    <article className="mk-paper-sheet">
      <Paperclip className="mk-paper-clip" aria-hidden="true" />
      <div className="flex items-center justify-between gap-3 pr-7">
        <span className="marketing-label">{label}</span>
        <span className="font-mono text-2xs text-[var(--mk-muted)]">{index} / 04</span>
      </div>
      <div className="mt-3 flex items-start gap-2.5">
        <Icon className="mt-1 h-4 w-4 shrink-0 text-[var(--mk-accent)]" />
        <h3 className="marketing-display text-[22px] leading-[1.25] text-[var(--mk-ink)] md:text-[24px]">
          {title}
        </h3>
      </div>
      <p className="mt-2.5 max-w-[58ch] text-xs leading-[1.85] text-[var(--mk-ink-soft)] md:text-sm">
        {body}
      </p>
      <Visual />
    </article>
  );
};
