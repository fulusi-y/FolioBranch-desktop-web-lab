import React, { useId, useState } from 'react';
import { Eye } from 'lucide-react';
import { useAppearance } from '../../../appearance';
import { InputField } from '../../../components/ui/InputField';
import { TokenSpecSummary } from './TokenSpecSummary';

const DEFAULT_SPECIMEN = '把零散灵感整理成可以回看的段落。';

/**
 * Live Token Studio shown above the micro-tuning rows.
 *
 * Color palette and light/dark mode are inherited from <html>. The remaining
 * axes are scoped on the preview root: type / density / elevation / shape use
 * the real token scopes via `data-*`, while chrome and layout pick the same
 * structural variants the workbench uses so every click is immediately legible.
 */
export const AppearanceTuningPreview: React.FC = () => {
  const { type, density, chrome, layout, elevation, shape } = useAppearance();
  const [specimenText, setSpecimenText] = useState('');
  const specimenId = useId();
  const editorialChrome = chrome === 'editorial';
  const editorialLayout = layout === 'editorial';
  const specimen = specimenText.trim() || DEFAULT_SPECIMEN;

  return (
    <div
      data-token-studio
      className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-2xs font-medium text-[var(--color-text)]">
          <Eye className="h-3.5 w-3.5 text-[var(--color-accent-strong)]" />
          实时预览
        </span>
        <span className="font-mono text-2xs text-[var(--color-text-faint)]">
          Token Studio · Live specimen
        </span>
      </div>
      <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-faint)]">
        下方任意微调都会立即反映在这里和整个工作台。
      </p>

      <TokenSpecSummary />

      <div
        data-tuning-preview
        data-type={type}
        data-density={density}
        data-elevation={elevation}
        data-shape={shape}
        aria-hidden="true"
        className="mt-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-[var(--space-card)] shadow-[var(--elevation-card)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="font-serif-editorial text-base font-semibold leading-tight text-[var(--color-text)]">
              今日手记
            </div>
            <p
              className="mt-1 break-words text-xs leading-[var(--leading-body)] text-[var(--color-text-muted)]"
              style={{ fontFamily: 'var(--font-reading)' }}
            >
              {specimen}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[var(--color-highlight-soft)] px-2 py-0.5 text-2xs font-medium text-[var(--color-highlight-strong)]">
            草稿
          </span>
        </div>

        <div className="mt-[var(--space-stack)]">
          {editorialLayout ? (
            <div className="border-t border-[var(--color-border)]">
              {['版本化写作', '本周摘录'].map((title, index) => (
                <div
                  key={title}
                  className="flex items-center gap-3 border-b border-[var(--color-border-subtle)] py-1.5 last:border-b-0"
                >
                  <span className="font-mono text-2xs tabular-nums text-[var(--color-text-faint)]">
                    0{index + 1}
                  </span>
                  <span
                    className={
                      index === 0
                        ? 'font-serif-editorial text-sm font-medium text-[var(--color-text)]'
                        : 'text-xs text-[var(--color-text-secondary)]'
                    }
                  >
                    {title}
                  </span>
                  <span className="ml-auto hidden h-1.5 w-24 rounded-full bg-[color-mix(in_srgb,var(--color-text)_12%,transparent)] sm:block" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-[var(--space-stack)]">
              {[0, 1].map((index) => (
                <div
                  key={index}
                  className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1.5"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className={
                        index === 0
                          ? 'h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]'
                          : 'h-1.5 w-1.5 rounded-full bg-[var(--color-highlight)]'
                      }
                    />
                    <span className="h-1.5 flex-1 rounded-full bg-[color-mix(in_srgb,var(--color-text)_30%,transparent)]" />
                  </div>
                  <div className="mt-2 h-1.5 w-4/5 rounded-full bg-[color-mix(in_srgb,var(--color-text)_14%,transparent)]" />
                  <div className="mt-1.5 h-1.5 w-3/5 rounded-full bg-[color-mix(in_srgb,var(--color-text)_10%,transparent)]" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-[var(--space-stack)] flex flex-wrap items-baseline gap-x-2.5 gap-y-1 border-t border-[var(--color-border-subtle)] pt-[var(--space-stack)]">
          <span className="font-serif-editorial text-sm font-semibold leading-none text-[var(--color-text)]">
            Aa 标题样张
          </span>
          <span
            className="text-2xs text-[var(--color-text-muted)]"
            style={{ fontFamily: 'var(--font-reading)' }}
          >
            正文 0123456789
          </span>
          <span className="ml-auto font-mono text-2xs text-[var(--color-text-faint)]">
            mono v04
          </span>
        </div>

        <div className="mt-[var(--space-stack)] flex flex-wrap items-center gap-[var(--space-inline)]">
          {editorialChrome ? (
            <>
              <span className="flex min-h-[var(--control-h-sm)] min-w-0 flex-1 items-center border-b border-[var(--color-border-strong)] text-2xs text-[var(--color-text-faint)]">
                搜索笔记…
              </span>
              <span className="flex items-center gap-3">
                <span className="relative pb-0.5 text-2xs font-medium text-[var(--color-text)]">
                  全部
                  <span className="absolute inset-x-0 -bottom-px h-0.5 bg-[var(--color-accent)]" />
                </span>
                <span className="pb-0.5 text-2xs text-[var(--color-text-muted)]">最近</span>
              </span>
              <span className="inline-flex min-h-[var(--control-h-sm)] items-center border-b border-[var(--color-border-strong)] text-2xs font-medium text-[var(--color-accent-strong)]">
                新建笔记
              </span>
            </>
          ) : (
            <>
              <span className="flex min-h-[var(--control-h-sm)] min-w-0 flex-1 items-center rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-bg)] px-[var(--space-control-x)] text-2xs text-[var(--color-text-faint)]">
                搜索笔记…
              </span>
              <span className="inline-flex min-h-[var(--control-h-sm)] items-center gap-0.5 rounded-[var(--radius-control)] border border-[color-mix(in_srgb,var(--color-accent)_22%,var(--color-border-subtle))] bg-[var(--color-accent-faint)] p-0.5">
                <span className="inline-flex h-full items-center rounded-[calc(var(--radius-control)-0.125rem)] bg-[var(--color-accent-soft)] px-2 text-2xs font-medium text-[var(--color-accent-strong)]">
                  全部
                </span>
                <span className="px-1.5 text-2xs text-[var(--color-text-muted)]">最近</span>
              </span>
              <span className="inline-flex min-h-[var(--control-h-sm)] items-center rounded-[var(--radius-control)] bg-[var(--color-accent)] px-[var(--space-control-x)] text-2xs font-medium text-[var(--color-on-accent)]">
                新建
              </span>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-2 rounded-[var(--radius-control)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-3 py-2.5 sm:flex-row sm:items-center">
        <label
          htmlFor={specimenId}
          className="shrink-0 text-2xs font-medium text-[var(--color-text)]"
        >
          实时试写
        </label>
        <InputField
          id={specimenId}
          value={specimenText}
          onChange={(event) => setSpecimenText(event.target.value)}
          placeholder="输入一句试写字句…"
          maxLength={48}
          className="min-w-0 flex-1"
        />
        <span className="shrink-0 text-2xs text-[var(--color-text-faint)]">只影响此样张</span>
      </div>
    </div>
  );
};
