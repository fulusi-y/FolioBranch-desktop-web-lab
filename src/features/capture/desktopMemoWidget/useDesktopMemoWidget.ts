import { useCallback, useEffect, useRef, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { emit } from '@tauri-apps/api/event';
import { useStoredThemeSync } from '../../../hooks/useStoredThemeSync';
import { api } from '../../../lib/api';

const DRAFT_KEY = 'gitkeep.desktopWidgetDraft';
const COLLAPSE_EVENT = 'foliobranch:widget-collapse';
const DATA_CHANGED_EVENT = 'foliobranch:data-changed';

export interface DesktopMemoNotice {
  kind: 'saved' | 'error';
  text: string;
}

function readDraft(): string {
  try {
    return localStorage.getItem(DRAFT_KEY) ?? '';
  } catch {
    return '';
  }
}

function writeDraft(value: string): void {
  try {
    if (value) localStorage.setItem(DRAFT_KEY, value);
    else localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Storage failures only affect persistence, not the current draft.
  }
}

export function useDesktopMemoWidget() {
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [draft, setDraftState] = useState(readDraft);
  const [submitting, setSubmitting] = useState(false);
  const [pendingFocus, setPendingFocus] = useState(false);
  const [notice, setNotice] = useState<DesktopMemoNotice | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useStoredThemeSync();

  const setDraft = useCallback((value: string) => {
    setDraftState(value);
    writeDraft(value);
  }, []);

  useEffect(() => {
    void invoke('desktop_widget_set_expanded', { expanded }).catch(() => {});
  }, [expanded]);

  useEffect(() => {
    const collapse = () => {
      setExpanded(false);
      setHovered(false);
      setFocused(false);
    };
    window.addEventListener(COLLAPSE_EVENT, collapse);
    return () => window.removeEventListener(COLLAPSE_EVENT, collapse);
  }, []);

  useEffect(() => {
    if (hovered) setExpanded(true);
  }, [hovered]);

  // Auto-collapse when the pointer leaves and the composer is not focused.
  // Drafts are persisted locally and restored on the next hover, so collapsing
  // with an unsent draft only leaves a small indicator dot on the icon.
  useEffect(() => {
    if (!expanded || hovered || focused || submitting) return;
    const timer = window.setTimeout(() => setExpanded(false), 260);
    return () => window.clearTimeout(timer);
  }, [expanded, hovered, focused, submitting]);

  useEffect(() => {
    const onBlur = () => {
      setFocused(false);
      setHovered(false);
    };
    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  }, []);

  useEffect(() => {
    if (!expanded || !pendingFocus) return;
    const timer = window.setTimeout(() => {
      textareaRef.current?.focus();
      setPendingFocus(false);
    }, 60);
    return () => window.clearTimeout(timer);
  }, [expanded, pendingFocus]);

  useEffect(() => {
    if (notice?.kind !== 'saved') return;
    const timer = window.setTimeout(() => setNotice(null), 2400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const beginDrag = useCallback((event: React.MouseEvent) => {
    if (event.button !== 0) return;
    event.preventDefault();
    void invoke('desktop_widget_start_dragging').catch(() => {});
  }, []);

  const handleSubmit = useCallback(async () => {
    const content = draft.trim();
    if (!content || submitting) return;
    setSubmitting(true);
    setNotice(null);
    try {
      const created = await api.createNote({
        type: 'memo',
        content,
        commitMessage: '[新增] 桌面小记',
      });
      setDraft('');
      const hash = created.headCommit?.hash ? ` · ${created.headCommit.hash.slice(0, 7)}` : '';
      setNotice({ kind: 'saved', text: `已记下${hash}` });
      await emit(DATA_CHANGED_EVENT).catch(() => {});
    } catch (err) {
      setNotice({ kind: 'error', text: err instanceof Error ? err.message : '保存小记失败' });
    } finally {
      setSubmitting(false);
    }
  }, [draft, setDraft, submitting]);

  const collapse = useCallback(() => {
    setHovered(false);
    setFocused(false);
    setExpanded(false);
  }, []);

  return {
    expanded,
    setExpanded,
    hovered,
    setHovered,
    focused,
    setFocused,
    draft,
    setDraft,
    submitting,
    pendingFocus,
    setPendingFocus,
    notice,
    setNotice,
    textareaRef,
    beginDrag,
    handleSubmit,
    collapse,
  };
}

export type DesktopMemoWidgetState = ReturnType<typeof useDesktopMemoWidget>;
