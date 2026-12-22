import React from 'react';
import {
  MechanismStepCard,
  type MechanismStepId,
} from './MechanismStepCard';

const STEPS: Array<{
  id: MechanismStepId;
  index: string;
  label: string;
  title: string;
  body: string;
}> = [
  {
    id: 'capture',
    index: '01',
    label: 'Capture',
    title: '先接住，再整理。',
    body: '小记不要求标题、目录或格式。先写下来，等它长成一篇笔记，再决定它属于哪里。',
  },
  {
    id: 'version',
    index: '02',
    label: 'Version',
    title: '每一次保存，都是一个可回去的版本。',
    body: '按一次保存，就是一次提交。时间线把改动、分支与快照留在本地，你可以随时回到任何一个昨天。',
  },
  {
    id: 'diff',
    index: '03',
    label: 'Diff',
    title: '行级 Diff，原地看清改动。',
    body: '改动在正文里展开，不用切换工具，也不用回忆上一版。接受、回退与分支探索都发生在同一个文件里。',
  },
  {
    id: 'markdown',
    index: '04',
    label: 'Markdown',
    title: '纯 Markdown，随时带走。',
    body: '正文是普通的 .md 文件，数据库藏在 .keep/。没有私有格式，没有被锁住的导出。',
  },
];

export const WelcomeMechanismsSection: React.FC = () => {
  return (
    <section
      id="mechanisms"
      className="border-t border-[var(--mk-line)] bg-[var(--mk-surface)]/45"
    >
      <div className="marketing-section mx-auto max-w-[1240px] px-5 md:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <div className="flex items-end gap-4">
              <span className="marketing-display marketing-index text-[48px] leading-none">
                02
              </span>
              <span className="marketing-label pb-1.5">How it works · 作业规程</span>
            </div>
            <h2 className="marketing-display mt-4 text-balance text-[clamp(1.9rem,3vw,2.75rem)] leading-[1.1] text-[var(--mk-ink)]">
              <span className="block">从捕捉到版本，</span>
              <span className="block">四个动作就够了。</span>
            </h2>
            <p className="mt-4 max-w-[38ch] text-sm leading-[1.85] text-[var(--mk-ink-soft)]">
              不是四套工具，而是一条留在本地的写作路径。每一步都直接落在你的文件夹里。
            </p>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--mk-line)] pt-4 font-mono text-2xs text-[var(--mk-muted)]">
              <span>01 Capture</span>
              <span>02 Version</span>
              <span>03 Diff</span>
              <span>04 Markdown</span>
            </div>
          </div>

          <div className="mk-process-rail lg:col-span-8">
            {STEPS.map((step) => (
              <div key={step.id} className="relative">
                <span className="mk-step-dot" aria-hidden="true">
                  {step.index}
                </span>
                <MechanismStepCard {...step} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
