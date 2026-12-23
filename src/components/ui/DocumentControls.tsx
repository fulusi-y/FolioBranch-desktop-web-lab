import React, { useEffect, useRef, useState } from 'react';
import { Check, Hash, Palette, Plus } from 'lucide-react';
import { labelColorClass, NOTE_COLORS, noteColorOf, type LabelDTO } from '../../lib/gitkeep';
import { cn } from '../../lib/utils';

interface ColorPickerPopoverProps {
  value: string;
  onChange: (nextColor: string) => void;
  /** Direction the popover opens relative to trigger */
  placement?: 'top-left' | 'bottom-right';
  /** Show active color dot next to icon */
  showDot?: boolean;
  className?: string;
}

export const ColorPickerPopover: React.FC<ColorPickerPopoverProps> = ({
  value,
  onChange,
  placement = 'top-left',
  showDot = false,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const colorDef = noteColorOf(value);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex h-8 items-center justify-center gap-1.5 rounded-lg text-xs text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]',
          showDot ? 'px-2.5' : 'w-8'
        )}
        aria-label="更换背景色"
        aria-expanded={open}
      >
        <Palette className="h-3.5 w-3.5" />
        {showDot ? <span className={cn('h-2.5 w-2.5 rounded-full', colorDef.dot)} /> : null}
      </button>

      {open ? (
        <div
          className={cn(
            'absolute z-40 flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 shadow-xl',
            placement === 'top-left' ? 'bottom-full left-0 mb-1.5' : 'right-0 top-9'
          )}
        >
          {NOTE_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              title={c.label}
              onClick={() => {
                onChange(c.id);
                setOpen(false);
              }}
              className={cn(
                'flex h-6 w-6 items-center justify-center rounded-full transition-transform hover:scale-110',
                c.dot,
                value === c.id && 'ring-2 ring-[var(--color-accent)] ring-offset-1 ring-offset-[var(--color-surface)]'
              )}
            >
              {value === c.id ? <Check className="h-3 w-3 text-[var(--color-text)]" /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};

interface LabelPickerPopoverProps {
  selectedNames: string[];
  allLabels: LabelDTO[];
  onChange: (nextNames: string[]) => void;
  placement?: 'top-left' | 'bottom-left';
  showText?: boolean;
  count?: number;
  className?: string;
}

export const LabelPickerPopover: React.FC<LabelPickerPopoverProps> = ({
  selectedNames,
  allLabels,
  onChange,
  placement = 'top-left',
  showText = false,
  count,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const cleanInput = input.trim().replace(/^#+/, '').trim();

  // Merge server labels with any newly attached custom selectedNames so custom tags show immediately
  const mergedNames = Array.from(new Set([...selectedNames, ...allLabels.map((l) => l.name)]));
  const filteredNames = cleanInput
    ? mergedNames.filter((name) => name.toLowerCase().includes(cleanInput.toLowerCase()))
    : mergedNames;
  const exactExists = mergedNames.some((name) => name.toLowerCase() === cleanInput.toLowerCase());

  const toggle = (name: string) => {
    onChange(selectedNames.includes(name) ? selectedNames.filter((n) => n !== name) : [...selectedNames, name]);
  };

  const addNew = () => {
    if (!cleanInput) return;
    const matched = mergedNames.find((n) => n.toLowerCase() === cleanInput.toLowerCase());
    const targetName = matched ?? cleanInput;
    if (!selectedNames.includes(targetName)) {
      onChange([...selectedNames, targetName]);
    }
    setInput('');
  };

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex h-7 items-center justify-center gap-1 rounded-lg text-xs text-[var(--color-text-muted)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)]',
          showText || (typeof count === 'number' && count > 0) ? 'px-2' : 'w-7'
        )}
        aria-label="管理标签"
        aria-expanded={open}
        title="添加或管理标签"
      >
        <Hash className="h-3.5 w-3.5" />
        {showText ? <span>标签</span> : null}
        {!showText && typeof count === 'number' && count > 0 ? (
          <span className="2xl:hidden text-2xs font-medium tabular-nums text-[var(--color-text-muted)]">
            {count}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          className={cn(
            'absolute z-40 w-60 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 shadow-xl',
            placement === 'top-left' ? 'bottom-full left-0 mb-1.5' : 'left-0 top-9'
          )}
        >
          <div className="flex items-center gap-1 border-b border-[var(--color-border)] pb-2">
            <input
              autoFocus
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  addNew();
                }
              }}
              placeholder="搜索或输入新标签名…"
              className="w-full bg-transparent text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:outline-none"
            />
            <button
              type="button"
              disabled={!cleanInput}
              onClick={addNew}
              className="rounded p-1 text-[var(--color-accent-strong)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-35"
              aria-label="新建并添加标签"
              title="新建并添加标签"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-2 max-h-48 space-y-0.5 overflow-y-auto">
            {cleanInput && !exactExists ? (
              <button
                type="button"
                onClick={addNew}
                className="flex w-full items-center gap-1.5 rounded-md bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)] px-2 py-1.5 text-left text-xs font-medium text-[var(--color-accent-strong)] hover:bg-[color-mix(in_srgb,var(--color-accent)_15%,transparent)]"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">新建并添加「#{cleanInput}」</span>
              </button>
            ) : null}

            {filteredNames.map((name) => {
              const checked = selectedNames.includes(name);
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => toggle(name)}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs hover:bg-[var(--color-surface-subtle)]"
                >
                  <span className={cn('truncate font-medium', labelColorClass(name))}>#{name}</span>
                  {checked ? <Check className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" /> : null}
                </button>
              );
            })}

            {filteredNames.length === 0 && !cleanInput ? (
              <p className="px-2 py-1 text-2xs text-[var(--color-text-faint)]">输入名称并回车即可创建自定义标签</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};
