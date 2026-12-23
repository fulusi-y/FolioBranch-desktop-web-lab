# Interface Craft

**通用、项目无关的产品级 UI/UX 设计、反廉价诊断、工程化重构与验收入口 Skill。**

将产品语境驱动的五模式设计工作流（Discover / Design / Audit / Improve / Verify），与反廉价结构标准、语义 Token 治理及多端验收体系集成为单一 Skill，适用于任何 Web 应用、SaaS 工作台、桌面 WebView、浏览器扩展或品牌官网。

## 能力范围

- **Discover**：自动盘点目标仓库设计系统、语义 Token 源、共享原语、主题轴与校验脚本。
- **Design**：从零规划页面信息架构、视觉方向与设计契约，不套用千篇一律的模板。
- **Audit（只读）**：在改代码前定位“廉价感 / 后台表单感”的根因，区分结构缺陷与皮肤问题，用文件/截图/状态证据说话。
- **Improve**：基于项目既有 Token 与原语实施结构降噪、真实排版样张、物理微交互、同源组件清扫与完整状态落地。
- **Verify**：对照 30 项现代设计验收清单、响应式断点、拖拽手势、主题明暗、键盘焦点与自动化命令诚实核验。

## 目录结构

```text
interface-craft/
├── SKILL.md
├── README.md
├── references/
│   ├── README.md
│   ├── discovery-and-modes.md
│   ├── ux-patterns.md
│   ├── spatial-shell-and-gestures.md
│   ├── design-and-tokens.md
│   ├── ux-and-states.md
│   ├── motion-accessibility-responsive.md
│   └── audit-and-verification.md
├── templates/
│   ├── README.md
│   ├── audit-report.template.md
│   ├── design-contract.template.md
│   └── verification-checklist.template.md
├── evals/
│   └── trigger_queries.json
└── scripts/
    ├── README.md
    └── check-skill.mjs
```

## 自检

```bash
node .agents/skills/interface-craft/scripts/check-skill.mjs
```
