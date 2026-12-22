import type { SandboxWorkspaceData } from './types';
import { hoursAgo } from './utils';

export function buildPersonalWorkspace(): SandboxWorkspaceData {
const f1 = 'fld_workflow';
const f2 = 'fld_specs';

const lblGuide = { id: 'lbl_guide', name: '演示导览' };
const lblVersion = { id: 'lbl_version', name: '版本演进' };
const lblDesktop = { id: 'lbl_desktop', name: '桌面正式版' };
const lblClip = { id: 'lbl_clip', name: '网页摘录' };

const note1Id = 'nt_demo_arch';
const br1Main = 'br_demo_main';
const br1Alt = 'br_demo_alt';
const c1 = 'cm_demo_1';
const c2 = 'cm_demo_2';
const c3 = 'cm_demo_3';

const note2Id = 'nt_demo_clipper';
const br2Main = 'br_demo_clip';
const c21 = 'cm_demo_21';

const memo1Id = 'nt_demo_memo1';
const brM1 = 'br_demo_m1';
const cmM1 = 'cm_demo_m1';

const memo2Id = 'nt_demo_memo2';
const brM2 = 'br_demo_m2';
const cmM2 = 'cm_demo_m2';

const personalWs: SandboxWorkspaceData = {
  id: 'personal',
  name: 'Web 演示工作区',
  kind: 'personal',
  description: '纯浏览器沙盒演示空间（刷新保留、随时可重置，正式使用请下载桌面客户端）',
  createdAt: hoursAgo(72),
  folders: [
    { id: f1, name: '工作流体验', parentId: null, createdAt: hoursAgo(70), deletedAt: null },
    { id: f2, name: '产品与规范', parentId: f1, createdAt: hoursAgo(60), deletedAt: null },
  ],
  labels: [lblGuide, lblVersion, lblDesktop, lblClip],
  notes: [
    {
      id: note1Id,
      type: 'note',
      title: '为什么 FolioBranch 采用纯本地与 Git 级演进',
      content:
        '# 为什么 FolioBranch 采用纯本地与 Git 级演进\n\n这是一个运行在你浏览器本地沙盒中的演示笔记。正文永远以纯 GFM Markdown 保存，无需绑定任何云端数据库。\n\n## 你可以直接试一试\n\n- 输入 `/` 唤出斜杠命令菜单，插入待办、代码块或表格\n- 点击右上角「时间线」，查看这篇笔记从初稿到润色的行级 `+ / -` Diff\n- 尝试在左侧目录树新建文件夹，或切换顶部分支 `alt-outline` 体验平行写作\n\n> 日常长期写作与插件本机入库，推荐点击顶部按钮下载 **FolioBranch 桌面正式版**，把 `.keep/` 目录安心留在你自己的硬盘里。',
      color: 'default',
      pinned: true,
      archived: false,
      activeBranchId: br1Main,
      folderId: f1,
      createdAt: hoursAgo(48),
      updatedAt: hoursAgo(3),
      deletedAt: null,
      labelIds: [lblGuide.id, lblVersion.id],
    },
    {
      id: note2Id,
      type: 'note',
      title: '桌面版与浏览器扩展如何配合工作',
      content:
        '# 桌面版与浏览器扩展如何配合工作\n\n1. 安装 FolioBranch 桌面客户端（macOS / Windows / Linux），本机自启动轻量存储引擎。\n2. 在 Chrome / Edge 加载扩展 `foliobranch-browser-clipper` 并填入本地 Token。\n3. 浏览网页看到好内容时直接划词速记；若暂时没开桌面端，扩展自动暂存至离线队列并在恢复后一键补发。',
      color: 'green',
      pinned: false,
      archived: false,
      activeBranchId: br2Main,
      folderId: f2,
      createdAt: hoursAgo(24),
      updatedAt: hoursAgo(6),
      deletedAt: null,
      labelIds: [lblDesktop.id, lblClip.id],
    },
    {
      id: memo1Id,
      type: 'memo',
      title: '',
      content:
        '欢迎试用 Web 在线沙盒！\n- [x] 在右下角或顶栏切换「标签工作台」与「侧栏编辑室」\n- [ ] 点开「设置 → 浏览器扩展 & MCP」试用页内划词悬浮速记\n- [ ] 下载桌面正式版以获得本地 `.keep/` 永久存储',
      color: 'yellow',
      pinned: true,
      archived: false,
      activeBranchId: brM1,
      folderId: null,
      createdAt: hoursAgo(10),
      updatedAt: hoursAgo(2),
      deletedAt: null,
      labelIds: [lblGuide.id, lblDesktop.id],
    },
    {
      id: memo2Id,
      type: 'memo',
      title: '',
      content:
        '真正值得留存的往往不是整篇网页复制，而是触发你思考的那两三句话与当下批注。写长之后随时点右上角升级为「结构化笔记」。',
      color: 'orange',
      pinned: false,
      archived: false,
      activeBranchId: brM2,
      folderId: null,
      createdAt: hoursAgo(5),
      updatedAt: hoursAgo(1),
      deletedAt: null,
      labelIds: [lblClip.id],
    },
  ],
  branches: [
    { id: br1Main, noteId: note1Id, name: 'main', isDefault: true, createdAt: hoursAgo(48) },
    { id: br1Alt, noteId: note1Id, name: 'alt-outline', isDefault: false, createdAt: hoursAgo(12) },
    { id: br2Main, noteId: note2Id, name: 'main', isDefault: true, createdAt: hoursAgo(24) },
    { id: brM1, noteId: memo1Id, name: 'main', isDefault: true, createdAt: hoursAgo(10) },
    { id: brM2, noteId: memo2Id, name: 'main', isDefault: true, createdAt: hoursAgo(5) },
  ],
  commits: [
    {
      id: c1,
      hash: 'a1c90f2',
      noteId: note1Id,
      branchId: br1Main,
      parentId: null,
      message: '[新增] 初始化本地演示笔记框架',
      isAuto: false,
      title: '为什么 FolioBranch 采用纯本地与 Git 级演进',
      content:
        '# 为什么 FolioBranch 采用纯本地与 Git 级演进\n\n这是一个运行在你浏览器本地沙盒中的演示笔记。\n\n## 你可以直接试一试\n\n- 输入 `/` 唤出斜杠命令菜单',
      createdAt: hoursAgo(48),
      tags: [],
    },
    {
      id: c2,
      hash: 'e48b11d',
      noteId: note1Id,
      branchId: br1Main,
      parentId: c1,
      message: '[完善] 补充时间线 Diff 与桌面端下载指引',
      isAuto: false,
      title: '为什么 FolioBranch 采用纯本地与 Git 级演进',
      content:
        '# 为什么 FolioBranch 采用纯本地与 Git 级演进\n\n这是一个运行在你浏览器本地沙盒中的演示笔记。正文永远以纯 GFM Markdown 保存，无需绑定任何云端数据库。\n\n## 你可以直接试一试\n\n- 输入 `/` 唤出斜杠命令菜单，插入待办、代码块或表格\n- 点击右上角「时间线」，查看这篇笔记从初稿到润色的行级 `+ / -` Diff\n- 尝试在左侧目录树新建文件夹，或切换顶部分支 `alt-outline` 体验平行写作\n\n> 日常长期写作与插件本机入库，推荐点击顶部按钮下载 **FolioBranch 桌面正式版**，把 `.keep/` 目录安心留在你自己的硬盘里。',
      createdAt: hoursAgo(3),
      tags: [
        {
          id: 'tg_demo_v1',
          name: 'v1.0-导览定稿',
          noteId: note1Id,
          commitId: c2,
          createdAt: hoursAgo(3),
        },
      ],
    },
    {
      id: c3,
      hash: '7f20a8c',
      noteId: note1Id,
      branchId: br1Alt,
      parentId: c1,
      message: '[新增] 实验分支：简明要点版大纲',
      isAuto: false,
      title: '为什么 FolioBranch 采用纯本地与 Git 级演进',
      content:
        '# FolioBranch 核心设计三条\n\n1. 纯 Markdown 与本地 SQLite 存储\n2. 多分支与语义化提交，拒绝云端同步锁死\n3. 轻量小记无缝演进为深度笔记',
      createdAt: hoursAgo(12),
      tags: [],
    },
    {
      id: c21,
      hash: '9c31d44',
      noteId: note2Id,
      branchId: br2Main,
      parentId: null,
      message: '[新增] 创建桌面端与扩展协同说明',
      isAuto: false,
      title: '桌面版与浏览器扩展如何配合工作',
      content:
        '# 桌面版与浏览器扩展如何配合工作\n\n1. 安装 FolioBranch 桌面客户端（macOS / Windows / Linux），本机自启动轻量存储引擎。\n2. 在 Chrome / Edge 加载扩展 `foliobranch-browser-clipper` 并填入本地 Token。\n3. 浏览网页看到好内容时直接划词速记；若暂时没开桌面端，扩展自动暂存至离线队列并在恢复后一键补发。',
      createdAt: hoursAgo(24),
      tags: [],
    },
    {
      id: cmM1,
      hash: '5b12e09',
      noteId: memo1Id,
      branchId: brM1,
      parentId: null,
      message: '[新增] 演示工作区引导清单',
      isAuto: false,
      title: '',
      content:
        '欢迎试用 Web 在线沙盒！\n- [x] 在右下角或顶栏切换「标签工作台」与「侧栏编辑室」\n- [ ] 点开「设置 → 浏览器扩展 & MCP」试用页内划词悬浮速记\n- [ ] 下载桌面正式版以获得本地 `.keep/` 永久存储',
      createdAt: hoursAgo(10),
      tags: [],
    },
    {
      id: cmM2,
      hash: '2d8a71e',
      noteId: memo2Id,
      branchId: brM2,
      parentId: null,
      message: '[新增] 灵感捕捉准则',
      isAuto: false,
      title: '',
      content:
        '真正值得留存的往往不是整篇网页复制，而是触发你思考的那两三句话与当下批注。写长之后随时点右上角升级为「结构化笔记」。',
      createdAt: hoursAgo(5),
      tags: [],
    },
  ],
  tags: [
    {
      id: 'tg_demo_v1',
      name: 'v1.0-导览定稿',
      noteId: note1Id,
      commitId: c2,
      createdAt: hoursAgo(3),
    },
  ],
  events: [],
};
  return personalWs;
}
