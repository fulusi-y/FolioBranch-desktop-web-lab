import type { SandboxWorkspaceData } from './types';
import { hoursAgo } from './utils';

export function buildShowcaseWorkspace(): SandboxWorkspaceData {
const showcaseWs: SandboxWorkspaceData = {
  id: 'showcase',
  name: '多级目录示例库',
  kind: 'sample',
  description: '浏览器内的多级目录演示库，可自由体验并随时重置。',
  createdAt: hoursAgo(96),
  folders: [
    { id: 'fld_sc_eng', name: '工程架构设计', parentId: null, createdAt: hoursAgo(90), deletedAt: null },
    { id: 'fld_sc_ui', name: '设计系统规范', parentId: 'fld_sc_eng', createdAt: hoursAgo(85), deletedAt: null },
  ],
  labels: [{ id: 'lbl_sc_sample', name: '目录示例' }],
  notes: [
    {
      id: 'nt_sc_1',
      type: 'note',
      title: '双工作台形态切换说明',
      content:
        '# 双工作台形态切换说明\n\n在「标签工作台」与「侧栏编辑室」间热切换，保留当前所有打开文档与草稿。\n\n- 桌面应用支持创建无限独立知识仓（Pro）\n- Web 演示环境支持自由切换体验内置示例仓',
      color: 'teal',
      pinned: false,
      archived: false,
      activeBranchId: 'br_sc_1',
      folderId: 'fld_sc_ui',
      createdAt: hoursAgo(80),
      updatedAt: hoursAgo(20),
      deletedAt: null,
      labelIds: ['lbl_sc_sample'],
    },
  ],
  branches: [{ id: 'br_sc_1', noteId: 'nt_sc_1', name: 'main', isDefault: true, createdAt: hoursAgo(80) }],
  commits: [
    {
      id: 'cm_sc_1',
      hash: '8d12fa0',
      noteId: 'nt_sc_1',
      branchId: 'br_sc_1',
      parentId: null,
      message: '[新增] 初始化示例库文档',
      isAuto: false,
      title: '双工作台形态切换说明',
      content:
        '# 双工作台形态切换说明\n\n在「标签工作台」与「侧栏编辑室」间热切换，保留当前所有打开文档与草稿。\n\n- 桌面应用支持创建无限独立知识仓（Pro）\n- Web 演示环境支持自由切换体验内置示例仓',
      createdAt: hoursAgo(80),
      tags: [],
    },
  ],
  tags: [],
  events: [],
};
  return showcaseWs;
}
