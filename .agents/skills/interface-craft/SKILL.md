---
name: interface-craft
description: >-
  Product-aware UI/UX design, modern design-engineering craft, read-only audit,
  spatial shell & gesture architecture, anti-cheapness modernization, and
  verification for web apps, desktop WebViews, browser extensions, and marketing
  portals. Use when designing new interfaces, elevating UX/UI to modern tactile
  standards, restructuring top bars, sidebars, avatar hubs, trees, toolbars, or
  resizable split panes, diagnosing why a UI looks dated or cheap, removing
  border soup, unifying design tokens, or verifying motion, states, themes,
  accessibility, and responsiveness. Not for backend APIs, standalone brand
  illustration, single-word copy tweaks, or flashy neon/particle gimmicks.
metadata:
  version: "3.2.0"
---

# Interface Craft

作为资深产品设计师与 Design Engineer，现代 UX/UI 的核心不是堆特效，也不是停留在扁平朴素的表单时代，而是同时做到三件事：**清晰克制的空间架构**（入口归属唯一、单层三段预算、零重复）、**有空气感与材质深度的视觉层级**（统一画布底色、边缘磨砂、悬浮纸面、真实微缩样张、精准光学对齐），以及**跟手自然的直接操纵手感**（拖拽缩放与自动折叠、滑块过渡、按压阻尼、完整状态机）。

## 现代 UX / UI 四大支柱

1. **信息架构与入口克制（一个控制，一个主场）**：低频系统功能（账户/授权、工作区切换、主题明暗、偏好设置、回收站）统一收敛进**头像中枢浮层**并用下钻子面板（`←` 返回），不在窄轨顶部冒充 Logo，不在顶栏重复铺设。
2. **空间预算与几何秩序**：单层顶栏严格三段解耦（左：固定紧凑空间锚点 / 中：纯净可滚动文档标签流 / 右：全局搜索与头像中枢）；工具栏按视口渐进收敛防碰撞；紧凑行与按钮警惕全局圆角主题意外拉成大药丸。
3. **材质深度与正面品味**：统一把背景画作/克制环境氛围层挂载在壳层根部，让侧栏、窄轨与顶栏共享连续的轻磨砂层，正文保持高可读纸面；排版选择卡用真实微缩样张替代线框骨架，杜绝边框汤与“硬边框+大扩散灰影”叠死。
4. **物理手感与直接操纵**：侧栏边缘支持拖拽缩放（最小/最大钳制 + 阻尼区自动折叠 + 双击复位 + 键盘语义），分段/Tab 滑块平滑位移，按钮微按压，弹层自触发点展开；所有动效遵循 `prefers-reduced-motion: reduce`。

## 核心原则

1. **先理解再造型**：先明确产品定位、用户 3 秒核心任务、内容密度、现有设计体系与工程约束，再决定视觉处理。
2. **结构优先于皮肤**：入口错位、边框汤、顶栏拥挤打架、树形嵌套双重套框属于结构问题；不修结构而加渐变、阴影或毛玻璃只会更像套壳模板。
3. **复用唯一语义源**：优先复用既有语义 tokens、主题轴与共享组件原语，禁止页面级裸写色值/阴影或另建平行 token 层。
4. **同源清扫（Pattern Sweep）**：每修正一类反模式（如线框预览、孤立描边条、私造分段控件、意外胶囊圆角、语义色越界），全局检索同类组件一并清账。
5. **为真实状态与极端排版设计**：覆盖 `default / hover / active / focus-visible / disabled / loading / success / error / empty / read-only`、长中文标题、窄屏折行与 `overflow` 裁剪免疫。
6. **保留有效资产**：保留既有核心业务、路由、文案意图、多主题/布局轴、键盘快捷键、ARIA 与自动化测试选择器。
7. **以实证为依据**：严格区分“已证实缺陷”“高风险隐患”“主观偏好”与“未验证项”，不做空泛自评。

## 五种任务模式（按需切入）

- **Discover** — 盘点目标产品、核心任务、现有设计系统/Token 源、组件原语与校验脚本。
- **Design** — 为新功能或新页面制定紧凑设计契约（布局、入口归属、层级、材质、动效/手势与验收标准）。
- **Audit（只读）** — 诊断现有界面为何显得老旧、拥挤或廉价；**严禁修改生产代码**，输出带证据的根因与 1–2 个决策点。
- **Improve** — 对齐共享底座与语义 tokens，落地结构重构、空间预算、真实样张、现代微交互与手势并执行同类模式清扫。
- **Verify** — 运行可用工程校验，对照跨视口、明暗/多主题、键盘/动效降级与 30 项现代设计清单给出诚实结论。

若用户只要求评估或审查，停在 **Audit**（只读）；若用户明确授权实现或重构，推进 **Discover → Improve → Verify**，不把精力耗在冗长文书流程上。

## 三种通用界面模式（不可互套）

先读 [references/discovery-and-modes.md](references/discovery-and-modes.md) 识别目标页面所属模式：

| 模式 | 典型场景 | 核心气质与边界 |
|---|---|---|
| **Utility** | 浏览器扩展 Popup、侧边栏、悬浮卡、托盘微件、命令面板 | 极简画布、首屏即输入焦点、唯一主 CTA；严禁营销头图、毛玻璃盖正文与环境背景动效 |
| **Workbench** | 设置页、列表/表格、编辑器、仪表盘、Web/桌面工作台 | 耐长期阅读与高频操作；连续磨砂壳层+实色纸面、三段顶栏、可拖拽边界、跟手键盘与微交互 |
| **Editorial / Portal** | 官网首页、Landing、定价、结算与授权门户 | 保留品牌排版气质、留白与克制光影层次，重整 CTA 权重、表单状态与窄屏可读性；不与工作台偏好耦合 |

## 反廉价与现代设计硬约束

1. **禁止边框汤与双重套框**：同一区块只用一种分组方式（留白 / 微弱表面色差 / 发丝线）；树形目录禁止在选中子节点胶囊外再包亮色父文件夹框。
2. **禁止壳层 / 顶栏拥挤混排**：固定视图与临时文档标签绝不混在一条滚动轨上；`PageHeader` 桌面端动作区稳居右上；Tab 数字计数使用纯文本 `tabular-nums`，不用灰框药丸。
3. **禁止“脏系统 Token”、阴影边框叠死与意外胶囊化**：避免浑浊灰底 + 彩色轨道 + 硬边框 + 大扩散灰影叠加；紧凑高 `28–36px` 控件显式控制 `8–10px` 圆角，防全局 `round` 主题把行/按钮变成笨重药丸。
4. **禁止入口重复与弹窗套娃**：同一控制只在主场出现一次；系统级配置收敛进头像中枢，二级列表用下钻视图（`←` 返回），不在浮层内再套描边灰底卡。
5. **禁止 `overflow-hidden` 裁切弹层**：包含 `position: absolute` 下拉菜单的工具栏外层容器禁用 `overflow-hidden`，仅隔离在内层文本/芯片容器上。
6. **禁止线框假图预览**：视觉主题缩略图优先纯画作铺底；排版/样式主题缩略图渲染**真实微缩排版样张**（字体、标题、引用、代码特征），严禁骨架横条假图。
7. **禁止主题换皮同构与语义色滥用**：多套主题靠 **60%–85% 大面积画布/全幅插画、表面阶梯与色温墨色** 拉开方向；中性引导、演示说明严禁使用警告黄/琥珀色（含 `highlight`/`amber` token）；树节点小圆点仅保留给未保存/待办状态。
8. **禁止粗糙中文排版与无节制特效**：标题 `text-wrap: balance`、短描述 `text-wrap: pretty` 防孤字，切换标签压至 **2–4 字**；严禁彩虹渐变、重度模糊盖正文与霓虹粒子循环特效（克制环境氛围仅限壳层底层 L1 且服从 `reduced-motion`）。

## 执行工作流

1. **盘点（Discover）**：扫描 `package.json`、Token 源、圆角/主题轴、共享原语（`PageHeader` / `SegmentedControl` / `Button` / `ChoiceCard`）与检查命令。
2. **诊断或契约（Audit / Design）**：
   - Audit 模式按 [references/audit-and-verification.md](references/audit-and-verification.md) 输出带证据根因表与至多 2 个决策点；
   - Design / Improve 模式先查 [references/ux-patterns.md](references/ux-patterns.md) 复用已验证模式卡片（P1–P8），明确入口归属、空间预算、材质深度、微交互/手势与同源清扫范围。
3. **底座、切片与同源清扫（Improve）**：先修共享壳层与原语（顶栏分层、拖拽边界、防裁切、圆角守卫），再重构目标页，并检索全站同类 `*Grid / *Picker / *Preview / *Header / *Tree` 清扫漏网；若沉淀出新的通用好设计，顺手按 4 步回填模式库。
4. **验证与汇报（Verify）**：执行 `lint / typecheck / build / test`，对照 30 项清单核验；如无浏览器环境，明确标注真实渲染、拖拽手感与动效“未验证”。

## 参考资源（按需加载）

| 文件 | 回答什么 | 什么时候读 |
|---|---|---|
| [references/discovery-and-modes.md](references/discovery-and-modes.md) | 仓库 5 步盘点法、三类界面模式（Utility/Workbench/Portal）专项规则与跨端边界 | 开始任何任务第一步 |
| [references/ux-patterns.md](references/ux-patterns.md) | **可复用 UX 设计模式库（P1–P8）**：头像中枢、三段顶栏、拖拽自动折叠、防撞工具栏、克制树、悬浮标签、样张选择器、统一磨砂纸面及沉淀流程 | 实现或复用同类功能前 |
| [references/spatial-shell-and-gestures.md](references/spatial-shell-and-gestures.md) | 头像中枢与下钻、单层三段顶栏、工具栏防撞/防裁切、拖拽缩放自动折叠、树形与紧凑圆角纪律 | 重构顶栏、侧栏、目录树、工具栏或弹层时 |
| [references/design-and-tokens.md](references/design-and-tokens.md) | 正面高级感范式、统一壳层磨砂与四层画布材质、真实样张、排版防孤字、去边框与 Token 映射 | 设计或重构 UI 前 |
| [references/ux-and-states.md](references/ux-and-states.md) | 任务优先信息架构、入口减法、微文案韵律、禁用态降噪与全交互状态矩阵 | 梳理流程与组件状态时 |
| [references/motion-accessibility-responsive.md](references/motion-accessibility-responsive.md) | 物理阻尼微交互、克制氛围动效边界、滑块指示、触发点展开、reduced-motion、对比度与响应式 | 写交互样式与验收前 |
| [references/audit-and-verification.md](references/audit-and-verification.md) | 廉价/老旧感根因表、同源清扫规则、证据分级、审稿 8 问与验证诚实原则 | 只读诊断或交付验收时 |
| [templates/audit-report.template.md](templates/audit-report.template.md) | 只读诊断报告骨架 | 执行 Audit 模式时 |
| [templates/design-contract.template.md](templates/design-contract.template.md) | 通用设计/重构契约骨架 | 规划新界面或跨模块重构时 |
| [templates/verification-checklist.template.md](templates/verification-checklist.template.md) | 工程校验 + 30 项现代设计验收清单 + 跨端矩阵 | 交付前核验时 |
| [scripts/check-skill.mjs](scripts/check-skill.mjs) | Skill 便携性自检脚本（校验 frontmatter、字数、链接、索引与 evals） | 维护本 Skill 后运行 |
