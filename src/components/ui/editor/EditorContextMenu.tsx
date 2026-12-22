import React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../../lib/utils';
import {
  blockLabel,
  runConversion,
} from './BlockActionsMenu';
import type {
  ActionItem,
  EditorContextMenuProps,
} from './contextMenu/editorContextMenuModel';
import { useEditorContextMenu } from './contextMenu/useEditorContextMenu';

export type { EditorContextMenuProps };

export const EditorContextMenu: React.FC<EditorContextMenuProps> = (props) => {
  const menu = useEditorContextMenu(props);
  const {
    editor,
    menuRef,
    coords,
    colorDef,
    hasSelection,
    blockTarget,
    conversions,
    current,
    formatActions,
    selectionActions,
    blockActions,
    tableActions,
    headerLabel,
    contextLabel,
    runAction,
    handleMenuKeyDown,
  } = menu;

  const renderActions = (() => {
  return (items: ActionItem[]) =>
    items.map((item) => {
      const Icon = item.icon;
      return (
        <button
          key={item.id}
          type="button"
          role="menuitem"
          data-action-id={item.id}
          onClick={() => runAction(item.onSelect)}
          className={cn(
            'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-2xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-accent)]',
            item.danger
              ? 'text-[var(--color-danger)] hover:bg-[color-mix(in_srgb,var(--color-danger)_8%,transparent)]'
              : cn(
                  'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]',
                  colorDef.popoverHover,
                ),
          )}
        >
          <Icon className="h-3.5 w-3.5 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          {item.shortcut ? (
            <kbd className="shrink-0 rounded border border-[var(--color-border)] px-1 py-0.5 font-mono text-2xs text-[var(--color-text-faint)]">
              {item.shortcut}
            </kbd>
          ) : null}
        </button>
      );
    });
  })();

  const node = (
    <div
      ref={menuRef}
      tabIndex={-1}
      style={{ left: coords.left, top: coords.top }}
      role="menu"
      aria-label={
        hasSelection
          ? '文本操作'
          : `块操作：${blockTarget ? blockLabel(blockTarget.node) : '编辑'}`
      }
      onMouseDown={(event) => event.preventDefault()}
      onKeyDown={handleMenuKeyDown}
      className={cn(
        'fixed z-[80] max-h-[min(70vh,520px)] w-[264px] overflow-y-auto rounded-xl border shadow-xl outline-none transition-colors',
        colorDef.popoverSurface,
      )}
    >
      <div
        className={cn(
          'flex items-center justify-between gap-2 border-b px-3 py-2',
          colorDef.popoverDivider,
        )}
      >
        <span className="text-2xs font-medium text-[var(--color-text)]">
          {headerLabel}
        </span>
        <span className="truncate text-2xs text-[var(--color-text-faint)]">
          {contextLabel}
        </span>
      </div>

      {hasSelection ? (
        <div
          className={cn(
            'flex items-center gap-0.5 border-b px-2 py-1.5',
            colorDef.popoverDivider,
          )}
          role="group"
          aria-label="文字格式"
        >
          {formatActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                role="menuitemcheckbox"
                data-format-id={action.id}
                aria-checked={action.active}
                aria-label={action.label}
                title={action.label}
                onClick={() => runAction(action.run)}
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-accent)]',
                  action.active
                    ? cn(colorDef.popoverActive, 'font-semibold')
                    : cn(
                        'text-[var(--color-text-muted)] hover:text-[var(--color-text)]',
                        colorDef.popoverHover,
                      ),
                )}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}
        </div>
      ) : null}

      {!hasSelection && blockTarget && conversions.length > 0 ? (
        <div className={cn('border-b px-2 py-1.5', colorDef.popoverDivider)}>
          <div className="px-1 pb-1 text-2xs font-medium text-[var(--color-text-faint)]">
            转换为
          </div>
          <div className="grid grid-cols-5 gap-1" role="group" aria-label="转换为">
            {conversions.map((option) => {
              const Icon = option.icon;
              const active = option.kind === current;
              return (
                <button
                  key={option.kind}
                  type="button"
                  role="menuitemradio"
                  data-conversion={option.kind}
                  aria-checked={active}
                  disabled={active}
                  onClick={() =>
                    runAction(() =>
                      runConversion(editor, blockTarget, option.kind),
                    )
                  }
                  className={cn(
                    'flex h-10 flex-col items-center justify-center gap-1 rounded-md border text-2xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-accent)]',
                    active
                      ? 'border-[var(--color-accent)]/40 bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)] text-[var(--color-text)]'
                      : 'border-transparent text-[var(--color-text-muted)] hover:border-[var(--color-border)] hover:bg-[color-mix(in_srgb,var(--color-text)_4%,transparent)] hover:text-[var(--color-text)]',
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="p-1.5">
        {renderActions(hasSelection ? selectionActions : blockActions)}
      </div>

      {tableActions.length > 0 ? (
        <div className={cn('border-t p-1.5', colorDef.popoverDivider)}>
          <div className="px-2 pb-1 text-2xs font-medium text-[var(--color-text-faint)]">
            表格
          </div>
          {renderActions(tableActions)}
        </div>
      ) : null}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
};
