import React from 'react';
import { StickyNote } from 'lucide-react';

interface DesktopMemoWidgetIconProps {
  hasDraft: boolean;
  onMouseDown: (event: React.MouseEvent) => void;
  onOpen: () => void;
}

export const DesktopMemoWidgetIcon: React.FC<DesktopMemoWidgetIconProps> = ({
  hasDraft,
  onMouseDown,
  onOpen,
}) => {
  return (
    <button
      type="button"
      aria-label="打开快速小记"
      title="悬浮展开 · 点击输入 · 拖动移动"
      onMouseDown={onMouseDown}
      onClick={onOpen}
      className="relative flex h-12 w-12 select-none items-center justify-center rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-highlight-strong)] shadow-md transition-colors hover:border-[var(--color-highlight)] hover:bg-[var(--color-bg-subtle)]"
    >
      <StickyNote className="h-5 w-5" />
      {hasDraft ? (
        <span
          aria-label="有未保存草稿"
          className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--color-highlight)]"
        />
      ) : null}
    </button>
  );
};
