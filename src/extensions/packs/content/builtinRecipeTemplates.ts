import type { TemplateDefinition } from '../../contracts/content';

export const BUILTIN_RECIPE_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'recipe-essay',
    name: '文章 / Essay',
    description: '编辑式长文：导语、目录、章节、拉引与结论。',
    body: `:::summary{title="导语"}
用一句话说明这篇文章要解决什么问题。
:::

::toc{depth="2"}

:::section{eyebrow="01 / 背景" title="为什么现在要讨论这件事" lead="先给读者一个进入问题的理由。"}
在这里写背景。

:::

:::section{eyebrow="02 / 观点" title="核心判断" lead="用一句话说出你的判断。"}
在这里展开论证。

:::pullquote{cite="作者 / 访谈 / 数据来源"}
把最值得记住的一句话放在这里。
:::

:::

:::section{eyebrow="03 / 结论" title="下一步" lead="把读者带到一个明确的落点。"}
在这里写结论。
:::
`,
  },
  {
    id: 'recipe-product-brief',
    name: '产品方案',
    description: '封面、摘要、指标、问题、方案分栏与结论。',
    body: `::cover{}

:::summary{title="摘要"}
用一句话说明要解决的问题与方案。
:::

:::stats{title="关键指标"}
- **0→1** 目标
- **3** 关键阶段
- **1** 核心指标
:::

:::section{eyebrow="01 / 问题" title="用户现在遇到什么" lead="先对齐问题，再谈方案。"}
在这里写问题背景与证据。

:::

:::section{eyebrow="02 / 方案" title="我们怎么做" lead="用一句话概括方案。"}
在这里写方案。

:::split{side="left" ratio="landscape"}
在这里写图片右侧的说明。
:::

:::

:::section{eyebrow="03 / 结论" title="决策与下一步" lead="明确要做什么、谁来做。"}
在这里写结论。
:::
`,
  },
  {
    id: 'recipe-tutorial',
    name: '教程 / 操作手册',
    description: '目录、准备、步骤卡、截图与验证清单。',
    body: `::toc{depth="3"}

:::section{eyebrow="准备" title="开始之前" lead="说明前提、权限与所需材料。"}
- 前提条件：
- 预计耗时：
:::

:::steps{title="操作步骤"}
1. 第一步
2. 第二步
3. 第三步
:::

:::section{eyebrow="验证" title="如何确认成功" lead="给读者一个可检查的结果。"}
- [ ] 检查项
- [ ] 检查项
:::
`,
  },
  {
    id: 'recipe-retro-report',
    name: '复盘 / 报告',
    description: '结论、指标、目标、结果、拉引与下一步。',
    body: `:::summary{title="结论"}
用一句话说明这次复盘最重要的结论。
:::

:::stats{title="关键指标"}
- **0%** 目标完成
- **0** 关键问题
- **0** 待办
:::

:::section{eyebrow="01 / 目标" title="原本要达成什么" lead="回到最初的目标与约束。"}
在这里写目标。
:::

:::section{eyebrow="02 / 结果" title="实际发生了什么" lead="用事实和数据说话。"}
在这里写结果。
:::

:::pullquote{cite="团队复盘"}
把最值得记住的经验放在这里。
:::

:::section{eyebrow="03 / 下一步" title="接下来做什么" lead="把经验转成行动。"}
- [ ] 行动项
:::
`,
  },
  {
    id: 'recipe-research',
    name: '研究长文',
    description: '摘要、目录、研究问题、证据、拉引与结论。',
    body: `:::summary{title="摘要"}
用三句话概括问题、方法与结论。
:::

::toc{depth="3"}

:::section{eyebrow="01 / 问题" title="研究问题" lead="明确本文要回答什么。"}
在这里写研究问题与边界。
:::

:::section{eyebrow="02 / 证据" title="材料与方法" lead="说明证据从哪里来。"}
在这里写材料与方法。
:::

:::pullquote{cite="来源"}
把一条关键证据或判断放在这里。
:::

:::section{eyebrow="03 / 结论" title="结论与限制" lead="区分确定结论与未决问题。"}
在这里写结论。
:::
`,
  },
  {
    id: 'recipe-photo-essay',
    name: '摄影 / 记录',
    description: '封面、Justified 照片墙、图注与文字段落。',
    body: `::cover{}

::::gallery{layout="justified" title="照片墙"}
::::

:::section{eyebrow="记录" title="拍摄笔记" lead="写下时间、地点与当时的感觉。"}
在这里写一段文字。

用图注补充照片没有说出的信息。
:::
`,
  },
];
