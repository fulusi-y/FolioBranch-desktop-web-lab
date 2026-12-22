import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Calendar,
  FileText,
  Hash,
  StickyNote,
} from 'lucide-react';
import { noteColorOf } from '../../../../lib/gitkeep';
import { cn } from '../../../../lib/utils';
import type { FloatingMentionMenuProps } from './floatingMenuTypes';
import type { MentionOption } from './popupPlacement';
import {
  computePopupPlacement,
  scrollChildIntoContainer,
} from './popupPlacement';

export const FloatingMentionMenu: React.FC<FloatingMentionMenuProps> = ({
  items,
  selectedIndex,
  coords,
  query,
  surfaceColor,
  popupRef,
  isKeyboardNavRef,
  onSelect,
  onHover,
}) => {
  const listRef = useRef<HTMLDivElement>(null);
  const colorDef = noteColorOf(surfaceColor);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-idx="${selectedIndex}"]`) ?? null;
    scrollChildIntoContainer(listRef.current, el);
  }, [selectedIndex]);

  const grouped: { group: string; entries: { item: MentionOption; idx: number }[] }[] = [];
  items.forEach((item, idx) => {
    let bucket = grouped.find((group) => group.group === item.group);
    if (!bucket) {
      bucket = { group: item.group, entries: [] };
      grouped.push(bucket);
    }
    bucket.entries.push({ item, idx });
  });

  const { containerStyle, listMaxHeight } = computePopupPlacement(coords, 304, 280, 36);

  const renderIcon = (kind: MentionOption['kind']) => {
    if (kind === 'note') return <FileText className="h-3.5 w-3.5 text-[var(--color-accent)]" />;
    if (kind === 'memo') return <StickyNote className="h-3.5 w-3.5 text-[var(--color-highlight)]" />;
    if (kind === 'date') return <Calendar className="h-3.5 w-3.5 text-[var(--color-info)]" />;
    return <Hash className="h-3.5 w-3.5 text-[var(--color-info)]" />;
  };

  const node = (
    <div
      ref={popupRef}
      style={containerStyle}
      onMouseDown={(event) => {
        event.preventDefault();
      }}
      onMouseMove={() => {
        isKeyboardNavRef.current = false;
      }}
      className={cn(
        'fixed z-[60] w-[304px] overflow-hidden rounded-xl border shadow-2xl transition-colors',
        colorDef.popoverSurface,
      )}
    >
      <div
        className={cn(
          'flex items-center justify-between border-b px-3 py-2 text-2xs text-[var(--color-text-faint)]',
          colorDef.popoverDivider,
        )}
      >
        <span className="font-medium">
          引用文档、日期或标签{query ? ` · @${query}` : ''}
        </span>
        <span className="font-mono text-2xs">↑↓ ↵</span>
      </div>

      <div ref={listRef} style={{ maxHeight: listMaxHeight }} className="relative overflow-y-auto p-1.5">
        {items.length === 0 ? (
          <div className="py-6 text-center text-xs text-[var(--color-text-faint)]">
            未找到匹配引用「@{query}」
          </div>
        ) : (
          grouped.map((group, index) => (
            <div
              key={group.group}
              className={cn(
                index > 0 && 'mt-1.5 border-t pt-1.5',
                index > 0 && colorDef.popoverDivider,
              )}
            >
              <div className="px-2 pb-1 pt-0.5 text-2xs font-medium text-[var(--color-text-faint)]">
                {group.group}
              </div>
              {group.entries.map(({ item, idx }) => {
                const active = idx === selectedIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-idx={idx}
                    onMouseMove={() => {
                      if (!isKeyboardNavRef.current && idx !== selectedIndex) onHover(idx);
                    }}
                    onClick={() => onSelect(item)}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors',
                      active
                        ? colorDef.popoverActive
                        : cn('text-[var(--color-text-secondary)]', colorDef.popoverHover),
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-md border',
                        colorDef.popoverIcon,
                      )}
                    >
                      {renderIcon(item.kind)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium">{item.label}</span>
                      {item.subtitle ? (
                        <span className="block truncate text-2xs text-[var(--color-text-faint)]">
                          {item.subtitle}
                        </span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          ))
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
};
