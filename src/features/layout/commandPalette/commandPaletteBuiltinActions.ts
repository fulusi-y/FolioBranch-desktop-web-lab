import {
  Clock,
  Compass,
  Crown,
  Download,
  Hash,
  Layers,
  LayoutPanelTop,
  Moon,
  Plus,
  Puzzle,
  Settings,
  Sun,
  Trash2,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { openDesktopDownloadModal } from '../../distribution/DesktopDownloadDialog';
import { dispatchOpenSettings } from '../../../hooks/usePrefs';
import { api } from '../../../lib/api';
import { isDesktopShell } from '../../../lib/runtimeEngine';
import { downloadJsonBackup } from '../../../lib/gitkeep';
import { listWorkspaceShells } from '../../../registries/workspaceShells';
import type { CommandPaletteBuiltinContext, PaletteItem } from './commandPaletteTypes';

export function buildBuiltinPaletteActions(ctx: CommandPaletteBuiltinContext): PaletteItem[] {
  const {
    isDark,
    toggleQuick,
    shellId,
    setShellId,
    onClose,
    onCreateDraftNote,
    onOpenQuickCapture,
    onSwitchSpace,
    onOpenWelcome,
    onOpenAccountSettings,
    isPro,
    licenseLabel,
    workspaces = [],
    activeWorkspaceId = null,
    onSwitchWorkspace,
  } = ctx;

  const workspaceSwitchActions: PaletteItem[] = onSwitchWorkspace
    ? workspaces.map((ws) => {
        const isCurrent = ws.id === activeWorkspaceId;
        return {
          id: `act-ws-${ws.id}`,
          group: '操作与命令',
          label: `切换工作区：${ws.name}`,
          sublabel: isCurrent ? '当前正在使用此工作区' : '切换到此工作区',
          icon: Layers,
          onSelect: () => {
            onClose();
            if (!isCurrent) void onSwitchWorkspace(ws.id);
          },
        };
      })
    : [];

  return [
    {
      id: 'act-new-note',
      group: '操作与命令',
      label: '新建笔记草稿',
      sublabel: '在沉浸稿纸工作区新建笔记，首次输入即建仓',
      icon: Plus,
      onSelect: () => {
        onCreateDraftNote();
        onClose();
      },
    },
    {
      id: 'act-quick-capture',
      group: '操作与命令',
      label: '快速捕捉小记',
      sublabel: '打开随手记捕捉对话框',
      icon: Zap,
      onSelect: () => {
        onClose();
        onOpenQuickCapture();
      },
    },
    {
      id: 'act-go-labels',
      group: '操作与命令',
      label: '打开标签管理',
      sublabel: '新建、重命名、合并、排序与清理未使用的标签',
      icon: Hash,
      onSelect: () => {
        onSwitchSpace('labels');
        onClose();
      },
    },
    {
      id: 'act-go-timeline',
      group: '操作与命令',
      label: '前往全局时间线',
      sublabel: '查看全部提交与结构事件合流',
      icon: Clock,
      onSelect: () => {
        onSwitchSpace('timeline');
        onClose();
      },
    },
    {
      id: 'act-go-trash',
      group: '操作与命令',
      label: '前往回收站',
      sublabel: '恢复或彻底删除软删除项目',
      icon: Trash2,
      onSelect: () => {
        onSwitchSpace('trash');
        onClose();
      },
    },
    {
      id: 'act-settings',
      group: '操作与命令',
      label: '打开偏好设置',
      sublabel: '切换外观、界面布局与 Markdown 主题 · ⌘ ,',
      icon: Settings,
      onSelect: () => {
        dispatchOpenSettings('general');
        onClose();
      },
    },
    {
      id: 'act-extensions-mcp',
      group: '操作与命令',
      label: '浏览器扩展与 MCP 接入',
      sublabel: '下载网页悬浮速记插件、复制 Token 与查看 MCP 协议',
      icon: Puzzle,
      onSelect: () => {
        dispatchOpenSettings('extensions');
        onClose();
      },
    },
    {
      id: 'act-account-pro',
      group: '操作与命令',
      label: '账户与 Pro 专业版授权',
      sublabel: isPro ? `当前：${licenseLabel}` : '本地免登录可用 · 支持 14 天试用或激活授权码',
      icon: Crown,
      onSelect: () => {
        onClose();
        onOpenAccountSettings();
      },
    },
    ...(isDesktopShell()
      ? []
      : [
          {
            id: 'act-desktop-download',
            group: '操作与命令',
            label: '下载 FolioBranch 桌面正式版',
            sublabel: '获取 macOS / Windows / Linux 离线安装包与完整本地引擎',
            icon: Download,
            onSelect: () => {
              onClose();
              openDesktopDownloadModal();
            },
          } satisfies PaletteItem,
        ]),
    {
      id: 'act-welcome',
      group: '操作与命令',
      label: '打开产品欢迎页与外观偏好',
      sublabel: '查看本机数据指引、扩展接入与工作台外观设置',
      icon: Compass,
      onSelect: () => {
        onClose();
        onOpenWelcome();
      },
    },
    {
      id: 'act-shell',
      group: '操作与命令',
      label: shellId === 'tabs' ? '切换界面布局：左侧栏' : '切换界面布局：顶部标签',
      sublabel: '热切换主导航方式，保留当前文档与草稿',
      icon: LayoutPanelTop,
      onSelect: () => {
        const all = listWorkspaceShells();
        const next = all.find((s) => s.id !== shellId) ?? all[0];
        if (next) {
          setShellId(next.id);
          toast.success(`已切换至「${next.label}」`);
        }
        onClose();
      },
    },
    {
      id: 'act-theme',
      group: '操作与命令',
      label: isDark ? '切换为浅色纸感模式' : '切换为深炭书房模式',
      icon: isDark ? Sun : Moon,
      onSelect: () => {
        toggleQuick();
        onClose();
      },
    },
    {
      id: 'act-backup',
      group: '操作与命令',
      label: '导出全库 JSON 备份',
      sublabel: '下载包含全部版本历史的完整数据',
      icon: Download,
      onSelect: async () => {
        onClose();
        try {
          const data = await api.exportBackup();
          downloadJsonBackup(data);
          toast.success('已导出全库 JSON 备份');
        } catch {
          toast.error('导出失败');
        }
      },
    },
    ...workspaceSwitchActions,
  ];
}
