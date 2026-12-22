import React, { useRef, useState, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { COMPARE_GROUPS } from '../pricingContent';

export const PricingCompareSection: React.FC = () => {
  const [active, setActive] = useState(0);
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const group = COMPARE_GROUPS[active];

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? COMPARE_GROUPS.length - 1
          : (active +
              (event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1) +
              COMPARE_GROUPS.length) %
            COMPARE_GROUPS.length;
    setActive(next);
    tabsRef.current[next]?.focus();
  };

  return (
    <section className="border-y border-[var(--mk-line)] bg-[var(--mk-surface)]/45">
      <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-20">
        <div className="max-w-[720px]">
          <div className="marketing-display text-[44px] leading-none text-[var(--mk-line-strong)]">
            01
          </div>
          <h2 className="marketing-display mt-3 text-[clamp(1.9rem,3vw,2.75rem)] leading-[1.1] text-[var(--mk-ink)]">
            Free 与 Pro，差在探索的边界。
          </h2>
          <p className="mt-4 max-w-[62ch] text-sm leading-[1.85] text-[var(--mk-ink-soft)] md:text-[15px]">
            Free 与 Pro 都包含本地 Markdown 笔记、小记、时间线、行级 Diff，以及两种工作台形态。Pro
            把分支、工作区、导出与 Agent 接入推到完整形态。
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <aside className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <div className="border-t border-[var(--mk-line-strong)] pt-3">
              <div className="marketing-label">Capability ledger · 能力索引</div>
              <div
                role="tablist"
                aria-label="能力分组"
                aria-orientation="vertical"
                className="mt-2 grid gap-1.5"
              >
                {COMPARE_GROUPS.map((item, index) => {
                  const selected = index === active;
                  return (
                    <button
                      key={item.title}
                      ref={(node) => {
                        tabsRef.current[index] = node;
                      }}
                      type="button"
                      role="tab"
                      id={`compare-tab-${index}`}
                      aria-selected={selected}
                      aria-controls="compare-panel"
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setActive(index)}
                      onKeyDown={onKeyDown}
                      className="mk-ledger-tab"
                    >
                      <span className="font-mono text-2xs tabular-nums text-[var(--mk-accent)]">
                        0{index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-[var(--mk-ink)]">
                          {item.title}
                        </span>
                        <span className="mt-0.5 block text-2xs text-[var(--mk-muted)]">
                          {item.rows.length} 项能力
                        </span>
                      </span>
                      <ArrowRight
                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
              <p className="mt-4 max-w-[32ch] text-2xs leading-6 text-[var(--mk-muted)]">
                点击或使用方向键切换分组。Pro 的能力边界会随分支、工作区与 Agent
                接入一起展开。
              </p>
            </div>
          </aside>

          <div className="min-w-0 lg:col-span-8">
            <div
              key={active}
              role="tabpanel"
              id="compare-panel"
              aria-labelledby={`compare-tab-${active}`}
              className="mk-ledger-panel border-t border-[var(--mk-line-strong)]"
            >
              <div className="hidden grid-cols-12 gap-4 pb-2.5 pt-3 text-2xs uppercase tracking-[0.12em] text-[var(--mk-muted)] sm:grid">
                <span className="col-span-4">能力</span>
                <span className="col-span-3">Free</span>
                <span className="col-span-5 pl-4 text-[var(--mk-accent)]">Pro</span>
              </div>

              {group.rows.map((row) => (
                <div
                  key={row.label}
                  className="grid gap-2 border-b border-[var(--mk-line)] py-4 sm:grid-cols-12 sm:items-start sm:gap-4"
                >
                  <span className="text-sm font-medium leading-6 text-[var(--mk-ink)] sm:col-span-4">
                    {row.label}
                  </span>
                  <div className="sm:col-span-3">
                    <div className="mb-1 text-2xs text-[var(--mk-muted)] sm:hidden">Free</div>
                    <span className="text-xs leading-6 text-[var(--mk-muted)]">{row.free}</span>
                  </div>
                  <div className="sm:col-span-5 sm:border-l sm:border-[var(--mk-line)] sm:pl-4">
                    <div className="mb-1 font-mono text-2xs text-[var(--mk-accent)] sm:hidden">
                      Pro
                    </div>
                    <span className="text-xs font-medium leading-6 text-[var(--mk-ink)]">
                      {row.pro}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
