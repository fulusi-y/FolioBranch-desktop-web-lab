import React from 'react';
import {
  FilePlus2,
  FileText,
  FolderOpen,
  LayoutTemplate,
  PanelLeftOpen,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import { noteRecipeFromTemplateId } from '../../lib/noteRecipes';
import {
  listContentTemplates,
  type ContentTemplateRecord,
} from '../../extensions/packs/content/store';
import { TemplatePickerDialog } from '../../components/ui/editor/TemplatePickerDialog';
import {
  timeAgo,
  type FolderDTO,
  type NoteListItemDTO,
} from '../../lib/gitkeep';

interface StudioEmptyStateProps {
  notes: NoteListItemDTO[];
  folders: FolderDTO[];
  sidebarCollapsed: boolean;
  onExpandSidebar: () => void;
  onCreateDraftNote: () => void;
  onOpenNote: (noteId: string) => void;
  onOpenCommandPalette: () => void;
}

export const StudioEmptyState: React.FC<StudioEmptyStateProps> = ({
  notes,
  folders,
  sidebarCollapsed,
  onExpandSidebar,
  onCreateDraftNote,
  onOpenNote,
  onOpenCommandPalette,
}) => {
  const [recipePickerOpen, setRecipePickerOpen] = React.useState(false);
  const recipeTemplates = React.useMemo(
    () => listContentTemplates().filter((template) => template.id.startsWith('recipe-')),
    []
  );

  const createFromRecipe = async (template: ContentTemplateRecord) => {
    try {
      const created = await api.createNote({
        type: 'note',
        title: '',
        content: template.body,
        recipe: noteRecipeFromTemplateId(template.id),
        commitMessage: `[新增] 从配方创建：${template.name}`,
      });
      setRecipePickerOpen(false);
      toast.success(`已创建「${template.name}」文档`);
      onOpenNote(created.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '创建配方文档失败');
    }
  };

  const folderNameById = React.useMemo(() => {
    const map = new Map<string, string>();
    folders.forEach((f) => map.set(f.id, f.name));
    return map;
  }, [folders]);

  const recentNotes = React.useMemo(
    () =>
      [...notes]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 6),
    [notes]
  );

  return (
    <div className="flex h-full w-full flex-col items-center justify-center overflow-y-auto px-6 py-10">
      <div className="w-full max-w-xl">
        {/* Studio Header */}
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-accent)] shadow-2xs">
            <FileText className="h-5 w-5" />
          </div>
          <h1 className="font-serif-editorial text-2xl font-semibold tracking-tight text-[var(--color-text)]">
            笔记写作台
          </h1>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-[var(--color-text-muted)]">
            左侧为完整工作区目录树，点击任意文件即可在多标签页中打开编辑；也可直接新建一篇笔记或继续最近文稿。
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onCreateDraftNote}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-4 text-xs font-medium text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-strong)] whitespace-nowrap"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              <span>新建笔记</span>
            </button>

            <button
              type="button"
              onClick={() => setRecipePickerOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 text-xs font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-subtle)] whitespace-nowrap"
            >
              <LayoutTemplate className="h-3.5 w-3.5 text-[var(--color-accent)]" />
              <span>从配方开始</span>
            </button>

            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 text-xs font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-subtle)] whitespace-nowrap"
            >
              <Search className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
              <span>快速定位文件</span>
              <kbd className="ml-0.5 font-mono text-2xs text-[var(--color-text-faint)]">⌘K</kbd>
            </button>

            {sidebarCollapsed ? (
              <button
                type="button"
                onClick={onExpandSidebar}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 text-xs font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-subtle)] whitespace-nowrap"
              >
                <PanelLeftOpen className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                <span>展开目录树</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Recent Notes Quick Resume */}
        {recentNotes.length > 0 ? (
          <div className="mt-9 border-t border-[var(--color-border)] pt-6">
            <div className="mb-3 flex items-center justify-between text-2xs font-medium text-[var(--color-text-muted)]">
              <span>最近编辑的笔记</span>
              <span className="tabular-nums">{notes.length} 篇总计</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {recentNotes.map((note) => {
                const folderName = note.folderId ? folderNameById.get(note.folderId) : null;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => onOpenNote(note.id)}
                    className="group flex items-center justify-between gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-left transition-all hover:border-[color-mix(in_srgb,var(--color-accent)_40%,transparent)] hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-raised)]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-[color-mix(in_srgb,var(--color-accent)_80%,transparent)] dark:text-[color-mix(in_srgb,var(--color-accent)_80%,transparent)]" />
                        <span className="truncate text-xs font-medium text-[var(--color-text)] group-hover:text-[var(--color-accent-strong)] dark:group-hover:text-[var(--color-accent)]">
                          {note.displayTitle}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-2xs text-[var(--color-text-faint)]">
                        <FolderOpen className="h-3 w-3 shrink-0 opacity-75" />
                        <span className="truncate">{folderName ?? '根目录'}</span>
                      </div>
                    </div>
                    <span className="shrink-0 text-2xs text-[var(--color-text-faint)] tabular-nums">
                      {timeAgo(note.updatedAt)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      {recipePickerOpen ? (
        <TemplatePickerDialog
          templates={recipeTemplates}
          title="选择文档配方"
          description="选择一个骨架开始写作；不会预填假内容，章节和图片槽位可继续编辑。"
          onCancel={() => setRecipePickerOpen(false)}
          onSelect={(template) => void createFromRecipe(template)}
        />
      ) : null}
    </div>
  );
};
