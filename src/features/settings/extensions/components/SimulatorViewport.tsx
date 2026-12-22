import React from 'react';
import { Globe, Zap } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { SANDBOX_PAGE } from '../constants';
import type { ExtensionSimulatorState } from '../hooks/useExtensionSimulator';
import { FloatingComposer } from './FloatingComposer';

interface SimulatorViewportProps {
  simulator: ExtensionSimulatorState;
}

export const SimulatorViewport: React.FC<SimulatorViewportProps> = ({ simulator }) => {
  const {
    viewportRef,
    articleRef,
    floatingEnabled,
    handleArticleMouseUp,
    simSelectedText,
    simBarPos,
    simComposerOpen,
    setSimComposerOpen,
    simSubmitting,
    submitSimClip,
  } = simulator;

  return (
    <div
      ref={viewportRef}
      className="relative flex min-h-[300px] flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] lg:col-span-8"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] px-3.5 py-2 text-xs text-[var(--color-text-muted)]">
        <div className="flex min-w-0 items-center gap-1.5">
          <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
          <span className="truncate font-mono text-2xs">{SANDBOX_PAGE.url}</span>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-2xs text-[var(--color-text-faint)]">
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              floatingEnabled ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-border-strong)]'
            )}
          />
          {floatingEnabled ? '悬浮已开启' : '悬浮已关闭'}
        </span>
      </div>

      <div
        ref={articleRef}
        onMouseUp={handleArticleMouseUp}
        onKeyUp={handleArticleMouseUp}
        className="flex-1 space-y-2.5 p-5 pb-16 text-xs leading-relaxed text-[var(--color-text-secondary)] select-text"
      >
        <h4 className="font-serif-editorial text-[15px] font-semibold text-[var(--color-text)]">
          {SANDBOX_PAGE.title}
        </h4>
        {SANDBOX_PAGE.paragraphs.slice(0, 2).map((p, idx) => (
          <p key={idx} className="text-[var(--color-text-secondary)]">
            {p}
          </p>
        ))}
      </div>

      {floatingEnabled && simBarPos && simSelectedText && !simComposerOpen ? (
        <div
          style={{ left: simBarPos.left, top: simBarPos.top }}
          className="absolute z-20 flex items-center gap-1 rounded-[10px] border border-[var(--color-border-strong)] bg-[var(--color-surface-raised)] p-1 shadow-[var(--shadow-md)]"
        >
          <button
            type="button"
            disabled={simSubmitting}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => submitSimClip(true)}
            className="inline-flex items-center gap-1 rounded-[7px] bg-[var(--color-accent)] px-2.5 py-1 text-xs font-medium text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-strong)] disabled:opacity-50 whitespace-nowrap"
          >
            <Zap className="h-3 w-3" />
            <span>{simSubmitting ? '存入中…' : '一键速记'}</span>
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setSimComposerOpen(true);
            }}
            className="rounded-[7px] px-2.5 py-1 text-xs font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-subtle)] whitespace-nowrap"
          >
            补充想法
          </button>
        </div>
      ) : null}

      {floatingEnabled ? (
        <div className="absolute right-4 bottom-4 z-20 flex flex-col items-end gap-2">
          {simComposerOpen ? (
            <FloatingComposer simulator={simulator} />
          ) : (
            <button
              type="button"
              onClick={() => setSimComposerOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface-raised)] px-3 text-xs font-semibold text-[var(--color-text)] shadow-[var(--shadow-md)] transition-all hover:-translate-y-0.5 hover:border-[var(--color-accent)] whitespace-nowrap"
            >
              <Zap className="h-3.5 w-3.5 text-[var(--color-highlight)]" />
              <span>速记</span>
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
};
