import React, { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { CommandPaletteResultItem } from './CommandPaletteResultItem';
import type { PaletteScope } from './commandPaletteTypes';
import type { CommandPaletteState } from './useCommandPalette';

interface CommandPaletteDialogProps {
  palette: CommandPaletteState;
}

const SCOPE_OPTIONS: { id: PaletteScope; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'notes', label: '笔记' },
  { id: 'memos', label: '小记' },
  { id: 'labels', label: '标签' },
  { id: 'commands', label: '命令' },
];

export const CommandPaletteDialog: React.FC<CommandPaletteDialogProps> = ({ palette }) => {
  const {
    isEditorial,
    query,
    setQuery,
    scope,
    setScope,
    searchTokens,
    selectedIdx,
    setSelectedIdx,
    items,
    onClose,
  } = palette;
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const selected = listRef.current?.querySelector<HTMLElement>(
      '[data-palette-selected="true"]',
    );
    selected?.scrollIntoView({ block: 'nearest' });
  }, [selectedIdx, items]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[var(--color-overlay)] px-4 pt-[13vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="全局搜索与命令"
        className={cn(
          'w-full overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl',
          isEditorial ? 'max-w-2xl rounded-[1.5rem]' : 'max-w-xl rounded-2xl',
        )}
      >
        <div
          className={cn(
            'flex items-center gap-2.5 border-b border-[var(--color-border)]',
            isEditorial ? 'px-5 py-4' : 'px-4 py-3',
          )}
        >
          <Search className="h-4 w-4 text-[var(--color-text-faint)]" />
          <input
            autoFocus
            type="text"
            aria-label="全局搜索"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索笔记、小记、标签、提交哈希或快捷命令…"
            className={cn(
              'flex-1 bg-transparent text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:outline-none',
              isEditorial ? 'text-[15px]' : 'text-sm',
            )}
          />
          {query ? (
            <button
              type="button"
              aria-label="清空搜索"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setQuery('')}
              className="rounded-md p-1 text-[var(--color-text-faint)] transition-colors hover:bg-[var(--color-accent-faint)] hover:text-[var(--color-text)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
          <kbd className="rounded border border-[var(--color-border)] px-1.5 py-0.5 font-mono text-2xs text-[var(--color-text-faint)]">
            Esc
          </kbd>
        </div>

        <div
          role="group"
          aria-label="搜索范围"
          className="flex flex-wrap items-center gap-1 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg)] px-3 py-1.5"
        >
          {SCOPE_OPTIONS.map((option) => {
            const active = scope === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setScope(option.id)}
                className={cn(
                  'rounded-md px-2 py-1 text-2xs font-medium transition-colors',
                  active
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]'
                    : 'text-[var(--color-text-muted)] hover:bg-[var(--color-accent-faint)] hover:text-[var(--color-text)]',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div
          ref={listRef}
          role="listbox"
          aria-label="搜索结果"
          className={cn(
            'overflow-y-auto p-2',
            isEditorial ? 'max-h-[27rem]' : 'max-h-80',
          )}
        >
          {items.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--color-text-faint)]">
              {query.trim()
                ? '未找到匹配的文档、标签或命令'
                : '输入关键词开始搜索，或切换上方范围浏览'}
            </p>
          ) : (
            items.map((item, idx) => {
              const active = idx === selectedIdx;
              const prevGroup = idx > 0 ? items[idx - 1].group : null;
              return (
                <React.Fragment key={item.id}>
                  {item.group !== prevGroup ? (
                    <div
                      className={cn(
                        'text-[var(--color-text-faint)]',
                        isEditorial
                          ? 'px-3 pb-1.5 pt-3 font-mono text-2xs uppercase tracking-[0.12em]'
                          : 'px-2.5 pb-1 pt-2 text-2xs font-medium',
                      )}
                    >
                      {item.group}
                    </div>
                  ) : null}
                  <CommandPaletteResultItem
                    item={item}
                    active={active}
                    isEditorial={isEditorial}
                    searchTokens={searchTokens}
                    onHover={() => setSelectedIdx(idx)}
                  />
                </React.Fragment>
              );
            })
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] bg-[var(--color-bg)] px-4 py-2 text-2xs text-[var(--color-text-faint)]">
          <span>↑↓ 选择 · Enter 打开 · Esc 关闭</span>
          <span>空格分词 · #标签 仅按标签匹配</span>
        </div>
      </div>
    </div>
  );
};
