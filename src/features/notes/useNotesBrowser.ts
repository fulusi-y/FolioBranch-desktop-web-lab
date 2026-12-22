import { useEffect, useMemo, useState } from 'react';
import { useAppearance } from '../../appearance';
import { listViewActions } from '../../extensions/packs/view/actions';
import { useViews } from '../../extensions/packs/view/useViews';
import type { NoteListItemDTO } from '../../lib/gitkeep';
import {
  buildFolderNameMap,
  filterVisibleNotes,
  resolveFolderBreadcrumb,
  type NotesPageProps,
} from './notesModel';

export function useNotesBrowser({
  notes,
  archivedNotes,
  folders,
  selectedFolderId,
  presetLabelId,
  onClearPreset,
  displayMode,
  displayModeExplicit,
}: NotesPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLabelIds, setSelectedLabelIds] = useState<string[]>([]);
  const [colorFilter, setColorFilter] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [movingNote, setMovingNote] = useState<NoteListItemDTO | null>(null);
  const [railOpen, setRailOpen] = useState(true);

  useEffect(() => {
    if (!presetLabelId) return;
    setSelectedLabelIds([presetLabelId]);
    onClearPreset?.();
  }, [presetLabelId, onClearPreset]);
  const noteViews = useViews('notes');
  const [activeViewKey, setActiveViewKey] = useState('default');
  const activeView = noteViews.find((entry) => entry.key === activeViewKey);
  const activeLayout = activeView?.view.layout;
  const viewActions = activeView
    ? listViewActions(activeView.view, activeView.extensionId)
    : [];
  const { layout, chrome } = useAppearance();
  const isEditorial = layout === 'editorial';
  const isEditorialChrome = chrome === 'editorial';
  const effectiveDisplayMode = displayModeExplicit
    ? displayMode
    : isEditorial
      ? 'list'
      : 'card';
  const showDisplaySwitch = !activeLayout || activeLayout === 'list';

  useEffect(() => {
    if (activeViewKey !== 'default' && !activeView) {
      setActiveViewKey('default');
    }
  }, [activeViewKey, activeView]);

  const folderNameMap = useMemo(() => buildFolderNameMap(folders), [folders]);
  const breadcrumb = useMemo(
    () => resolveFolderBreadcrumb(folders, selectedFolderId),
    [folders, selectedFolderId],
  );
  const sourceList = showArchived ? archivedNotes : notes;

  const visibleNotes = useMemo(
    () =>
      filterVisibleNotes({
        sourceList,
        selectedFolderId,
        folders,
        colorFilter,
        selectedLabelIds,
        searchQuery,
        activeView,
      }),
    [
      sourceList,
      selectedFolderId,
      folders,
      colorFilter,
      selectedLabelIds,
      searchQuery,
      activeView,
    ],
  );

  const toggleLabelFilter = (id: string) => {
    setSelectedLabelIds((prev) =>
      prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id],
    );
  };

  const hasFilters =
    selectedLabelIds.length > 0 || Boolean(colorFilter) || Boolean(searchQuery.trim());

  const clearFilters = () => {
    setSelectedLabelIds([]);
    setColorFilter(null);
    setSearchQuery('');
  };

  const currentFolderIdForNew =
    selectedFolderId !== '__all__' && selectedFolderId !== '__root__'
      ? selectedFolderId
      : null;

  return {
    selectedFolderId,
    activeView,
    activeViewKey,
    setActiveViewKey,
    activeLayout,
    viewActions,
    noteViews,
    isEditorial,
    isEditorialChrome,
    effectiveDisplayMode,
    showDisplaySwitch,
    folderNameMap,
    breadcrumb,
    visibleNotes,
    searchQuery,
    setSearchQuery,
    selectedLabelIds,
    colorFilter,
    setColorFilter,
    showArchived,
    setShowArchived,
    railOpen,
    setRailOpen,
    movingNote,
    setMovingNote,
    toggleLabelFilter,
    hasFilters,
    clearFilters,
    currentFolderIdForNew,
  };
}

export type NotesBrowserState = ReturnType<typeof useNotesBrowser>;
