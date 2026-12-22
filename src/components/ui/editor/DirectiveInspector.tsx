import React, { useEffect, useRef, useState } from 'react';
import { Settings2, X } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../../lib/api';
import { isTauriRuntime } from '../../../lib/runtimeEngine';
import type { DirectiveAttrs } from '../../../lib/markdownDirectives';
import { cn } from '../../../lib/utils';
import { keepEditorSelection } from './inspector/inspectorFieldContext';
import { BasicDirectiveFields } from './inspector/BasicDirectiveFields';
import { GallerySplitFields } from './inspector/GallerySplitFields';
import { TextSectionFields } from './inspector/TextSectionFields';
import { VisualMediaFields } from './inspector/VisualMediaFields';

interface DirectiveInspectorProps {
  name: string;
  attrs: DirectiveAttrs;
  onChange: (next: DirectiveAttrs) => void;
  className?: string;
}

const SUPPORTED_DIRECTIVES = new Set([
  'callout',
  'progress',
  'card',
  'audio',
  'video',
  'flow',
  'details',
  'gallery',
  'section',
  'split',
  'summary',
  'steps',
  'stats',
  'toc',
  'pullquote',
  'hero',
  'sidenote',
]);

export const DirectiveInspector: React.FC<DirectiveInspectorProps> = ({
  name,
  attrs,
  onChange,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const localAssets = isTauriRuntime();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  if (!SUPPORTED_DIRECTIVES.has(name)) {
    return null;
  }

  const patch = (next: Record<string, string>) => onChange({ ...attrs, ...next });

  const pickAsset = async (
    kind: 'image' | 'video' | 'audio',
    target: 'src' | 'poster' | 'image'
  ) => {
    if (importing) return;
    if (!localAssets) {
      const value = window.prompt(
        target === 'poster'
          ? '粘贴封面图片 URL'
          : target === 'image'
            ? '粘贴图片 URL'
            : '粘贴媒体 URL（Web 演示仅支持外部链接）'
      );
      const url = value?.trim();
      if (url) patch({ [target]: url });
      return;
    }
    setImporting(true);
    try {
      const asset = await api.importAsset(kind);
      if (asset) patch({ [target]: asset.relativePath });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '选择资源失败');
    } finally {
      setImporting(false);
    }
  };

  const fieldProps = {
    name,
    attrs,
    onChange,
    patch,
    importing,
    localAssets,
    pickAsset,
  };

  return (
    <div
      ref={rootRef}
      className={cn('relative shrink-0', className)}
      contentEditable={false}
      onMouseDown={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        onMouseDown={keepEditorSelection}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--color-text-faint)] transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
        title="编辑扩展块属性"
        aria-label="编辑扩展块属性"
        aria-expanded={open}
      >
        <Settings2 className="h-3.5 w-3.5" />
      </button>

      {open ? (
        <div className="absolute top-full right-0 z-50 mt-1.5 w-64 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-left shadow-xl">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-2xs font-semibold text-[var(--color-text)]">
              扩展块属性
              <span className="ml-1 font-mono text-2xs text-[var(--color-text-faint)]">
                ::{name}
              </span>
            </span>
            <button
              type="button"
              onMouseDown={keepEditorSelection}
              onClick={() => setOpen(false)}
              className="rounded-md p-0.5 text-[var(--color-text-faint)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
              aria-label="关闭属性面板"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <TextSectionFields {...fieldProps} />
          <BasicDirectiveFields {...fieldProps} />
          <VisualMediaFields {...fieldProps} />
          <GallerySplitFields {...fieldProps} />

          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onMouseDown={keepEditorSelection}
              onClick={() => setOpen(false)}
              className="rounded-lg bg-[var(--color-accent)] px-2.5 py-1 text-2xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)]"
            >
              完成
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
