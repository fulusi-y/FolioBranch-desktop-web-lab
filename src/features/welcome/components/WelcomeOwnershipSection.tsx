import React from 'react';
import { FileText, HardDrive, ShieldCheck } from 'lucide-react';

const OWNERSHIP_PROOFS = [
  {
    icon: FileText,
    title: '纯 GFM Markdown 正文',
    body: '任何编辑器都能打开，不被私有格式锁住。',
  },
  {
    icon: HardDrive,
    title: '数据库藏在 .keep/',
    body: '版本、索引与标签在工作区内部，不污染正文目录。',
  },
  {
    icon: ShieldCheck,
    title: '可整库打包导出',
    body: '换电脑、归档或迁移，只需要复制一个文件夹。',
  },
];

export const WelcomeOwnershipSection: React.FC = () => {
  return (
    <section
      id="ownership"
      className="border-y border-[var(--mk-line)] bg-[var(--mk-surface)]/45"
    >
      <div className="marketing-section mx-auto max-w-[1240px] px-5 md:px-8">
        <div className="max-w-[900px]">
          <div className="marketing-display marketing-index text-[44px] leading-none md:text-[48px]">
            04
          </div>
          <h2 className="marketing-display mt-3 max-w-[900px] text-balance text-[clamp(1.9rem,3vw,2.75rem)] leading-[1.1] text-[var(--mk-ink)]">
            你的数据，应该有一个看得见的地址。
          </h2>
          <p className="mt-4 max-w-[62ch] text-sm leading-[1.85] text-[var(--mk-ink-soft)] md:text-[15px]">
            FolioBranch 不把笔记放进云端数据库。每个工作区都是你选择的文件夹，正文、版本与索引都在里面。
          </p>
        </div>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <pre className="marketing-code ui-proof-plate mk-proof-frame overflow-x-auto p-5 pb-8 pr-9 pt-8 text-xs leading-7 md:p-6 md:pb-9 md:pr-11 md:pt-9 lg:col-span-7">
{`~/Documents/FolioBranch
├─ workspaces/
│  └─ personal/
│     ├─ 写作/
│     │  ├─ 关于注意力的三种练习.md
│     │  └─ 读者视角.md
│     └─ .keep/
│        └─ gitkeep.db
└─ exports/
   └─ foliobranch-2026-12-07.zip`}
          </pre>

          <div className="border-t border-[var(--mk-line-strong)] lg:col-span-5">
            {OWNERSHIP_PROOFS.map(({ icon: Icon, title, body }, index) => (
              <article
                key={title}
                className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3 border-b border-[var(--mk-line)] py-4 last:border-b-0"
              >
                <span className="pt-0.5 font-mono text-2xs tabular-nums text-[var(--mk-muted)]">
                  0{index + 1}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--mk-accent)]" />
                    <h3 className="text-sm font-semibold text-[var(--mk-ink)]">{title}</h3>
                  </div>
                  <p className="mt-1.5 text-xs leading-[1.8] text-[var(--mk-ink-soft)]">{body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
