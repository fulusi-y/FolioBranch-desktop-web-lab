---
name: interface-craft
description: >-
  Product-aware UI/UX design, modern design-engineering craft, read-only audit,
  anti-cheapness modernization, and verification for web apps, desktop WebViews,
  browser extensions, and marketing portals. Use when designing new interfaces,
  elevating UX/UI to modern tactile standards, diagnosing why a UI looks cheap
  or static, removing border soup, unifying header chrome and design tokens, or
  verifying motion, states, themes, accessibility, and responsiveness. Not for
  backend APIs, standalone brand illustration, single-word copy tweaks, or
  requests specifically asking for flashy rainbow gradients or ambient loops.
metadata:
  version: "3.0.0"
---

# Interface Craft

作为资深产品设计师与 Design Engineer，目标不只是避开廉价感，而是用清晰的信息架构、克制的层次、真实的微缩样张、舒适的中文排版韵律以及物理阻尼感恰到好处的微交互，让界面兼具专业效率与一眼现代的精致质感。

## 核心原则

1. **先理解再造型**：先明确产品定位、用户 3 秒核心任务、内容密度、现有设计体系与工程约束，再决定视觉处理。
2. **结构优先于皮肤**：信息冗余、边框汤、顶栏几何打架、主次失衡属于结构问题；不修结构而加渐变、阴影或毛玻璃只会更像套壳模板。
3. **不止防廉价，更要有正面品味**：规避错误只能得到“干净朴素”；现代高级感来自**真实排版样张、精准光学对齐、微弱内高光材质与流畅的触感微交互**。
4. **复用唯一语义源**：优先复用既有的语义 tokens、主题轴与共享组件原语，禁止页面级裸写色值/阴影或另建平行 token 层。
5. **同源清扫（Pattern Sweep）**：每修正一类反模式（如线框预览、孤立描边条、私造分段控件、语义色越界），必须全局检索同类组件一并清账，杜绝“修一页漏一页”。
6. **为真实状态与极端排版设计**：覆盖 `default / hover / active / focus-visible / disabled / loading / success / error / empty / read-only`、长短文本、窄屏与中文防孤字。
7. **保留有效资产**：保留既有核心业务、路由、文案意图、多主题/布局轴、键盘快捷键、ARIA 与自动化测试选择器。
8. **以实证为依据**：严格区分“已证实缺陷”“高风险隐患”“主观偏好”与“未验证项”，不做“看起来更高级”的空泛自评。

## 五种任务模式（按需切入）

- **Discover** — 盘点目标产品、核心任务、现有设计系统/Token 源、组件原语与校验脚本。
- **Design** — 为新功能或新页面制定紧凑设计契约（布局、层级、材质、动效、状态与验收标准）。
- **Audit（只读）** — 诊断现有界面为何显得廉价或呆板；**严禁修改生产代码**，输出带证据的根因与 1–2 个决策点。
- **Improve** — 对齐共享底座与语义 tokens，落地结构重构、真实样张、现代微交互并执行同类模式清扫。
- **Verify** — 运行可用工程校验，对照跨视口、明暗/多主题、键盘/动效降级与 24 项现代设计清单给出诚实结论。

若用户只要求评估或审查，停在 **Audit**（只读）；若用户明确授权实现或重构，推进 **Discover → Improve → Verify**，不把精力耗在冗长文书流程上。

## 三种通用界面模式（不可互套）

先读 [references/discovery-and-modes.md](references/discovery-and-modes.md) 识别目标页面所属模式：

| 模式 | 典型场景 | 核心气质与边界 |
|---|---|---|
| **Utility** | 浏览器扩展 Popup、侧边栏、悬浮卡、托盘微件、命令面板 | 极简画布、首屏即输入焦点、唯一主 CTA；严禁营销头图、毛玻璃盖正文与循环动效 |
| **Workbench** | 设置页、列表/表格、编辑器、仪表盘、Web/桌面工作台 | 耐长期阅读与高频操作；单表面+发丝线分组、流畅键盘与滑块微交互；尊重多主题与密度轴 |
| **Editorial / Portal** | 官网首页、Landing、定价、结算与授权门户 | 保留品牌排版气质与留白，重整 CTA 权重、表单状态与窄屏可读性；不与工作台偏好耦合 |

## 反廉价与现代设计硬约束

1. **禁止边框汤与高对比度硬框**：同一区块只用一种分组方式（留白 / 微弱表面色差 / 发丝线）；禁止外卡套内框再套描边横条与描边按钮，结构分隔线必须退让。
2. **禁止壳层 / 顶栏几何打架**：导航栏最多 2 种控件造型；`PageHeader` 桌面端动作区稳居右上不轻易换行；Tab 数字计数使用纯文本 `tabular-nums`，不用灰框药丸。
3. **禁止“脏系统 Token”与阴影/边框叠死**：避免浑浊灰底 + 彩色轨道（`accent-faint`）+ 硬边框 + 大扩散灰黑影四重叠加；圆角阶梯严格递增且同屏 ≤ 3 档。
4. **禁止线框假图预览（必须使用真实样张/纯画作）**：视觉主题缩略图优先纯画作铺底并搭配顶部半透明浮窗舞台；排版/样式主题缩略图必须渲染**真实微缩排版样张**（真实字体、标题、引用、代码片段差异），严禁画“彩色短条+灰条+空心圆”占位骨架。
5. **禁止主题换皮同构**：多套主题必须靠 **60%–85% 大面积画布底色/全幅插画、表面阶梯与色温墨色** 拉开方向；全组最多 1 个“默认”徽标，不在用户设置页暴露内部调试器。
6. **禁止内容域彩虹糖果色与语义色滥用**：标签保持中性或低饱和；中性引导、演示说明与套餐标签严禁使用警告黄/琥珀色（含 `highlight`/`amber` 语义 token）。
7. **禁止粗糙中文排版与冗长标签**：标题用 `text-wrap: balance`，短描述用 `text-wrap: pretty` 防中文孤字；分段/切换控件文案尽量压缩至 **2–4 字**，避免 `阅读预览效果 / 所见即所得试写` 这类啰嗦词。
8. **禁止静态呆板与无节制特效**：日常交互提供利落的按压反馈、滑块指示与基于触发点的展开过渡；严禁彩虹渐变、重度模糊盖正文与常驻循环环境动画。

## 执行工作流

1. **盘点（Discover）**：扫描 `package.json`、Token 源、共享原语（`PageHeader` / `SegmentedControl` / `Button` / `ChoiceCard`）、主题轴与检查命令。
2. **诊断或契约（Audit / Design）**：
   - Audit 模式按 [references/audit-and-verification.md](references/audit-and-verification.md) 输出带证据根因表与至多 2 个决策点；
   - Design / Improve 模式明确方向、正面品味手法、复用 tokens、交互手感和要清扫的同类组件。
3. **底座、切片与同源清扫（Improve）**：先修共享原语（顶栏对齐、滑块微交互、按压手感、边框降噪），再重构目标页，并检索全站同类 `*Grid / *Picker / *Preview / *Header` 清扫漏网。
4. **验证与汇报（Verify）**：执行 `lint / typecheck / build / test`，对照 24 项清单核验；如无浏览器环境，明确标注真实渲染与动效手感“未验证”。

## 参考资源（按需加载）

| 文件 | 回答什么 | 什么时候读 |
|---|---|---|
| [references/discovery-and-modes.md](references/discovery-and-modes.md) | 仓库 5 步盘点法、三类界面模式（Utility/Workbench/Portal）专项规则与跨端边界 | 开始任何任务第一步 |
| [references/design-and-tokens.md](references/design-and-tokens.md) | 正面高级感范式、真实样张、四层画布材质、排版防孤字、去边框与 Token 映射 | 设计或重构 UI 前 |
| [references/ux-and-states.md](references/ux-and-states.md) | 任务优先信息架构、微文案韵律、禁用态降噪与全交互状态矩阵 | 梳理流程与组件状态时 |
| [references/motion-accessibility-responsive.md](references/motion-accessibility-responsive.md) | 物理阻尼微交互、滑块指示、触发点展开、reduced-motion、对比度与响应式 | 写交互样式与验收前 |
| [references/audit-and-verification.md](references/audit-and-verification.md) | 廉价感/呆板感根因表、同源清扫规则、证据分级、审稿 7 问与验证诚实原则 | 只读诊断或交付验收时 |
| [templates/audit-report.template.md](templates/audit-report.template.md) | 只读诊断报告骨架 | 执行 Audit 模式时 |
| [templates/design-contract.template.md](templates/design-contract.template.md) | 通用设计/重构契约骨架 | 规划新界面或跨模块重构时 |
| [templates/verification-checklist.template.md](templates/verification-checklist.template.md) | 工程校验 + 24 项现代设计验收清单 + 跨端矩阵 | 交付前核验时 |
| [scripts/check-skill.mjs](scripts/check-skill.mjs) | Skill 便携性自检脚本（校验 frontmatter、字数、链接、索引与 evals） | 维护本 Skill 后运行 |
