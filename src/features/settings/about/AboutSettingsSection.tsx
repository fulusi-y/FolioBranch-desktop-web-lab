import React from 'react';
import { BookOpen, Check, Compass, Download, HardDrive } from 'lucide-react';
import { toast } from 'sonner';
import { Accordion } from '../../../components/ui/Accordion';
import { BrandLogo } from '../../../components/ui/BrandLogo';
import { Button } from '../../../components/ui/Button';
import { PageHeader } from '../../../components/ui/PageHeader';
import { APP_VERSION } from '../../../config/releases';
import { openDesktopDownloadModal } from '../../distribution/DesktopDownloadDialog';
import type { WorkspaceDTO } from '../../../lib/gitkeep';
import { isDesktopShell, useRuntimeMode } from '../../../lib/runtimeEngine';
import { WorkspaceFactsCard } from './WorkspaceFactsCard';

interface AboutSettingsSectionProps {
  activeWorkspace: WorkspaceDTO | null;
  workspaceCount: number;
  labelCount: number;
  latestActivityAt: string | null;
  isNewUser: boolean;
  onOpenWelcome: () => void;
  onResetOnboarding: () => void;
}

const SHORTCUTS: { keys: string; desc: string }[] = [
  { keys: '⌘ / Ctrl + K', desc: '打开全局搜索与快捷命令面板' },
  { keys: '⌘ / Ctrl + .', desc: '切换当前文档纯净专注写作模式' },
  { keys: '⌘ / Ctrl + \\', desc: '侧栏编辑室下折叠或展开左侧目录栏' },
  { keys: '⌘ / Ctrl + Enter', desc: '快速捕捉小记或为当前文档创建里程碑存档' },
  { keys: 'Esc', desc: '关闭弹窗、退出专注模式或收起浮层' },
];

export const AboutSettingsSection: React.FC<AboutSettingsSectionProps> = ({
  activeWorkspace,
  workspaceCount,
  labelCount,
  latestActivityAt,
  isNewUser,
  onOpenWelcome,
  onResetOnboarding,
}) => {
  const { isSandbox } = useRuntimeMode();
  const desktopShell = isDesktopShell();

  return (
    <section className="space-y-6">
      <PageHeader
        title="关于 FolioBranch"
        description="捕捉零摩擦 · 画布零干扰 · 版本零心智负担 · 数据零绑架。"
        actions={<BrandLogo variant="lockup" size="lg" />}
      />

      <WorkspaceFactsCard
        activeWorkspace={activeWorkspace}
        workspaceCount={workspaceCount}
        labelCount={labelCount}
        latestActivityAt={latestActivityAt}
      />

      <div className="ui-settings-block flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-text)]">
            <HardDrive className="h-4 w-4 text-[var(--color-accent)]" />
            <span>桌面客户端与当前运行环境（v{APP_VERSION}）</span>
          </div>
          <p className="text-xs text-[var(--color-text-muted)]">
            {isSandbox
              ? '当前为 Web 浏览器演示沙盒（数据仅暂存浏览器本地）；日常创作、.keep/ 磁盘同步与扩展入库请使用桌面正式版。'
              : '当前已连接本地 SQLite 存储引擎（支持实时磁盘写入与扩展 / MCP 采集）。对外网页版本仅作在线演示与桌面客户端分发。'}
          </p>
        </div>
        {!desktopShell ? (
          <Button
            variant="primary"
            icon={<Download className="h-3.5 w-3.5" />}
            onClick={() => openDesktopDownloadModal()}
          >
            下载桌面客户端
          </Button>
        ) : (
          <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[color-mix(in_srgb,var(--color-accent)_35%,transparent)] bg-[var(--color-accent-soft)] px-3 text-2xs font-medium text-[var(--color-accent-strong)] whitespace-nowrap">
            <Check className="h-3.5 w-3.5" />
            桌面正式版运行中
          </span>
        )}
      </div>

      <div className="ui-settings-block flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-text)]">
            <Compass className="h-4 w-4 text-[var(--color-accent)]" />
            <span>产品欢迎页与新手引导</span>
          </div>
          <p className="text-xs text-[var(--color-text-muted)]">
            当前状态：{isNewUser ? '首次引导未完成（新用户）' : '已完成首次引导，可随时重新打开产品欢迎页查看数据指引与外观偏好'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button icon={<Compass className="h-3.5 w-3.5" />} onClick={onOpenWelcome}>
            打开欢迎页
          </Button>
          {!isNewUser ? (
            <Button
              variant="ghost"
              onClick={() => {
                onResetOnboarding();
                toast.success('已重置为新用户首次引导状态');
              }}
            >
              重置首次状态
            </Button>
          ) : null}
        </div>
      </div>

      <div className="ui-settings-block space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-text)]">
            <BookOpen className="h-4 w-4 text-[var(--color-accent)]" />
            <span>说明与快捷操作</span>
          </div>
          <span className="font-mono text-2xs text-[var(--color-text-faint)]">2 项</span>
        </div>

        <Accordion
          ariaLabel="说明与快捷操作"
          items={[
            {
              id: 'storage',
              title: '纯 Markdown 存储与本地版本主权',
              meta: '本地优先',
              content: (
                <div className="ui-accordion-body space-y-2">
                  <p>
                    每一条随手记下的小记与每一篇深度长文，在本地 SQLite 数据库中都拥有完整的版本提交历史、7 位内容哈希、多分支与行级对比。无论你在「文档模式」还是「Markdown 源码」间自由切换，内容始终是标准纯文本，随时可导出{' '}
                    <code className="font-mono">.md</code> 文件或全库 JSON 备份。
                  </p>
                  <p>小记写长后可一键升级为笔记，保留全部历史提交与标签，零迁移成本。</p>
                </div>
              ),
            },
            {
              id: 'shortcuts',
              title: '常用快捷键',
              meta: '5 项',
              content: (
                <div className="ui-accordion-body">
                  <div className="divide-y divide-[var(--color-border-subtle)]">
                    {SHORTCUTS.map((sc) => (
                      <div key={sc.keys} className="flex items-center justify-between gap-4 py-2.5">
                        <span>{sc.desc}</span>
                        <kbd className="rounded border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-2 py-0.5 font-mono text-2xs text-[var(--color-text)] whitespace-nowrap">
                          {sc.keys}
                        </kbd>
                      </div>
                    ))}
                  </div>
                </div>
              ),
            },
          ]}
        />
      </div>
    </section>
  );
};
