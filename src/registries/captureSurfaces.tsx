import React from 'react';
import { CheckSquare, PenLine, Plus, X, type LucideIcon } from 'lucide-react';
import { RichMarkdownEditor } from '../components/ui/RichMarkdownEditor';

export interface CaptureSurfaceProps {
  value: string;
  onValueChange: (v: string) => void;
  onSubmitRequest: () => void;
  inputRef: React.RefObject<HTMLTextAreaElement | HTMLInputElement | null>;
  autoFocus?: boolean;
  surfaceColor?: string;
  density?: 'inline' | 'dialog';
  onFocusChange?: (focused: boolean) => void;
}

export interface CaptureSurfaceDefinition {
  id: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  submitHint: string;
  serialize?: (raw: string) => string;
  component: React.ComponentType<CaptureSurfaceProps>;
}

const LEGACY_CAPTURE_MAP: Record<string, string> = {
  live: 'quick',
  paragraph: 'quick',
};

const registry: CaptureSurfaceDefinition[] = [];

export function registerCaptureSurface(def: CaptureSurfaceDefinition): void {
  const idx = registry.findIndex((s) => s.id === def.id);
  if (idx >= 0) {
    registry[idx] = def;
  } else {
    registry.push(def);
  }
}

export function normalizeCaptureSurfaceId(id: string): string {
  return LEGACY_CAPTURE_MAP[id] ?? id;
}

export function listCaptureSurfaces(): CaptureSurfaceDefinition[] {
  return [...registry];
}

export function getCaptureSurface(id: string): CaptureSurfaceDefinition {
  const normalized = normalizeCaptureSurfaceId(id);
  return registry.find((s) => s.id === normalized) ?? registry[0];
}

/**
 * Mode 1: Quick Memo Capture — true WYSIWYG block surface (same Tiptap engine as MemoDialog).
 * Supports `/`, `@`, Markdown shortcuts, and ⌘/Ctrl + Enter instant capture while saving pure Markdown.
 */
const QuickCaptureSurface: React.FC<CaptureSurfaceProps> = ({
  value,
  onValueChange,
  onSubmitRequest,
  autoFocus,
  surfaceColor,
  density = 'inline',
  onFocusChange,
}) => (
  <RichMarkdownEditor
    value={value}
    onChange={onValueChange}
    onSubmitRequest={() => {
      if (value.trim()) onSubmitRequest();
    }}
    compact
    autoFocus={autoFocus}
    surfaceColor={surfaceColor}
    onFocusChange={onFocusChange}
    minHeightClass={
      density === 'dialog'
        ? 'min-h-[220px] max-h-[42vh] overflow-y-auto'
        : 'min-h-[92px] max-h-[260px] overflow-y-auto'
    }
    placeholder="记下此刻的想法…"
  />
);

/**
 * Mode 2: Checklist Capture — one task per line, serialized to GFM `- [ ] ` Markdown.
 */
const ChecklistCaptureSurface: React.FC<CaptureSurfaceProps> = ({
  value,
  onValueChange,
  onSubmitRequest,
  inputRef,
  autoFocus,
  onFocusChange,
}) => {
  const rawLines = value.split('\n');
  const finalized = rawLines.length > 1 ? rawLines.slice(0, -1) : [];
  const activeLine = rawLines[rawLines.length - 1] ?? '';

  const setLines = (nextFinalized: string[], nextActive: string) => {
    if (nextFinalized.length === 0) onValueChange(nextActive);
    else onValueChange([...nextFinalized, nextActive].join('\n'));
  };

  const commitActive = () => {
    const trimmed = activeLine.trim();
    if (!trimmed) return;
    setLines([...finalized, trimmed], '');
  };

  const removeItem = (idx: number) => {
    setLines(
      finalized.filter((_, i) => i !== idx),
      activeLine
    );
  };

  const updateItem = (idx: number, text: string) => {
    const next = [...finalized];
    next[idx] = text;
    setLines(next, activeLine);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (value.trim()) onSubmitRequest();
      return;
    }
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (activeLine.trim()) commitActive();
      else if (finalized.length > 0) onSubmitRequest();
    } else if (e.key === 'Backspace' && activeLine === '' && finalized.length > 0) {
      e.preventDefault();
      const last = finalized[finalized.length - 1];
      setLines(finalized.slice(0, -1), last);
    }
  };

  return (
    <div className="space-y-1.5">
      {finalized.map((item, idx) => (
        <div key={idx} className="group flex items-center gap-2 text-[14px]">
          <span className="h-3.5 w-3.5 shrink-0 rounded-[3px] border border-[var(--color-border-strong)]" />
          <input
            type="text"
            value={item}
            onChange={(e) => updateItem(idx, e.target.value)}
            onFocus={() => onFocusChange?.(true)}
            onBlur={() => onFocusChange?.(false)}
            className="flex-1 bg-transparent text-[var(--color-text)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => removeItem(idx)}
            className="rounded p-0.5 text-[var(--color-text-faint)] opacity-0 transition-opacity hover:text-[var(--color-danger)] group-hover:opacity-100 focus:opacity-100"
            aria-label="移除条目"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}

      <div className="flex items-center gap-2 pt-0.5">
        <Plus className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
        <input
          ref={inputRef as React.RefObject<HTMLInputElement | null>}
          type="text"
          value={activeLine}
          autoFocus={autoFocus}
          onChange={(e) => setLines(finalized, e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => onFocusChange?.(true)}
          onBlur={() => onFocusChange?.(false)}
          placeholder={
            finalized.length === 0
              ? '输入待办，回车添加下一行…'
              : '继续添加，或按 ⌘↵ 捕捉…'
          }
          className="flex-1 bg-transparent text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] dark:placeholder:text-[var(--color-text-faint)] focus:outline-none"
        />
        {activeLine.trim() ? (
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              commitActive();
            }}
            className="text-xs text-[var(--color-accent-strong)] hover:underline whitespace-nowrap"
          >
            + 换行
          </button>
        ) : null}
      </div>
    </div>
  );
};

export function serializeChecklist(raw: string): string {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => (/^-\s+\[[ xX]\]\s+/.test(line) ? line : `- [ ] ${line}`))
    .join('\n');
}

registerCaptureSurface({
  id: 'quick',
  label: '随手记',
  hint: '所见即所得速记，支持 / 插块与 @ 引用，捕捉与展示形态完全一致',
  icon: PenLine,
  submitHint: '⌘↵ 捕捉',
  component: QuickCaptureSurface,
});

registerCaptureSurface({
  id: 'checklist',
  label: '待办清单',
  hint: '一行一事，提交自动存为标准 Markdown 任务行 - [ ]',
  icon: CheckSquare,
  submitHint: 'Enter 增行 · ⌘↵ 捕捉',
  serialize: serializeChecklist,
  component: ChecklistCaptureSurface,
});
