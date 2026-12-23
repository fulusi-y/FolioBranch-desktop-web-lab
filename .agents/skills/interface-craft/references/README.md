# References 索引

按任务模式按需读取，避免一次加载全部文档。

| 文件 | 用途 | 适用阶段 |
|---|---|---|
| [discovery-and-modes.md](discovery-and-modes.md) | 目标仓库盘点、Utility / Workbench / Editorial Portal 三模式规则与专项指南 | Discover / 开始前必读 |
| [ux-patterns.md](ux-patterns.md) | **可复用 UX 设计模式库（P1–P8）**：同类功能直接复用的交互蓝图、手感参数、避坑清单与新模式沉淀流程 | Design / Improve 同类功能 |
| [spatial-shell-and-gestures.md](spatial-shell-and-gestures.md) | 头像中枢与下钻、单层三段顶栏、工具栏防撞/防裁切、拖拽缩放自动折叠、树形与紧凑圆角纪律 | 重构顶栏 / 侧栏 / 目录树 / 工具栏 |
| [design-and-tokens.md](design-and-tokens.md) | 空间节奏、统一壳层磨砂与四层画布材质、去边框、语义色诚实、通用 Token 映射与例外协议 | Design / Improve |
| [ux-and-states.md](ux-and-states.md) | 任务流、信息减法、禁用态处理与全交互状态矩阵 | Design / Audit / Improve |
| [motion-accessibility-responsive.md](motion-accessibility-responsive.md) | 动效时长与缓动、克制氛围边界、拖拽零粘滞、降级、对比度、键盘焦点与响应式防溢出 | Improve / Verify |
| [audit-and-verification.md](audit-and-verification.md) | 廉价/老旧感根因分类、证据分级、审稿 8 问与验证诚实规范 | Audit / Verify |

## 维护规则

- 本 Skill 保持**完全通用、项目无关**，严禁硬编码特定业务仓库名、目录路径或私有样式变量。
- 新增或重命名文件时，同步更新本索引、`SKILL.md` 资源表与 `scripts/check-skill.mjs`。
- 变更核心原则后运行 `node .agents/skills/interface-craft/scripts/check-skill.mjs` 校验完整性。
