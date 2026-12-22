import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { AIProposal } from '../../extensions/packs/ai/proposals';

interface DiffRow {
  kind: 'same' | 'add' | 'remove';
  text: string;
}

function buildLineDiff(before: string, after: string): DiffRow[] {
  const left = before.split('\n');
  const right = after.split('\n');
  if (left.length * right.length > 160_000) {
    return right.map((text) => ({ kind: 'add', text }));
  }

  const rows: DiffRow[] = [];
  const dp: number[][] = Array.from({ length: left.length + 1 }, () =>
    Array<number>(right.length + 1).fill(0),
  );

  for (let i = left.length - 1; i >= 0; i -= 1) {
    for (let j = right.length - 1; j >= 0; j -= 1) {
      dp[i][j] =
        left[i] === right[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] === right[j]) {
      rows.push({ kind: 'same', text: left[i] });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({ kind: 'remove', text: left[i] });
      i += 1;
    } else {
      rows.push({ kind: 'add', text: right[j] });
      j += 1;
    }
  }
  while (i < left.length) {
    rows.push({ kind: 'remove', text: left[i] });
    i += 1;
  }
  while (j < right.length) {
    rows.push({ kind: 'add', text: right[j] });
    j += 1;
  }
  return rows;
}

function compactDiff(rows: DiffRow[]): (DiffRow | { kind: 'gap' })[] {
  const keep = new Set<number>();
  rows.forEach((row, index) => {
    if (row.kind === 'same') return;
    for (let offset = -2; offset <= 2; offset += 1) {
      const target = index + offset;
      if (target >= 0 && target < rows.length) keep.add(target);
    }
  });
  if (keep.size === 0) return rows.slice(0, 40);

  const out: (DiffRow | { kind: 'gap' })[] = [];
  let previous = -2;
  for (const index of [...keep].sort((a, b) => a - b)) {
    if (index > previous + 1) out.push({ kind: 'gap' });
    out.push(rows[index]);
    previous = index;
  }
  return out;
}

interface AIProposalDialogProps {
  proposal: AIProposal;
  onCancel: () => void;
  onApply: () => Promise<void>;
}

export const AIProposalDialog: React.FC<AIProposalDialogProps> = ({
  proposal,
  onCancel,
  onApply,
}) => {
  const [busy, setBusy] = useState(false);
  const rows = useMemo(
    () => compactDiff(buildLineDiff(proposal.before, proposal.after)),
    [proposal.before, proposal.after],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onCancel();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [busy, onCancel]);

  return (
    <div
      className="fixed inset-0 z-[140] flex items-center justify-center bg-[var(--color-overlay)] p-3 backdrop-blur-[2px] sm:p-6"
      onClick={() => {
        if (!busy) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-proposal-title"
        data-ai-proposal=""
        className="flex max-h-[86vh] w-full max-w-2xl flex-col rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3">
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h3
                id="ai-proposal-title"
                className="text-sm font-semibold text-[var(--color-text)]"
              >
                {proposal.actionLabel} · 修改提案
              </h3>
              <p className="mt-0.5 text-2xs text-[var(--color-text-muted)]">
                {proposal.noteTitle || proposal.noteId}
                {proposal.summary ? ` · ${proposal.summary}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label="关闭 AI 提案"
            className="rounded-md p-1 text-[var(--color-text-faint)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)] disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div
          data-ai-diff=""
          className="min-h-0 flex-1 overflow-auto bg-[var(--color-bg)] px-2 py-2 font-mono text-2xs leading-relaxed"
        >
          {rows.map((row, index) =>
            row.kind === 'gap' ? (
              <div
                key={`gap-${index}`}
                className="px-2 py-0.5 text-center text-2xs text-[var(--color-text-faint)]"
              >
                …
              </div>
            ) : (
              <div
                key={`${row.kind}-${index}`}
                className={
                  row.kind === 'add'
                    ? 'whitespace-pre-wrap rounded bg-[color-mix(in_srgb,var(--color-success)_10%,transparent)] px-2 py-0.5 text-[var(--color-success-strong)]'
                    : row.kind === 'remove'
                      ? 'whitespace-pre-wrap rounded bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)] px-2 py-0.5 text-[var(--color-danger)]'
                      : 'whitespace-pre-wrap px-2 py-0.5 text-[var(--color-text-muted)]'
                }
              >
                <span className="mr-2 select-none opacity-60">
                  {row.kind === 'add' ? '+' : row.kind === 'remove' ? '-' : ' '}
                </span>
                {row.text || ' '}
              </div>
            ),
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] px-4 py-3">
          <p className="text-2xs leading-relaxed text-[var(--color-text-faint)]">
            应用后会创建一个提交；可在通知或版本历史中撤销。
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={onCancel}
              className="rounded-lg px-3 py-1.5 text-xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-40"
            >
              取消
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await onApply();
                } finally {
                  setBusy(false);
                }
              }}
              className="rounded-lg bg-[var(--color-accent)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)] disabled:opacity-50"
            >
              {busy ? '应用中…' : '应用到笔记'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
