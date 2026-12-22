import React from 'react';
import {
  Archive,
  ChevronRight,
  LayoutGrid,
  List,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
} from 'lucide-react';
import { IconSwitch } from '../../../components/ui/IconSwitch';
import { SearchField } from '../../../components/ui/SearchField';
import { SelectField } from '../../../components/ui/SelectField';
import { ToggleButton } from '../../../components/ui/ToggleButton';
import type { LabelDTO } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import type { NotesBrowserState } from '../useNotesBrowser';
import { NotesFilterBar } from './NotesFilterBar';

interface NotesHeaderProps {
  browser: NotesBrowserState;
  labels: LabelDTO[];
  showInlineFolderRail: boolean;
  readOnly: boolean;
  onSelectFolder: (folderId: string) => void;
  onChangeDisplayMode: (mode: 'card' | 'list') => void;
  onCreateDraftInFolder: (folderId: string | null) => void;
}

export const NotesHeader: React.FC<NotesHeaderProps> = ({
  browser,
  labels,
  showInlineFolderRail,
  readOnly,
  onSelectFolder,
  onChangeDisplayMode,
  onCreateDraftInFolder,
}) => {
  const {
    selectedFolderId,
    railOpen,
    setRailOpen,
    breadcrumb,
    visibleNotes,
    noteViews,
    activeViewKey,
    setActiveViewKey,
    isEditorialChrome,
    searchQuery,
    setSearchQuery,
    showArchived,
    setShowArchived,
    showDisplaySwitch,
    effectiveDisplayMode,
    currentFolderIdForNew,
  } = browser;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
      <div className="flex min-w-0 items-center gap-1.5 text-sm">
        {showInlineFolderRail ? (
          <button
            type="button"
            onClick={() => setRailOpen((v) => !v)}
            className="mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)] text-[var(--color-text-muted)] dark:hover:bg-[var(--color-surface-subtle)]"
            aria-label={railOpen ? '收起文件夹栏' : '展开文件夹栏'}
            title={railOpen ? '收起文件夹栏' : '展开文件夹栏'}
          >
            {railOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => onSelectFolder('__all__')}
          className={cn(
            'font-serif-editorial text-xl font-semibold transition-colors',
            selectedFolderId === '__all__'
              ? 'text-[var(--color-text)]'
              : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] dark:hover:text-[var(--color-text)]'
          )}
        >
          全部笔记
        </button>
        {selectedFolderId === '__root__' ? (
          <>
            <ChevronRight className="h-4 w-4 text-[var(--color-text-faint)]" />
            <span className="folio-page-title font-serif-editorial text-xl font-semibold text-[var(--color-text)]">
              根目录
            </span>
          </>
        ) : null}
        {breadcrumb.map((f, idx) => (
          <React.Fragment key={f.id}>
            <ChevronRight className="h-4 w-4 text-[var(--color-text-faint)]" />
            <button
              type="button"
              onClick={() => onSelectFolder(f.id)}
              className={cn(
                'truncate font-serif-editorial text-xl font-semibold',
                idx === breadcrumb.length - 1
                  ? 'text-[var(--color-text)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
              )}
            >
              {f.name}
            </button>
          </React.Fragment>
        ))}
        <span className="ml-2 text-xs text-[var(--color-text-faint)] tabular-nums">{visibleNotes.length} 篇</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {noteViews.length > 0 ? (
          <SelectField
            aria-label="扩展视图"
            value={activeViewKey}
            onChange={(event) => setActiveViewKey(event.target.value)}
            variant={isEditorialChrome ? 'minimal' : 'boxed'}
            className="w-32 sm:w-36"
            options={[
              { value: 'default', label: '默认视图' },
              ...noteViews.map((entry) => ({
                value: entry.key,
                label: entry.view.label,
              })),
            ]}
          />
        ) : null}

        <SearchField
          className="w-32 sm:w-44"
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={() => setSearchQuery('')}
          placeholder="筛选笔记…"
          ariaLabel="筛选笔记"
          variant={isEditorialChrome ? 'minimal' : 'boxed'}
          icon={<Search className="h-3.5 w-3.5 text-[var(--color-text-faint)]" />}
        />

        <ToggleButton
          pressed={showArchived}
          onClick={() => setShowArchived((v) => !v)}
          variant={isEditorialChrome ? 'underline' : 'pill'}
          icon={<Archive className="h-3.5 w-3.5" />}
        >
          <span>已归档</span>
        </ToggleButton>

        {showDisplaySwitch ? (
          <IconSwitch
            ariaLabel="笔记视图"
            variant={isEditorialChrome ? 'underline' : 'segmented'}
            value={effectiveDisplayMode}
            onChange={(id) => onChangeDisplayMode(id as 'card' | 'list')}
            options={[
              { id: 'card', label: '卡片视图', icon: <LayoutGrid className="h-3.5 w-3.5" /> },
              { id: 'list', label: '列表视图', icon: <List className="h-3.5 w-3.5" /> },
            ]}
          />
        ) : null}

        {!readOnly ? (
          <button
            type="button"
            onClick={() => onCreateDraftInFolder(currentFolderIdForNew)}
            title={currentFolderIdForNew ? '在当前文件夹中新建笔记' : '在未归夹根目录新建笔记'}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-3 py-1.5 text-xs font-medium text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-strong)] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{currentFolderIdForNew ? '在此夹新建' : '新建笔记'}</span>
          </button>
        ) : null}
      </div>

      <NotesFilterBar browser={browser} labels={labels} />
    </div>
  );
};
