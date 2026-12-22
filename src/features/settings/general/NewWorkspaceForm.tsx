import React from 'react';
import { Button } from '../../../components/ui/Button';
import { InputField } from '../../../components/ui/InputField';

interface NewWorkspaceFormProps {
  name: string;
  slug: string;
  creating: boolean;
  onNameChange: (value: string) => void;
  onSlugChange: (value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export const NewWorkspaceForm: React.FC<NewWorkspaceFormProps> = ({
  name,
  slug,
  creating,
  onNameChange,
  onSlugChange,
  onSubmit,
  onCancel,
}) => (
  <div className="ui-settings-block space-y-3">
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
          工作区名称
        </label>
        <InputField
          autoFocus
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) onSubmit();
            if (e.key === 'Escape') onCancel();
          }}
          placeholder="例如：研发知识库、读书笔记…"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
          目录标识（可选，默认自动生成）
        </label>
        <InputField
          type="text"
          value={slug}
          onChange={(e) => onSlugChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) onSubmit();
            if (e.key === 'Escape') onCancel();
          }}
          placeholder="例如：engineering-kb"
          className="font-mono"
        />
      </div>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-2xs text-[var(--color-text-faint)]">
        将自动创建独立目录并初始化 <code className="font-mono">.keep/gitkeep.db</code>
      </span>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          取消
        </Button>
        <Button
          variant="primary"
          size="sm"
          disabled={!name.trim() || creating}
          onClick={onSubmit}
        >
          {creating ? '创建中…' : '创建并切换'}
        </Button>
      </div>
    </div>
  </div>
);
