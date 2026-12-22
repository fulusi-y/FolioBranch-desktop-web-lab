import React from 'react';

const PRINCIPLES = [
  {
    index: '01',
    label: '文档',
    title: '纯 GFM Markdown',
    body: '任何编辑器都能打开，不被私有格式锁住。',
  },
  {
    index: '02',
    label: '版本',
    title: '保存即提交',
    body: '时间线、分支与行级 Diff 都留在本地。',
  },
  {
    index: '03',
    label: '目录',
    title: '一个普通文件夹',
    body: '没有账户墙、同步等待或隐藏的导出按钮。',
  },
];

export const WelcomeProductSection: React.FC = () => {
  return (
    <section id="product" className="marketing-section-tight mx-auto max-w-[1240px] px-5 md:px-8">
      <div className="mx-auto max-w-[880px] text-center">
        <div className="marketing-label">01 · 产品主张</div>
        <h2 className="marketing-display mx-auto mt-4 text-balance text-[clamp(1.8rem,3.7vw,3rem)] leading-[1.08] text-[var(--mk-ink)]">
          <span className="block">写作工具不该把你的句子，</span>
          <span className="block">变成它的资产。</span>
        </h2>
        <p className="mx-auto mt-5 max-w-[62ch] text-pretty text-sm leading-[1.9] text-[var(--mk-ink-soft)] md:text-[15px]">
          云端笔记很方便，但方便不该以交出所有权为代价。FolioBranch
          把文档、版本库与数据库都放回你的文件夹：你随时能打开、备份、迁移，也能在十年后仍然读懂它。
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-[1040px] gap-x-8 border-t border-[var(--mk-line-strong)] md:grid-cols-3">
        {PRINCIPLES.map((item) => (
          <article
            key={item.index}
            className="border-b border-[var(--mk-line)] py-5 md:border-b-0 md:py-6"
          >
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-2xs tabular-nums text-[var(--mk-accent)]">
                {item.index}
              </span>
              <span className="marketing-label">{item.label}</span>
            </div>
            <h3 className="marketing-display mt-3 text-[21px] leading-[1.25] text-[var(--mk-ink)] md:text-[23px]">
              {item.title}
            </h3>
            <p className="mt-2 max-w-[32ch] text-xs leading-[1.85] text-[var(--mk-ink-soft)] md:text-sm">
              {item.body}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
};
