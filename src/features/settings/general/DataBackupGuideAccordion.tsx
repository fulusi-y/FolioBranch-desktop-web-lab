import React from 'react';
import { BookOpen } from 'lucide-react';
import { Accordion } from '../../../components/ui/Accordion';
import { Button } from '../../../components/ui/Button';
import { AssetStoragePanel } from './AssetStoragePanel';

interface DataBackupGuideAccordionProps {
  activeWorkspaceId: string | null;
  sampleReadOnly: boolean;
  isSandbox: boolean;
  resettingDemo: boolean;
  onResetDemo: () => void;
}

export const DataBackupGuideAccordion: React.FC<DataBackupGuideAccordionProps> = ({
  activeWorkspaceId,
  sampleReadOnly,
  isSandbox,
  resettingDemo,
  onResetDemo,
}) => (
  <div className="ui-settings-block space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-text)]">
        <BookOpen className="h-4 w-4 text-[var(--color-accent)]" />
        <span>格式说明与高级维护</span>
      </div>
      <span className="font-mono text-2xs text-[var(--color-text-faint)]">3 项</span>
    </div>

    <Accordion
      ariaLabel="格式说明与高级维护"
      items={[
        {
          id: 'formats',
          title: '三种导出格式怎么选',
          meta: 'JSON / MD / HTML',
          content: (
            <div className="ui-accordion-body space-y-2">
              <p>
                <span className="font-medium text-[var(--color-text)]">JSON 备份</span>
                ：导出当前工作区全部小记、笔记、分支、提交快照、版本标记、标签、文件夹与结构事件，适合完整备份与迁移。
              </p>
              <p>
                <span className="font-medium text-[var(--color-text)]">Markdown 压缩包（Pro）</span>
                ：按多级文件夹结构打包全部笔记与小记为标准 .md，并附带 YAML Frontmatter 元数据。
              </p>
              <p>
                <span className="font-medium text-[var(--color-text)]">HTML 站点包（Pro）</span>
                ：生成目录页、每篇文档的独立 HTML 与只含被引用资源的 assets，可直接托管为静态站点或解压阅读。
              </p>
              {isSandbox ? (
                <p className="text-[var(--color-text-faint)]">
                  Web 演示数据仅保存在浏览器中，导出按钮保持禁用；桌面版与本地引擎可导出真实工作区。
                </p>
              ) : null}
            </div>
          ),
        },
        {
          id: 'boundaries',
          title: '界面偏好与示例库重置边界',
          meta: '安全范围',
          content: (
            <div className="ui-accordion-body space-y-2">
              <p>
                <span className="font-medium text-[var(--color-text)]">恢复默认界面偏好</span>
                ：只重置 Markdown 主题、写作模式、工作台形态与明暗外观，绝不删除任何工作区与文档数据。
              </p>
              <p>
                <span className="font-medium text-[var(--color-text)]">
                  {isSandbox ? '重置演示数据' : '重灌示例工作区'}
                </span>
                ：
                {isSandbox
                  ? '仅重置当前浏览器中的示例数据，不会影响真实工作区。'
                  : '仅重置 .keep/samples/showcase 下的只读示例库并切换过去，绝不影响个人与自定义工作区。'}
              </p>
            </div>
          ),
        },
        {
          id: 'maintenance',
          title: '高级维护：本地资源与示例工作区',
          meta: isSandbox ? '演示环境' : '次级操作',
          content: (
            <div className="ui-accordion-body space-y-3">
              <AssetStoragePanel
                key={activeWorkspaceId ?? 'no-workspace'}
                readOnly={sampleReadOnly}
                embedded
              />
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg)] px-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--color-text)]">
                    {isSandbox ? '重置演示数据' : '重灌示例工作区'}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                    {isSandbox
                      ? '仅重置当前浏览器中的示例数据，不会影响真实工作区。'
                      : '仅重置 .keep/samples/showcase 下的只读示例库并切换过去，绝不影响个人与自定义工作区。'}
                  </p>
                </div>
                <Button variant="danger-subtle" disabled={resettingDemo} onClick={onResetDemo}>
                  {resettingDemo ? '重灌中…' : isSandbox ? '重置演示数据' : '重置示例工作区'}
                </Button>
              </div>
            </div>
          ),
        },
      ]}
    />
  </div>
);
