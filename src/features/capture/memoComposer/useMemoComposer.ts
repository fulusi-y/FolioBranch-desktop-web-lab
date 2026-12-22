import { useCallback, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useAppearance } from '../../../appearance';
import { dispatchDataChanged, useCaptureSurfacePref } from '../../../hooks/usePrefs';
import { api } from '../../../lib/api';
import {
  extractHeadingTitle,
  noteColorOf,
  shouldSuggestPromote,
} from '../../../lib/gitkeep';
import { getCaptureSurface, listCaptureSurfaces } from '../../../registries/captureSurfaces';
import type { MemoComposerProps } from './memoComposerModel';

export function useMemoComposer({
  variant = 'inline',
  onCaptured,
  onPromotedNote,
}: Pick<MemoComposerProps, 'variant' | 'onCaptured' | 'onPromotedNote'>) {
  const [surfaceId, setSurfaceId] = useCaptureSurfacePref();
  const [rawValue, setRawValue] = useState('');
  const [color, setColor] = useState('default');
  const [selectedLabelNames, setSelectedLabelNames] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [focused, setFocused] = useState(false);
  const { chrome } = useAppearance();
  const editorial = chrome === 'editorial';
  const isDialog = variant === 'dialog';

  const inputRef = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);

  const surfaces = listCaptureSurfaces();
  const activeSurface = getCaptureSurface(surfaceId);
  const SurfaceComponent = activeSurface.component;
  const colorDef = noteColorOf(color);

  const handleSelectSurface = (id: string) => {
    setSurfaceId(id);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleSubmit = useCallback(async () => {
    if (submitting) return;
    const serialized = activeSurface.serialize ? activeSurface.serialize(rawValue) : rawValue;
    if (!serialized.trim()) return;

    setSubmitting(true);
    try {
      const created = await api.createNote({
        type: 'memo',
        content: serialized.trim(),
        color,
        labelNames: selectedLabelNames,
        commitMessage: activeSurface.id === 'checklist' ? '[新增] 创建待办清单' : '[新增] 记录小记',
      });
      setRawValue('');
      dispatchDataChanged();
      onCaptured?.(created);
      toast.success('已保存并提交', { description: `提交 ${created.headCommit?.hash ?? ''}` });
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '捕捉失败');
    } finally {
      setSubmitting(false);
    }
  }, [submitting, activeSurface, rawValue, color, selectedLabelNames, onCaptured]);

  const handleCreateAsNote = async () => {
    if (submitting) return;
    const serialized = activeSurface.serialize ? activeSurface.serialize(rawValue) : rawValue;
    if (!serialized.trim()) return;

    setSubmitting(true);
    try {
      const extracted = extractHeadingTitle(serialized);
      const created = await api.createNote({
        type: 'note',
        title: extracted,
        content: serialized.trim(),
        color,
        labelNames: selectedLabelNames,
        commitMessage: '[新增] 从长小记升级为笔记',
      });
      setRawValue('');
      dispatchDataChanged();
      onPromotedNote?.(created);
      toast.success('已升级为笔记并在工作区打开');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '创建笔记失败');
    } finally {
      setSubmitting(false);
    }
  };

  const suggestPromote = shouldSuggestPromote(rawValue);

  return {
    inputRef,
    rawValue,
    setRawValue,
    color,
    setColor,
    selectedLabelNames,
    setSelectedLabelNames,
    submitting,
    focused,
    setFocused,
    editorial,
    isDialog,
    surfaces,
    activeSurface,
    SurfaceComponent,
    colorDef,
    handleSelectSurface,
    handleSubmit,
    handleCreateAsNote,
    suggestPromote,
  };
}

export type MemoComposerState = ReturnType<typeof useMemoComposer>;
