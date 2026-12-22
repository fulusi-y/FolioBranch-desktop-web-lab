import React, { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { dispatchDataChanged } from '../../hooks/usePrefs';
import { api } from '../../lib/api';
import type { LabelDTO } from '../../lib/gitkeep';
import {
  filterLabelsByQuery,
  getMaxLabelCount,
  getUnusedLabels,
  sortLabels,
} from './labelsSelectors';
import { buildTaxonomyTree } from './taxonomy';
import type { LabelSort } from './labelsTypes';

interface UseLabelCrudOptions {
  labels: LabelDTO[];
}

export function useLabelCrud({ labels }: UseLabelCrudOptions) {
  const [tagSearch, setTagSearch] = useState('');
  const [newTagName, setNewTagName] = useState('');
  const [creatingTag, setCreatingTag] = useState(false);
  const [labelSort, setLabelSort] = useState<LabelSort>('count');
  const [taxonomyView, setTaxonomyView] = useState<'tree' | 'flat'>('tree');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const [editingLabelId, setEditingLabelId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [mergingLabelId, setMergingLabelId] = useState<string | null>(null);
  const [mergeTargetId, setMergeTargetId] = useState<string>('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  const renameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingLabelId) {
      window.setTimeout(() => renameInputRef.current?.select(), 20);
    }
  }, [editingLabelId]);

  const hasNestedTags = useMemo(() => labels.some((l) => l.name.includes('/')), [labels]);
  const sortedLabels = useMemo(() => sortLabels(labels, labelSort), [labels, labelSort]);
  const manageFilteredLabels = useMemo(
    () => filterLabelsByQuery(sortedLabels, tagSearch),
    [sortedLabels, tagSearch]
  );
  const taxonomyTree = useMemo(
    () => buildTaxonomyTree(manageFilteredLabels, labelSort),
    [manageFilteredLabels, labelSort]
  );
  const unusedLabels = useMemo(() => getUnusedLabels(labels), [labels]);
  const maxLabelCount = useMemo(() => getMaxLabelCount(labels), [labels]);

  const createLabelByName = async (rawName: string) => {
    const cleaned = rawName.trim().replace(/^#+/, '').trim();
    if (!cleaned || creatingTag) return;
    setCreatingTag(true);
    try {
      const created = await api.createLabel(cleaned);
      setNewTagName('');
      dispatchDataChanged();
      toast.success(`已创建标签 #${created.name}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '创建标签失败');
    } finally {
      setCreatingTag(false);
    }
  };

  const handleCreateLabelForm = async (e: React.FormEvent) => {
    e.preventDefault();
    await createLabelByName(newTagName);
  };

  const startRename = (lb: LabelDTO) => {
    setMergingLabelId(null);
    setConfirmDeleteId(null);
    setEditingLabelId(lb.id);
    setEditingName(lb.name);
  };

  const commitRename = async (lb: LabelDTO) => {
    const next = editingName.trim().replace(/^#+/, '').trim();
    setEditingLabelId(null);
    if (!next || next === lb.name) return;
    setBusyAction(true);
    try {
      const res = await api.updateLabel(lb.id, { name: next });
      dispatchDataChanged();
      if (res.merged) {
        toast.success(`标签 #${lb.name} 已合并至已有标签 #${res.label.name}`);
      } else {
        toast.success(`已全局重命名为 #${res.label.name}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '重命名失败');
    } finally {
      setBusyAction(false);
    }
  };

  const startMerge = (lb: LabelDTO) => {
    setEditingLabelId(null);
    setConfirmDeleteId(null);
    const firstTarget = labels.find((other) => other.id !== lb.id);
    setMergingLabelId(lb.id);
    setMergeTargetId(firstTarget?.id ?? '');
  };

  const commitMerge = async (source: LabelDTO) => {
    if (!mergeTargetId || mergeTargetId === source.id) return;
    setBusyAction(true);
    try {
      const res = await api.updateLabel(source.id, { mergeIntoId: mergeTargetId });
      setMergingLabelId(null);
      dispatchDataChanged();
      toast.success(`已将 #${source.name} 合并至 #${res.label.name}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '合并标签失败');
    } finally {
      setBusyAction(false);
    }
  };

  const commitDelete = async (lb: LabelDTO) => {
    setBusyAction(true);
    try {
      await api.deleteLabel(lb.id);
      setConfirmDeleteId(null);
      dispatchDataChanged();
      toast.success(`已移除标签 #${lb.name}（文档内容已保留）`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '删除标签失败');
    } finally {
      setBusyAction(false);
    }
  };

  const handleCleanupUnused = async () => {
    if (unusedLabels.length === 0 || busyAction) return;
    setBusyAction(true);
    try {
      const res = await api.cleanupUnusedLabels();
      dispatchDataChanged();
      toast.success(`已清理 ${res.removed} 个未使用的空标签`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '清理失败');
    } finally {
      setBusyAction(false);
    }
  };

  return {
    tagSearch,
    setTagSearch,
    newTagName,
    setNewTagName,
    creatingTag,
    labelSort,
    setLabelSort,
    taxonomyView,
    setTaxonomyView,
    collapsedGroups,
    setCollapsedGroups,
    editingLabelId,
    setEditingLabelId,
    editingName,
    setEditingName,
    mergingLabelId,
    setMergingLabelId,
    mergeTargetId,
    setMergeTargetId,
    confirmDeleteId,
    setConfirmDeleteId,
    busyAction,
    renameInputRef,
    hasNestedTags,
    sortedLabels,
    manageFilteredLabels,
    taxonomyTree,
    unusedLabels,
    maxLabelCount,
    createLabelByName,
    handleCreateLabelForm,
    startRename,
    commitRename,
    startMerge,
    commitMerge,
    commitDelete,
    handleCleanupUnused,
  };
}

export type LabelCrudState = ReturnType<typeof useLabelCrud>;
