# GitKeep 项目规格书（Vibe Coding 版）

| 项 | 值 |
| --- | --- |
| 版本 | v1.0 |
| 日期 | 2026-12-05 |
| 状态 | 定稿（基于六轮设计迭代与一个可运行原型的完整验证） |
| 用途 | 作为 AI 编码代理（vibe coding）生成整个项目的唯一事实来源（Single Source of Truth） |

**给 AI 代理的使用说明**：本文档自包含，无需其它上下文即可构建整个项目。生成顺序建议：先读第 5 节（信息架构）与第 9 节（数据模型）搭骨架，再按第 12 节里程碑逐模块实现，每个阶段跑通第 13 节对应验收项。与本文档冲突的实现一律以本文档为准；文档内部冲突时，停下提问。术语纪律：严格使用第 4 节术语表中的专业命名，禁止回退到口语表述（尤其禁止把「即时渲染」叫回「所见即所得」）。

---

## 1. 项目描述

**一句话**：GitKeep 是一个自托管的个人「小记 + 笔记」应用——把 git 的版本语义装进 Google Keep 式的随手记身体里：每条小记、每篇笔记都是一个仓库，写就是工作树，关就是自动存档，删进回收站，历史永远可回溯。

**一段话**：它同时解决两件互相拖后腿的事——「随手捕获」要快到没有摩擦（打开即写、回车即存、不打断思路），「沉淀整理」要专注干净（画布最大化、顶部零干扰、Markdown 认真书写）。GitKeep 用一张同构的数据表承载两种形态：小记（memo）走对话框与捕捉面，捕捉即提交；笔记（note）走编辑器工作区，草稿防抖落工作树、边界自动存档、里程碑手动存档。所有版本语义（分支、提交、版本标记、内容寻址哈希、软删除回收站）在数据库层以 git 的方式建模，用户不需要会 git——「存档」是唯一需要主动认识的动词。名字是三重的：git（版本语义）+ Keep（捕捉手感）+ `.gitkeep`（空目录的存在声明）。

## 2. 产品定位

### 2.1 目标用户与场景

- 记录密集型个人用户：开发者、写作者、研究者、学生。
- 典型场景：① 代码灵感闪现，3 秒内捕获成小记；② 晚间把多条小记整理成长文笔记，边写边有版本节点；③ 写了三稿方案，想回到昨天的第二稿；④ 删错了东西，要能找回；⑤ 数据必须在自己手里，随时 git clone 走人。

### 2.2 差异化

| 产品 | 捕捉手感 | 版本语义 | 存储与主权 | GitKeep 的差异 |
| --- | --- | --- | --- | --- |
| Google Keep | 优秀 | 无 | 云端私有 | 保留同等手感，加上仓库级历史 |
| Obsidian | 一般 | 插件补足，弱 | 本地 MD 文件 | 捕捉与版本是一等公民，不是插件 |
| Notion | 中等 | 页面历史 | 云端块数据库 | 数据是 MD 纯文本，自托管 |
| memos（自托管） | 优秀 | 无 | 自托管 | 补上 git 式版本与回收站 |
| 语雀 | 中等 | 草稿/历史 | 云端富文本 | 拒绝富文本存储，保 MD 纯度 |

**价值主张**：捕捉零摩擦 · 画布零干扰 · 版本零心智负担 · 数据零绑架。

### 2.3 非目标（v1 明确不做）

多人协作与权限、双向链接与知识图谱、真正的富文本存储（见第 4.2 节）、移动端原生 App、端到端加密、插件市场（只提供进程内注册表，不做分发）。以上均为「不做」，不是「后补」。

## 3. 设计原则

以下原则是六轮迭代沉淀的硬约束，生成的代码必须能逐条对应：

1. **同构单表**：小记与笔记底层完全同构——同一张 `Note` 表，`type` 字段判别（`memo | note`），分支 / 提交 / 版本标记 / 标签 / 软删除全部共享。两者的 UX 差异不散落在组件里，全部收敛在唯一的形态档案 `DOC_KINDS`（见 9.2）。
2. **骨架 / 形态分层**：视图（今日 / 小记 / 笔记 / 时间线 / 回收站）是站点骨架，固定，不开放扩展；形态层（编辑器 / 捕捉面 / MD 主题）是用户偏好，全部注册表化、可插拔。设置页只呈现形态层。
3. **形态与主题正交**：编辑器回答「怎么编辑」，MD 主题回答「渲染出来长什么样」。即时渲染 + 任何主题都是合法组合；换形态不换数据，换主题不换内容。
4. **画布至上 / 顶部留空**：文档名称只出现在标签页上，工作区顶部不得渲染任何常驻元素——无标题行、无元数据、无控件。一切控件收进悬浮工具条（hover 唤起）。
5. **懒添加**：低频视图按需出现——设置页以标签形式打开，用完关闭；不占常驻导航。
6. **辅助降级**：时间线、回收站是派生的辅助视图，挂在笔记空间左栏与文件夹同级的「辅助」组，不进顶级导航。
7. **元数据是 schema 不是偏好**：文档元数据的字段集是数据模型规范（固定），呈现形式唯一（信息弹窗）。形式唯一即无可定制维度，因此设置页不设「文档头部」分节。
8. **存储即 Markdown**：一切输入形态最终归一为 MD 纯文本（清单捕捉面提交时序列化为任务行 `- [ ]`）。git diff 可读性、任何编辑器可裸读，优先于一切编辑体验。
9. **git 语义显性但无门槛**：内部完整建模 git，界面上只保留「存档」一个主动动词；边界存档全自动。

## 4. 术语表与概念澄清

### 4.1 术语表

| 术语 | 英文 / 代码标识 | 定义 |
| --- | --- | --- |
| 小记 | memo | `type='memo'` 的短内容。对话框创建、捕捉即提交、平铺浏览、标签过滤，不进文件夹。 |
| 笔记 | note | `type='note'` 的结构化 MD 文档。编辑器工作区书写、文件夹归档、多标签常驻。 |
| 形态档案 | DOC_KINDS | memo / note 两种类型的差异单点定义（名称、色、能否归夹、创建形态、一句话定位）。 |
| 仓库 | repository | 一条小记或一篇笔记的隐喻身份：拥有分支、提交、版本标记。 |
| 工作树 | worktree | `Note.title` / `Note.content` 字段——永远镜像 `activeBranch` 的 HEAD 提交。 |
| 提交 / 存档 | commit / archive | `Commit` 记录，携带完整快照。自动的叫边界存档（`isAuto=true`），手动的叫里程碑存档（`isAuto=false`）。 |
| 分支 | branch | 笔记内的并行线（main / draft…），默认 main。 |
| 版本标记 | tag | `Tag` 记录——钉在某个提交上的命名标记（如「终稿」）。注意与「标签 label」是两个概念。 |
| 标签 | label | Keep 式分类标签（如 #灵感 #工作），`Label` + `NoteLabel` 多对多。 |
| 文件夹 | folder | 显式数据库实体（非路径前缀），支持嵌套与软删除；仅笔记使用。 |
| 结构事件 | event | 工作区级「提交」：建夹、移动、删除、恢复、升级等结构性操作，与笔记级提交合流成全局时间线。 |
| 时间线 | timeline | 提交 + 结构事件按日分组的合流视图。全局时间线在笔记空间；单文档时间线在工作区面板。 |
| 捕捉面 | capture surface | 小记输入区的形态插件（速写 / 速记 / 清单），注册表管理。 |
| 编辑器形态 | editor form | 笔记正文的编辑范式插件（源码 / 分屏 / 即时渲染 / 预览），注册表管理。 |
| 即时渲染 | live rendering | 一种编辑形态：光标所在段显示源码，其余段即时渲染成排版结果；存储仍是 MD。 |
| MD 主题 | md theme | 渲染样式包（Tailwind prose 调制 + CSS 片段），注册表管理。 |
| 升级 / 降级 | promote / demote | 小记转笔记（保留仓库与历史）/ 笔记转小记。 |

### 4.2 概念澄清：「所见即所得」的正确工程表述

「所见即所得 MD」是用户的通俗说法，工程上有两条必须严格区分的路线：

| 路线 | 数据形态 | 编辑与呈现 | 代表 | GitKeep 态度 |
| --- | --- | --- | --- | --- |
| 即时渲染编辑器（Instant / Live Rendering） | Markdown 纯文本 | 单一画面：光标段源码、其余段渲染；空行分段、写完即成型 | Typora、Obsidian Live Preview | **采用**，作为官方第三种编辑器形态 |
| 富文本编辑器引擎（WYSIWYG Rich-Text Engine） | 结构化文档树（contentEditable / ProseMirror / TipTap），MD 只是导入导出格式 | 块级直接操作、拖拽 | 语雀、Notion | **拒绝**：与 git diff 可读性、MD 可裸读、提交语义三者直接冲突 |

结论与纪律：用户口语中的「所见即所得」在本项目里一律指**即时渲染**。GitKeep 的体验可以向富文本靠拢（即时渲染就是靠拢的方式），但存储永远是 Markdown 纯文本。组件命名必须体现这一纪律：即时渲染内核组件命名为 `LiveMarkdown`（原型中历史命名 `WysiwygMarkdown` 属于待更正项，新项目统一用 `LiveMarkdown`；内部 id 用 `'live'`）。若未来真要引入富文本引擎，走 `registerNoteEditor()` 注册表接入，作为第三种形态插件，不改变存储层——这是架构预留，不是 v1 范围。

引擎选型：官方即时渲染内核建议自研（块切分 + 活动块 textarea + 其余块走主题渲染管道，原型已验证可行，约 300 行）；若评估第三方，候选是 Milkdown（MD-first）与 Vditor（内置 ir 模式），但两者都会引入重依赖，非必要不引入。无论自研还是引入，必须实现 `EditorProps` 契约。

## 5. 信息架构

### 5.1 导航结构（单页应用，唯一常驻导航是顶部标签栏）

```text
GitKeep（顶部标签栏 + 内容区；标签布局持久化到 localStorage）
├─ 今日 Today                     —— 聚合入口：今日速记栏 + 今日新增 + 今日动态
├─ 小记 Memo                       —— type=memo 的世界
│   ├─ 捕捉区 MemoComposer（捕捉面切换 + 颜色 + 标签 + 提交）
│   └─ 卡片墙（置顶优先；颜色 / 标签过滤；点卡片开 MemoDialog）
├─ 笔记 Notes                      —— type=note 的世界
│   ├─ 左栏 FolderRail
│   │   ├─ 文件夹树（嵌套、重命名、移动、拖拽归夹）
│   │   └─ 辅助组（与文件夹同级、同 rail）：
│   │       · 时间线 —— 全局时间线（提交 + 结构事件合流，按日分组）
│   │       · 回收站 —— 软删除的笔记与文件夹，可恢复 / 彻底删除
│   └─ 主区三态：文件夹笔记列表（卡片 / 列表切换） · 时间线流 · 回收站
├─ 文档工作区 doc:<id>（每个打开的笔记一个标签，常驻挂载不卸载）
│   ├─ 顶部：完全留空（无标题行、无元数据、无任何常驻控件）
│   ├─ 悬浮工具条（鼠标进入顶部热区才浮现）：
│   │   编辑器形态切换 · 存档(含未存档标记/丢弃) · 笔记时间线 · 信息(⌘ 弹出元数据) · 颜色 · 更多(置顶/归档/移动/删除/升级)
│   ├─ 编辑区：编辑器形态插件（源码 / 分屏 / 即时渲染 / 预览）
│   └─ 笔记时间线面板：该文档的提交历史、行级 diff、分支切换、版本标记
└─ 设置 Settings（标签化、懒添加、可关闭）
    ├─ 呈现：通用（深浅色、恢复默认） · Markdown 主题（注册表 + 自定义 CSS）
    ├─ 输入形态：编辑器（新文档默认形态） · 小记捕捉（默认捕捉面）
    └─ 其它：关于与扩展（注册表扩展点说明）
```

### 5.2 空间职责与规则

- **顶级导航只有三个内容空间**：今日、小记、笔记。时间线与回收站不进顶级导航（原则 6）。关闭所有标签回落到「今日」。
- **标签即空间**：`today | memo | notes | settings | doc:<noteId>` 都是同一层的标签键；文档标签关闭、笔记删除时自动激活相邻标签。标签栏布局（开过哪些空间、激活哪个、文件夹选中态）持久化，刷新恢复。
- **设置页是标签不是弹窗**：内容多，页面承载；懒添加——点齿轮才出现，用完即关；工作区任意入口可带分节直达（自定义事件驱动）。
- **小记用标签过滤，笔记用文件夹归档**——这是 memo / note 的核心 UX 分工（`DOC_KINDS.canFolder`）。
- **新文档草稿**：`noteId=null` 的工作区标签，首次输入才建仓库（main 分支 + 初始提交）；小记则是对话框，一次捕捉一次提交，不占标签。

## 6. 功能清单

优先级：P0 = 最小闭环（里程碑 M0–M2）；P1 = 完整体验（M3–M4）；P2 = 增强（M5 之后）。

### 6.1 小记捕捉

| 功能 | 级 | 规格要点 |
| --- | --- | --- |
| 捕捉外壳 MemoComposer | P0 | 持有文本 / 颜色 / 标签 / 提交状态；捕捉面无自有状态；提交 POST /api/notes，一次捕捉一次初始提交 |
| 速记面（默认之一） | P0 | 一段纯文本，回车即提交，Shift+Enter 换行 |
| 清单面 | P0 | 一行一事；活动行输入、已成立条目可删；提交前 serialize 为 `- [ ] ` 任务行 |
| 速写面（默认） | P1 | 即时渲染 Markdown，空行分段段落即时成型，⌘/Ctrl+Enter 提交 |
| 颜色与标签 | P0 | 8 色 Keep 色板；标签懒添加（输入即建新标签并持久化） |
| 连续捕捉 | P0 | 提交后焦点回到输入区，清空文本保留颜色 / 标签选择 |
| 快速捕捉对话框 | P1 | 从今日视图 / 顶栏唤起，autoFocus，Esc 关闭 |
| 升级提醒 | P1 | 内容超过阈值（建议 10 行或 400 字）时尾部软提示「升级为笔记」，一键 promote（保留历史） |

### 6.2 小记与笔记浏览

| 功能 | 级 | 规格要点 |
| --- | --- | --- |
| 小记卡片墙 | P0 | 置顶优先 + 时间倒序；颜色、标签 pill、预览文本（首行起 6 行） |
| 小记编辑对话框 | P0 | MemoDialog：改内容即工作树、关闭自动存档；颜色 / 置顶 / 标签 / 删除 / 升级 |
| 标签过滤 | P1 | 小记空间按标签筛选（多选并集） |
| 笔记卡片 / 列表双视图 | P0 | 文件夹内：卡片（颜色 + MD 摘要）或紧凑列表，可切换 |
| 文件夹树 | P0 | 嵌套、重命名、新建、删除（软删）、移动；面包屑显示当前路径；「在当前文件夹新建笔记」 |
| 笔记移动 | P0 | 移动对话框（展平的树 + 缩进层级），或卡片拖拽进文件夹 |
| 搜索 | P1 | 关键词过滤标题 + 内容（前端过滤即可，demo 规模） |
| 置顶 / 归档 | P1 | 卡片菜单与信息弹窗内操作；归档项从主列表隐藏，可在过滤中找回 |

### 6.3 文档工作区（体验核心）

| 功能 | 级 | 规格要点 |
| --- | --- | --- |
| 多标签 + 常驻挂载 | P0 | 每标签一个工作区；隐藏不卸载——草稿、光标、撤销栈在切换间保持 |
| 顶部留空 | P0 | 见验收 A1，最高优先级交互规则 |
| 悬浮工具条 | P0 | 见验收 A2；触屏常驻、键盘 Tab 可达、弹层打开期间锁定可见 |
| 元数据信息弹窗 | P0 | 见验收 A3；唯一呈现形式，设置页无对应分节 |
| 三级保存生命周期 | P0 | 见第 10 节：草稿防抖 → 边界存档 → 里程碑存档 |
| 丢弃未存档修改 | P0 | 工具条「丢弃」按钮：工作树重置回 HEAD（git checkout 语义），带确认 |
| 分支 | P1 | 新建 / 切换（切换前自动 flush 工作树）；main 为默认 |
| 版本标记 | P1 | 钉在提交上的命名标记；在笔记时间线面板管理 |
| 行级 diff | P1 | 提交详情展开行级 LCS diff，+N / −N 统计 |

### 6.4 时间线 / 今日 / 回收站

| 功能 | 级 | 规格要点 |
| --- | --- | --- |
| 全局时间线 | P0 | 提交 + 结构事件合流，按日分组；7 位哈希、图标区分类型；点击条目跳对应笔记（可直达其时间线视图） |
| 笔记时间线面板 | P0 | 单文档提交历史（自动 / 里程碑视觉区分）、恢复到某提交、分支与版本标记 |
| 今日视图 | P0 | 今日速记栏 + 今日新增（小记 + 笔记）+ 今日动态（今日提交与事件） |
| 回收站 | P0 | 软删除的笔记与文件夹；恢复（note_restored / folder_restored 事件）；彻底删除（结构事件保留，人话快照仍在时间线可读） |

### 6.5 形态层（三大注册表）

| 功能 | 级 | 规格要点 |
| --- | --- | --- |
| 编辑器注册表 + 4 官方形态 | P0 | 源码 / 分屏 / 即时渲染 / 预览；契约与扩展 API 见第 7 节 |
| 即时渲染内核 | P1 | LiveMarkdown 组件，同时服务笔记编辑器与速写捕捉面 |
| MD 主题注册表 + 5 内置主题 | P0 | 极简白（默认）/ GitHub 风 / 羊皮纸 / 沉浸阅读 / 自定义 |
| 自定义 CSS 主题 | P1 | 用户粘贴平铺 CSS，scopeCustomCss 自动加 `.md-theme-custom` 前缀限域；@ 规则原样保留 |
| 捕捉面注册表 + 3 官方面 | P0 | 速写 / 速记 / 清单；偏好全局记忆 + 同文档广播 |
| 形态偏好记忆 | P0 | 编辑器：按笔记记（新文档全局默认 `__default`）；捕捉面：全局；均 localStorage |
| 代码语法高亮 | P1 | 渲染管道接 react-syntax-highlighter |

### 6.6 设置页

| 功能 | 级 | 规格要点 |
| --- | --- | --- |
| 整页标签化 + 五分节 | P0 | general / editor / theme / capture / about；左侧分组导航（呈现 / 输入形态 / 其它） |
| 注册表驱动渲染 | P0 | 页面不硬编码任何选项：编辑器、捕捉面、主题列表全部从注册表读取，运行时注册的第三方项自动出现 |
| 滚动布局规范 | P0 | 见验收 A5：外壳不滚，左右各自独立滚动 |
| 深浅色 | P0 | next-themes，跟随系统 + 手动切换 |
| 恢复默认 | P1 | 一键重置形态层偏好（不动数据） |

## 7. 编辑器与形态体系

### 7.1 三大注册表契约（TypeScript，必须按此形状实现）

```ts
// ---------- 编辑器（笔记正文） ----------
export interface EditorProps {
  noteType: 'memo' | 'note'
  title: string                                  // 仅呈现类编辑器使用；输入在外壳
  content: string
  onContentChange: (content: string) => void
  textareaRef: RefObject<HTMLTextAreaElement | null>  // 外壳注入聚焦句柄（新文档自动聚焦正文）
  onSubmitRequest: () => void                    // ⌘/Ctrl + Enter 请求存档
}
export interface EditorDefinition {
  id: string                                     // 'plain' | 'split' | 'live' | 'preview'（开放式，第三方可扩展）
  label: string                                  // 源码 / 分屏 / 即时渲染 / 预览
  hint: string                                   // 一句话说明（悬浮条 tooltip）
  icon: LucideIcon
  noteOnly: boolean                              // split / preview 仅笔记可用；小记回退 plain
  component: ComponentType<EditorProps>
}
export function registerNoteEditor(def: EditorDefinition): void   // id 去重
// 偏好：loadEditorPref(noteId, noteType) / saveEditorPref(noteId, editorId)
// localStorage key 'gitkeep.editorPrefs'，结构 { [noteId]: id, __default: id }
// 无效 / noteOnly 冲突时回退 'plain'

// ---------- 捕捉面（小记输入） ----------
export interface CaptureSurfaceProps {
  value: string
  onValueChange: (v: string) => void
  onSubmitRequest: () => void
  inputRef: RefObject<HTMLTextAreaElement | HTMLInputElement | null>
  autoFocus?: boolean
  onFocusChange?: (focused: boolean) => void
}
export interface CaptureSurfaceDefinition {
  id: string                                     // 'live'(速写) | 'paragraph'(速记) | 'checklist'(清单)
  label: string
  hint: string
  icon: LucideIcon
  submitHint: string                             // 外壳头部随形态变化的操作提示
  serialize?: (raw: string) => string            // 提交前归一（清单 → 任务行）
  component: ComponentType<CaptureSurfaceProps>
}
export function registerCaptureSurface(def: CaptureSurfaceDefinition): void
// 偏好全局：'gitkeep.captureSurface'；切换时 CustomEvent 广播（多外壳实时同步）

// ---------- MD 主题（渲染样式） ----------
export interface MdThemeDefinition {
  id: string                                     // 'clean' | 'github' | 'sepia' | 'reading' | 'custom'
  name: string
  hint: string
  official: boolean
  className: string                              // Tailwind prose 调制（容器层）
  cssText?: string                               // 细节样式，选择器以 .md-theme-<id> 自行限域
  swatchClass: string                            // 设置卡片色板
}
export function registerMdTheme(def: MdThemeDefinition): void
export function mdThemeOf(id: string): MdThemeDefinition   // 未知 id 兜底 clean
export function scopeCustomCss(css: string): string        // 平铺规则自动加 .md-theme-custom 前缀
```

### 7.2 编辑器形态清单（官方默认）

| id | label | 说明 | noteOnly |
| --- | --- | --- | --- |
| plain | 源码 | 直接写 MD 源文本，语法即所见；textarea | 否 |
| split | 分屏 | 左源码右渲染实时对照（md 以上双栏，小屏上下） | 是 |
| live | 即时渲染 | Typora 式：光标段源码、其余段渲染；存储仍是 MD | 否 |
| preview | 预览 | 只读渲染最终排版（阅读态，不是编辑形态） | 是 |

「专注 / 打字机」类是正交的显示开关，不作为独立形态；需要时由第三方以形态插件回归。

### 7.3 即时渲染内核（LiveMarkdown）实现规格

- 块 = 以空行为界的段落；围栏代码块（三个反引号或 ~~~ 开头）内部的空行不是界，代码块保持完整一块。
- 活动块渲染为 textarea（源码态），失焦或空行换段后切为渲染块（走 MarkdownView 主题管道：react-markdown + remark-gfm + mdThemes）；点击渲染块回到源码态并聚焦。
- 外壳注入的 textareaRef / inputRef 始终转接到当前活动块；⌘/Ctrl+Enter 触发 onSubmitRequest；autoFocus 时进入第一块。
- 紧凑模式（compact）供捕捉面使用：段距与续写区更收敛。
- 双契约复用：同一内核分别以 EditorProps（笔记）与 CaptureSurfaceProps（捕捉面）包装，禁止复制两份实现。

### 7.4 形态切换交互（悬浮工具条）

- 工具条平时完全不可见；鼠标进入工作区顶部热区（高约 48px）浮现（约 150ms 淡入 + 轻微下移），移出约 300ms 淡出。
- 触屏设备（`matchMedia('(hover: none)')`）常驻可见；键盘用户可通过 Tab 聚焦到达；工具条内任一弹层打开期间锁定不隐藏。
- 工具条内容从左到右：编辑器形态分段切换（当前高亮）· 未存档标记（琥珀点 + 「未存档」）+ 丢弃按钮 · 存档按钮（emerald 主色）· 笔记时间线开关 · 信息（⌘）· 颜色 · 更多菜单。
- 形态选择即时生效并写偏好（已绑定笔记记到笔记，草稿记全局默认）；noteOnly 形态对小记不出现。
- 渲染性能：形态切换不得导致正文重挂载丢草稿——内容由外壳持有，编辑器无状态。

## 8. 关键交互规范（可验收）

| 编号 | 规范 | 验收标准 |
| --- | --- | --- |
| A1 顶部留空 | 工作区不渲染标题行与任何常驻顶部控件 | 打开任意笔记：标签栏之外、正文首行之前，无任何常驻元素渲染；名称仅出现在标签页；正文从顶端开始，悬浮工具条覆盖其上不占布局 |
| A2 悬浮工具条 | 见 7.4 | 无 hover 时工具条不可见；鼠标移入顶部热区 300ms 内可见；触屏常驻；弹层打开不消失 |
| A3 信息弹窗 | 元数据唯一呈现形式 | ⓘ 点击弹出：标题 / 类型 / 文件夹 / 标签（可就地增删）/ 分支 / 版本标记 / 创建与修改时间；Esc 与外点关闭；设置页无「文档头部」分节 |
| A4 时间线归位 | 辅助视图降级 | 顶级导航仅 今日 / 小记 / 笔记（+ 文档标签 / 设置标签）；时间线与回收站在笔记空间左栏「辅助」组，与文件夹树同级同 rail |
| A5 设置页布局 | 页面化 + 滚动隔离 | 设置以标签打开；外壳 `overflow-hidden`，左导航与右内容各自独立滚动，左栏不随右侧内容移动；移动端导航收成横向分节条 |
| A6 标签即空间 | 一切皆标签 | today / memo / notes / settings / doc:id 同层；关闭回落相邻标签；布局持久化，刷新恢复（含历史遗留 active=timeline 的迁移：落到 notes + 时间线选中态） |
| A7 保存生命周期 | 三级存档 | 见第 10 节触发矩阵，逐条可测 |
| A8 存档语义 | nothing-to-commit | title 与 content 均与 HEAD 相同则不产生新提交（即使说明文字不同） |
| A9 清单序列化 | 数据归一 | 清单面提交后存储内容每行为 `- [ ] xxx` |
| A10 常驻挂载 | 草稿不打断 | 切换标签再切回：草稿、光标位置、撤销栈保持 |
| A11 哈希与合流 | git 观感 | 提交与结构事件均有 7 位十六进制哈希（SHA-1 截断，内容寻址：parent+title+content+message+时间戳）；全局时间线两者按时间合流 |
| A12 回收站 | 软删除 | 删除的笔记 / 文件夹出现在回收站可恢复；彻底删除后，相关结构事件仍留在时间线且人话可读（meta 存标题 / 文件夹名快照） |

## 9. 数据模型与存储

### 9.1 Prisma schema（SQLite，必须按此形状）

```prisma
model Label {
  id    String      @id @default(cuid())
  name  String      @unique
  notes NoteLabel[]
}

model Note {
  id             String    @id @default(cuid())
  type           String    @default("memo")   // 'memo' | 'note'
  title          String    @default("")        // 工作树：镜像 activeBranch HEAD
  content        String    @default("")
  color          String    @default("default") // 8 色板 id
  pinned         Boolean   @default(false)
  archived       Boolean   @default(false)
  activeBranchId String?
  folderId       String?                        // 仅笔记；小记恒 null
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt
  deletedAt      DateTime?                      // 软删除 → 回收站
  folder   Folder?      @relation(fields: [folderId], references: [id], onDelete: SetNull)
  labels   NoteLabel[]
  branches Branch[]
  commits  Commit[]
  tags     Tag[]
}

model NoteLabel {
  noteId  String
  labelId String
  note    Note  @relation(fields: [noteId], references: [id], onDelete: Cascade)
  label   Label @relation(fields: [labelId], references: [id], onDelete: Cascade)
  @@id([noteId, labelId])
}

model Branch {
  id        String   @id @default(cuid())
  noteId    String
  name      String
  isDefault Boolean  @default(false)
  createdAt DateTime @default(now())
  note    Note     @relation(fields: [noteId], references: [id], onDelete: Cascade)
  commits Commit[]
  @@unique([noteId, name])
}

model Commit {
  id        String   @id @default(cuid())
  hash      String   @unique
  noteId    String
  branchId  String
  parentId  String?
  message   String
  isAuto    Boolean  @default(false)  // true=边界存档 false=里程碑存档
  title     String   @default("")     // 完整快照
  content   String   @default("")
  createdAt DateTime @default(now())
  note     Note     @relation(fields: [noteId], references: [id], onDelete: Cascade)
  branch   Branch   @relation(fields: [branchId], references: [id], onDelete: Cascade)
  parent   Commit?  @relation("CommitParent", fields: [parentId], references: [id])
  children Commit[] @relation("CommitParent")
  tags     Tag[]
}

model Tag {                                   // 版本标记，区别于 Label
  id        String   @id @default(cuid())
  name      String
  noteId    String
  commitId  String
  createdAt DateTime @default(now())
  note   Note   @relation(fields: [noteId], references: [id], onDelete: Cascade)
  commit Commit @relation(fields: [commitId], references: [id], onDelete: Cascade)
  @@unique([noteId, name])
}

model Folder {                                // 显式实体；嵌套；软删除
  id        String    @id @default(cuid())
  name      String
  parentId  String?
  createdAt DateTime  @default(now())
  deletedAt DateTime?
  parent   Folder?  @relation("FolderTree", fields: [parentId], references: [id], onDelete: SetNull)
  children Folder[] @relation("FolderTree")
  notes    Note[]
}

model Event {                                 // 结构事件：工作区级提交
  id        String   @id @default(cuid())
  hash      String   @unique
  kind      String   // folder_created|renamed|moved|deleted|restored
                   // note_moved|deleted|restored|promoted|demoted
  message   String
  noteId    String?  // 引用不设外键级联：事件比笔记活得久
  folderId  String?
  meta      String?  // JSON 快照（标题/文件夹名/from/to/count）
  createdAt DateTime @default(now())
}
```

### 9.2 形态档案（memo / note 差异的单点定义）

```ts
export interface DocKindProfile {
  key: 'memo' | 'note'
  name: string            // 小记 / 笔记
  iconClass: string       // amber-500 / emerald-600
  accentChip: string      // 类型徽章样式
  canFolder: boolean      // memo=false（标签过滤）；note=true（文件夹归档）
  createForm: 'dialog' | 'editor'   // 小记=对话框捕捉即提交；笔记=编辑器草稿首输建仓
  motto: string           // memo: 快进快出，标签过滤；写长了升级为笔记
}                         // note:  文件夹归档，编辑器里认真写
```

辅助常量：`NOTE_COLORS`（8 色：default / red / orange / yellow / green / teal / violet / gray，各含 dot 与 card 样式）；`LABEL_PALETTE`（6 色循环，按标签名哈希取色，保证同名同色）。

### 9.3 服务端核心函数（src/lib/gitkeep-server.ts）

- `contentHash(parentId, title, content, message, at)`：SHA-1 对 `parent\ntitle\ncontent\nmessage\nISO时间` 取前 7 位十六进制——内容寻址，含时间戳保证「相同内容不同时刻」是不同提交。
- `appendCommit({noteId, branchId, message, title, content, isAuto?, backdateMs?})`：nothing-to-commit 判定（与 HEAD 的 title+content 全同则直接返回 HEAD）；创建提交；仅当该分支是 note 的 activeBranch 时同步 Note 工作树（title/content 镜像 HEAD）。
- `appendEvent({kind, message, noteId?, folderId?, meta?, backdateMs?})`：结构事件，哈希同规则；meta 必须存人话快照（笔记标题、文件夹名、移动的 from/to、数量）。
- `getBranchHead(branchId)`：按 createdAt desc 取首条。
- `noteDisplayTitle(note)`：title || 内容首个非空行截 30 字 || 「（无标题）」——事件与小记列表共用。
- `descendantFolderIds(folderId)`：层序遍历（含软删除的文件夹）。

backdateMs 供种子脚本回填历史时间，营造真实时间线。

### 9.4 客户端共享库（src/lib/gitkeep.ts）

DTO（`NoteDetailDTO` / `NoteListItemDTO` / `CommitDTO` / `BranchDTO` / `FolderDTO` / `FoldersResponse`）、文件夹树工具（`buildFolderTree` / `flattenFolders` / `subtreeIds` / `folderPath`，均防环）、`lineDiff`（行级 LCS，返回 `{kind: same|add|del, text}[]`）与 `diffStat`、`timeAgo`（刚刚 / N 分钟前 / N 小时前 / N 天前 / M月D日）、`previewText`（小记首 6 非空行）、`mdPreview`（笔记摘要：剥离 MD 语法，跳过代码块，表格行取单元格）。

## 10. 保存生命周期（三级存档）

工作区常驻挂载（隐藏不卸载），以下触发矩阵是体验的核心承诺：

| 级别 | 触发 | 动作 | 语义 |
| --- | --- | --- | --- |
| 一级：草稿防抖 | 输入停顿 1200ms | PATCH /api/notes/[id] 仅更新工作树 | git add + 写工作区，不产生提交 |
| 二级：边界存档（自动） | ① 关闭标签（卸载兜底，静默）② 切走标签（active→false）③ 闲置 5 分钟 ④ beforeunload ⑤ 切换分支前 | 若工作树领先 HEAD → appendCommit(isAuto=true) | 安全网：会话拖着不结束也能留下节点 |
| 三级：里程碑存档（手动） | 「存档」按钮或 ⌘/Ctrl+Enter | 新文档直接落地为仓库（初始提交即首版）；已有笔记且有变更 → 弹存档框（可附说明）→ appendCommit(isAuto=false) | 用户显式的版本节点 |

配套规则：存档后重载笔记时恢复本地未存档草稿（不打断输入）；「丢弃」= 工作树重置回 HEAD；分支切换 = 先 flush 工作树（服务端自动存档）再 checkout；小记对话框同规则（关闭即边界存档）。

## 11. 技术栈与工程结构

### 11.1 技术栈（刻意精简）

- **框架**：Next.js（App Router，单页 `'use client'` 应用挂 `/`）+ React 19 + TypeScript strict。
- **数据**：Prisma 6 + SQLite（单文件库）；服务端 API 用 Route Handlers。
- **样式**：Tailwind CSS 4 + `@tailwindcss/typography`（prose 是主题系统的地基）+ shadcn/ui（radix 原语按需：dialog / popover / dropdown-menu / select / checkbox / tabs / tooltip 等）+ lucide-react 图标。
- **渲染**：react-markdown + remark-gfm；代码高亮 react-syntax-highlighter（P1）。
- **状态**：不引入全局状态库。`useState` + localStorage + 同文档 `CustomEvent` 广播（偏好 / 捕捉面 / 打开设置三个事件总线，原型已验证足够）。
- **杂项**：next-themes（深浅色）、sonner（toast）、clsx + tailwind-merge（cn）、zod（API 入参校验）、@dnd-kit（卡片排序 / 拖拽归夹，P1）、Node `crypto`（SHA-1 哈希）。
- **运行时**：Node 或 Bun 皆可；`prisma db push` 建库；`scripts/seed.ts` 灌演示数据（含 backdate 的历史提交与事件）。

### 11.2 目录结构

```text
prisma/schema.prisma
scripts/seed.ts
src/
├─ app/
│  ├─ layout.tsx  globals.css  page.tsx        # page.tsx = 工作区外壳 + 标签栏（约 60KB 的组件，可再拆分）
│  └─ api/
│     ├─ notes/route.ts                        # GET 列表（type/folder/label/pinned/trash 过滤） · POST 创建（一次捕捉一次提交）
│     ├─ notes/[id]/route.ts                   # GET 详情（含 branches+commits） · PATCH 工作树 · DELETE 软删除
│     ├─ notes/[id]/branch/route.ts            # POST 新建/切换（flush 后 checkout）
│     ├─ notes/[id]/tag/route.ts               # POST / DELETE 版本标记
│     ├─ notes/[id]/restore/route.ts           # POST 回收站恢复（或恢复到指定提交）
│     ├─ labels/route.ts                       # GET / POST / DELETE
│     ├─ folders/route.ts  folders/[id]/route.ts
│     └─ timeline/route.ts                     # GET 提交+事件合流（按日分组）
├─ lib/
│  ├─ db.ts                                    # Prisma client 单例
│  ├─ gitkeep.ts                               # 共享类型 / DOC_KINDS / DTO / 树工具 / diff / timeAgo / 预览
│  └─ gitkeep-server.ts                        # contentHash / appendCommit / appendEvent / ...
└─ components/gitkeep/
   ├─ MemoComposer.tsx MemoDialog.tsx QuickCaptureDialog.tsx   # 捕捉外壳三件套
   ├─ NoteCard.tsx NoteList.tsx                                  # 卡片 / 列表
   ├─ FolderTree.tsx（FolderRail + MoveNoteDialog）               # 笔记左栏
   ├─ TodayView.tsx GlobalTimeline.tsx Timeline.tsx TrashView.tsx # 聚合 / 时间线 / 回收站
   ├─ NoteWorkspace.tsx                                           # 文档工作区（顶部留空 + 悬浮工具条 + 三级存档）
   ├─ noteEditors.tsx captureSurfaces.tsx mdThemes.ts             # 三大注册表
   ├─ MarkdownView.tsx LiveMarkdown.tsx                           # 渲染管道 / 即时渲染内核
   └─ SettingsPage.tsx usePrefs.ts                                # 设置页 / 偏好存储
```

### 11.3 偏好存储（localStorage，全部为呈现层选择，不上数据库）

| key | 内容 |
| --- | --- |
| `gitkeep.prefs` | `{ mdTheme, mdCustomCss }`，损坏字段落回默认；变更经 CustomEvent 同文档广播 |
| `gitkeep.editorPrefs` | `{ [noteId]: editorId, __default: editorId }` |
| `gitkeep.captureSurface` | 捕捉面 id（全局） |
| 标签布局 | 开过的空间键 + 激活键 + 文件夹 / 视图选中态；含 legacy `active=timeline` 迁移 |

## 12. 里程碑

| 里程碑 | 内容 | 完成标志 |
| --- | --- | --- |
| M0 地基 | Prisma schema + db 单例 + gitkeep-server（哈希 / appendCommit / appendEvent）+ 全部 API 路由 + seed 脚本 | seed 后 curl 各端点返回正确；nothing-to-commit 判定生效 |
| M1 捕捉与小记 | MemoComposer + 速记 / 清单面 + 卡片墙 + MemoDialog + 标签懒添加 | A9 通过；回车即存、连续捕捉焦点复位 |
| M2 笔记与工作区 | 标签栏 + 文件夹树 + 卡片 / 列表 + NoteWorkspace（顶部留空 + 悬浮工具条 + 信息弹窗 + 三级存档 + plain 编辑器） | A1 / A2 / A3 / A7 / A10 通过 |
| M3 形态层 | noteEditors 注册表 + split / live / preview + LiveMarkdown 内核 + mdThemes + MarkdownView + 捕捉面注册表 + 速写面 | A6 通过；形态切换不丢草稿；即时渲染空行分段 |
| M4 版本与组织 | 全局时间线 + 笔记时间线面板（diff / 分支 / 版本标记）+ 今日视图 + 回收站 + 升级 / 降级 | A4 / A11 / A12 通过 |
| M5 设置与打磨 | SettingsPage 五分节 + 自定义 CSS 主题 + 深浅色细节 + 拖拽排序 / 移动 | A5 通过；注册表驱动的设置页无硬编码选项 |

每个里程碑要求：`tsc` 零错误、浏览器 console 零错误、手动走查对应验收项。

## 13. 全局验收清单（P0 项为发布门槛）

- [ ] 顶级导航仅 今日 / 小记 / 笔记；时间线、回收站在笔记左栏「辅助」组（A4）
- [ ] 打开笔记后顶部完全留空，名称只在标签页；正文从顶端开始（A1）
- [ ] 工具条默认不可见，hover 顶部热区浮现；触屏常驻；弹层打开锁定（A2）
- [ ] 元数据经 ⓘ 弹窗展示且为唯一形式；设置页无「文档头部」分节（A3）
- [ ] 设置页外壳不滚、左右独立滚动；五分节注册表驱动（A5）
- [ ] 标签即空间；关闭回落；布局持久化恢复（A6）
- [ ] 草稿 1200ms 防抖落工作树；关闭 / 切走 / 闲置 5 分钟 / beforeunload 边界存档；⌘+Enter 里程碑存档（A7）
- [ ] 内容无变化不产生空提交（A8）
- [ ] 清单面提交存为 `- [ ] ` 任务行（A9）
- [ ] 切换标签草稿、光标、撤销栈不丢（A10）
- [ ] 提交与事件都有 7 位哈希；全局时间线合流渲染（A11）
- [ ] 回收站可恢复；彻底删除后事件仍可读（A12）
- [ ] 形态与主题正交：即时渲染 + 羊皮纸等任意组合合法；换形态不换数据
- [ ] 全文代码与 UI 文案使用专业术语：即时渲染（不用「所见即所得」作界面或代码用语）
- [ ] 小记捕捉即提交；笔记首输建仓；升级为笔记保留历史

## 14. 决策记录（已定，不要再问）

| 决策 | 结论 | 理由 |
| --- | --- | --- |
| 富文本引擎（ProseMirror/TipTap） | 不用 | 存储必须是 MD 纯文本；与 diff 可读性冲突 |
| 即时渲染内核 | 自研（约 300 行），不引 Vditor/Milkdown | 零重依赖、契约可控；第三方可经注册表替换 |
| 真 git CLI 做存储 | v1 不用，DB 内建模 | 单机零环境依赖、事务一致；将来可加「导出为 git 仓库」层 |
| 全局状态库 | 不用 | useState + localStorage + CustomEvent 已验证足够 |
| 设置形态 | 整页标签化（非弹窗） | 内容量级 + 与工作区标签对齐 + 懒添加 |
| 时间线定位 | 笔记空间辅助视图 | 派生视图不占顶级导航（用户明确定稿） |
| 元数据呈现 | 点击 ⓘ 弹窗，唯一形式 | 顶部留空的配套定稿；形式唯一则无偏好维度 |

## 15. 给 vibe coding 的分片建议

按以下顺序分片投喂，每片附上本文档对应章节 + 该片验收项；单片生成后先跑验收再继续：

1. **定盘**：本文档第 1–5 节（描述 / 定位 / 原则 / 术语 / IA）——让代理复述理解，确认术语纪律。
2. **地基**：第 9、11 节 + M0——schema、哈希、appendCommit / appendEvent、API、seed。
3. **捕捉闭环**：第 6.1、6.2 节 + M1。
4. **工作区闭环**：第 6.3、7.4、8、10 节 + M2（此片含 A1–A3，是体验核心，验收从严）。
5. **形态层**：第 7 节全部 + M3。
6. **版本与组织**：第 6.4 节 + M4。
7. **设置与收尾**：第 6.6、11.3 节 + M5 + 全局清单终检。

红线提醒（每片都适用）：不引入本文档未列出的重依赖；不改 Prisma 字段命名；不把任何「形态」硬编码进视图层；中文 UI 文案与注释保持专业术语。
