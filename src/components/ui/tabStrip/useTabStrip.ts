import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ClosableSpaceView } from '../../../hooks/usePrefs';
import type { ContextMenuEntry } from '../ContextMenu';
import { SPACE_TAB_META } from './tabStripMeta';
import { buildTabStripMenuItems } from './tabStripMenuItems';
import type {
  TabMenuState,
  TabStripScrollState,
  WorkspaceTabStripProps,
} from './tabStripTypes';

export function useTabStrip({
  activeTab,
  showPinnedToday = false,
  openSpaceTabs = [],
  docTabs,
  dirtyMap,
  counts = {},
  fadeBgClass = 'from-[var(--color-surface-muted)] from-[var(--color-bg)]',
  onSelectSpace,
  onCloseSpaceTab,
  onActivateDocTab,
  onCloseDocTab,
  onCloseOtherDocTabs,
  onCloseDocTabsToRight,
  onCloseAllDocTabs,
  onRenameDocTab,
  trailingSlot,
}: WorkspaceTabStripProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const switcherRef = useRef<HTMLDivElement>(null);
  const [scrollState, setScrollState] = useState<TabStripScrollState>({
    left: false,
    right: false,
    overflowing: false,
  });
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');
  const [renamingKey, setRenamingKey] = useState<string | null>(null);
  const [menuState, setMenuState] = useState<TabMenuState | null>(null);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const overflowing = maxScroll > 4;
    const left = el.scrollLeft > 4;
    const right = maxScroll - el.scrollLeft > 4;
    setScrollState((prev) =>
      prev.left === left && prev.right === right && prev.overflowing === overflowing
        ? prev
        : { left, right, overflowing }
    );
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateScrollState();
    const ro = new ResizeObserver(() => updateScrollState());
    ro.observe(el);
    window.addEventListener('resize', updateScrollState);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState, openSpaceTabs.length, docTabs.length]);

  // Smoothly keep the active tab visible whenever selection changes
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const activeEl = el.querySelector<HTMLElement>(`[data-tab-key="${CSS.escape(activeTab)}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
    const timer = window.setTimeout(updateScrollState, 180);
    return () => window.clearTimeout(timer);
  }, [activeTab, openSpaceTabs.length, docTabs.length, updateScrollState]);

  // Close open-tabs switcher popover on outside click / Escape
  useEffect(() => {
    if (!switcherOpen) return;
    const onDown = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSwitcherOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [switcherOpen]);

  const scrollByDelta = (delta: number) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollWidth <= el.clientWidth + 2) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      el.scrollLeft += e.deltaY;
      updateScrollState();
    }
  };

  const totalClosableCount = openSpaceTabs.length + docTabs.length;
  const showOverflowTrigger = scrollState.overflowing || totalClosableCount >= 6;
  const activeIsDoc = activeTab.startsWith('doc:');

  const normalizedQuery = filterQuery.trim().toLowerCase();
  const filteredSpaceTabs = useMemo(() => {
    if (!normalizedQuery) return openSpaceTabs;
    return openSpaceTabs.filter((s) =>
      SPACE_TAB_META[s].label.toLowerCase().includes(normalizedQuery)
    );
  }, [openSpaceTabs, normalizedQuery]);

  const filteredDocTabs = useMemo(() => {
    if (!normalizedQuery) return docTabs;
    return docTabs.filter((t) => t.title.toLowerCase().includes(normalizedQuery));
  }, [docTabs, normalizedQuery]);

  useEffect(() => {
    if (renamingKey && !docTabs.some((tab) => tab.key === renamingKey)) {
      setRenamingKey(null);
    }
  }, [docTabs, renamingKey]);

  const openDocMenu = useCallback(
    (tabKey: string, label: string, event: React.MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      setMenuState({
        kind: 'doc',
        key: tabKey,
        label,
        x: event.clientX,
        y: event.clientY,
      });
    },
    []
  );

  const openSpaceMenu = useCallback((space: ClosableSpaceView, event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setMenuState({
      kind: 'space',
      key: space,
      label: SPACE_TAB_META[space].label,
      x: event.clientX,
      y: event.clientY,
    });
  }, []);

  const closeMenu = useCallback(() => setMenuState(null), []);

  const menuItems = useMemo<ContextMenuEntry[]>(
    () =>
      buildTabStripMenuItems({
        menuState,
        renamingKey,
        docTabs,
        openSpaceTabs,
        onStartRename: setRenamingKey,
        onCloseDocTab,
        onCloseOtherDocTabs,
        onCloseDocTabsToRight,
        onCloseAllDocTabs,
        onCloseSpaceTab,
      }),
    [
      menuState,
      renamingKey,
      docTabs,
      openSpaceTabs,
      onCloseDocTab,
      onCloseOtherDocTabs,
      onCloseDocTabsToRight,
      onCloseAllDocTabs,
      onCloseSpaceTab,
    ],
  );

  return {
    activeTab,
    showPinnedToday,
    openSpaceTabs,
    docTabs,
    dirtyMap,
    counts,
    fadeBgClass,
    onSelectSpace,
    onCloseSpaceTab,
    onActivateDocTab,
    onCloseDocTab,
    onCloseOtherDocTabs,
    onCloseDocTabsToRight,
    onCloseAllDocTabs,
    onRenameDocTab,
    trailingSlot,
    scrollRef,
    switcherRef,
    scrollState,
    switcherOpen,
    setSwitcherOpen,
    filterQuery,
    setFilterQuery,
    renamingKey,
    setRenamingKey,
    menuState,
    closeMenu,
    menuItems,
    scrollByDelta,
    handleWheel,
    updateScrollState,
    totalClosableCount,
    showOverflowTrigger,
    activeIsDoc,
    normalizedQuery,
    filteredSpaceTabs,
    filteredDocTabs,
    openDocMenu,
    openSpaceMenu,
  };
}

export type TabStripState = ReturnType<typeof useTabStrip>;
