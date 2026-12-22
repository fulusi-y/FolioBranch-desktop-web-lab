import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { WorkbenchCustomizer } from '../../onboarding/WorkbenchCustomizer';

interface WelcomeWorkbenchSectionProps {
  onEnterWorkbench: () => void;
}

export const WelcomeWorkbenchSection: React.FC<WelcomeWorkbenchSectionProps> = ({
  onEnterWorkbench,
}) => {
  return (
    <section id="workbench" className="marketing-section mx-auto max-w-[1240px] px-5 md:px-8">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <div className="marketing-display marketing-index text-[44px] leading-none md:text-[48px]">
            03
          </div>
          <h2 className="marketing-display mt-3 text-[clamp(1.75rem,2.8vw,2.35rem)] leading-[1.12] text-[var(--mk-ink)]">
            <span className="block">你的工作台，</span>
            <span className="block">应该长成你思考的样子。</span>
          </h2>
          <p className="mt-4 text-sm leading-[1.8] text-[var(--mk-ink-soft)] md:text-[15px] md:leading-[1.85]">
            在标签工作台与侧栏编辑室之间切换，选择纸感明暗与图标体系。所有偏好即时生效，进入工作台后继续沿用。
          </p>
          <ul className="mt-6 space-y-2.5">
            {[
              '两种空间骨架，无损切换',
              '纸感浅色 / 深炭书房',
              '图标与侧栏密度可调',
            ].map((item) => (
              <li
                key={item}
                className="flex items-center gap-2.5 text-xs text-[var(--mk-ink-soft)]"
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full border border-[var(--mk-line-strong)]">
                  <Check className="h-2.5 w-2.5 text-[var(--mk-accent)]" />
                </span>
                {item}
              </li>
            ))}
          </ul>
          <button type="button" onClick={onEnterWorkbench} className="marketing-ghost mt-7 text-xs">
            进入网页演示
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="lg:col-span-7">
          <div className="marketing-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-[var(--mk-line)] bg-[var(--mk-surface-2)]/55 px-4 py-3 md:px-5">
              <span className="inline-flex items-center gap-2 font-mono text-2xs uppercase tracking-[0.14em] text-[var(--mk-muted)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--mk-accent)]" />
                Live preview · 实时定制
              </span>
              <span className="text-2xs text-[var(--mk-muted)]">偏好自动保存 · 进入工作台继续沿用</span>
            </div>
            <div className="p-4 md:p-5">
              <WorkbenchCustomizer
                className="border-0 bg-transparent p-0 dark:bg-transparent"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
