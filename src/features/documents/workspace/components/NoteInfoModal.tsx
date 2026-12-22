import React from 'react';
import { Check, Info, Tag, X } from 'lucide-react';
import {
  DOC_KINDS,
  NOTE_COLORS,
  formatDateTime,
} from '../../../../lib/gitkeep';
import { noteRecipeLabel } from '../../../../lib/noteRecipes';
import { cn } from '../../../../lib/utils';
import type { NoteBranch, NoteDocumentState, NotePopoverKind } from '../noteWorkspaceTypes';
import { NoteHeaderFields, type NoteHeaderDraft } from './NoteHeaderFields';

interface NoteInfoModalProps {
  openPopover: NotePopoverKind;
  setOpenPopover: React.Dispatch<React.SetStateAction<NotePopoverKind>>;
  doc: NoteDocumentState;
  readOnly: boolean;
  allLabels: { id: string; name: string }[];
  headerDraft: NoteHeaderDraft;
  setHeaderDraft: React.Dispatch<React.SetStateAction<NoteHeaderDraft>>;
  savingHeader: boolean;
  savePageHeader: () => Promise<void>;
  activeBranch: NoteBranch | undefined;
  charCount: number;
  lineCount: number;
}

export const NoteInfoModal: React.FC<NoteInfoModalProps> = ({
  openPopover,
  setOpenPopover,
  doc,
  readOnly,
  allLabels,
  headerDraft,
  setHeaderDraft,
  savingHeader,
  savePageHeader,
  activeBranch,
  charCount,
  lineCount,
}) => {
  if (openPopover !== 'info') return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-overlay)] p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setOpenPopover('none');
      }}
    >
      <div className="max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-[var(--color-accent)]" />
            <h3 className="text-sm font-semibold text-[var(--color-text)]">文档仓库信息</h3>
          </div>
          <button
            type="button"
            onClick={() => setOpenPopover('none')}
            aria-label="关闭文档信息"
            className="rounded-lg p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs">
              <NoteHeaderFields
                doc={doc}
                readOnly={readOnly}
                headerDraft={headerDraft}
                setHeaderDraft={setHeaderDraft}
                savingHeader={savingHeader}
                savePageHeader={savePageHeader}
              />
          {doc.detail?.recipe ? (
            <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)]/60 px-3 py-2">
              <span className="text-2xs text-[var(--color-text-faint)]">文档配方</span>
              <p className="mt-0.5 text-sm font-medium text-[var(--color-text)]">
                {noteRecipeLabel(doc.detail.recipe)}
              </p>
              <p className="mt-0.5 text-2xs leading-relaxed text-[var(--color-text-faint)]">
                `/` 插入菜单会优先展示该配方的推荐块，其他块仍可正常搜索使用。
              </p>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-2xs text-[var(--color-text-faint)]">形态类型</span>
              <p className="mt-1 text-sm font-medium">
                <span className={DOC_KINDS[doc.detail?.type ?? 'note'].accentText}>
                  {DOC_KINDS[doc.detail?.type ?? 'note'].name}
                </span>
              </p>
            </div>
            <div>
              <span className="text-2xs text-[var(--color-text-faint)]">当前分支 / HEAD</span>
              <p className="mt-1 font-mono text-[var(--color-text)]">
                {activeBranch?.name ?? 'main'} · {doc.detail?.headCommit?.hash ?? '未建仓'}
              </p>
            </div>
            <div>
              <span className="text-2xs text-[var(--color-text-faint)]">字数与行数</span>
              <p className="mt-1 font-mono tabular-nums text-[var(--color-text)]">
                {charCount} 字 · {lineCount} 行
              </p>
            </div>
            <div>
              <span className="text-2xs text-[var(--color-text-faint)]">提交次数</span>
              <p className="mt-1 font-mono tabular-nums text-[var(--color-text)]">
                {doc.detail?.commits.length ?? 0} 次存档 · {doc.detail?.branches.length ?? 1} 个分支
              </p>
            </div>
            <div>
              <span className="text-2xs text-[var(--color-text-faint)]">创建时间</span>
              <p className="mt-1 font-mono tabular-nums text-[var(--color-text-muted)]">
                {doc.detail ? formatDateTime(doc.detail.createdAt) : '草稿尚未建仓'}
              </p>
            </div>
            <div>
              <span className="text-2xs text-[var(--color-text-faint)]">最后更新</span>
              <p className="mt-1 font-mono tabular-nums text-[var(--color-text-muted)]">
                {doc.detail ? formatDateTime(doc.detail.updatedAt) : '草稿尚未建仓'}
              </p>
            </div>
          </div>

          {!readOnly ? (
            <div className="border-t border-[var(--color-border)] pt-3">
              <span className="text-2xs text-[var(--color-text-faint)]">
                纸张边缘色
              </span>
              <p className="mt-0.5 text-2xs leading-relaxed text-[var(--color-text-faint)]">
                悬停纸张或开始编辑时显示在左边缘，纸白不显示。
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {NOTE_COLORS.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    title={color.label}
                    onClick={() => doc.setColorValue(color.id)}
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-full transition-transform hover:scale-105',
                      color.dot,
                      doc.color === color.id &&
                        'ring-2 ring-[var(--color-accent)] ring-offset-1 ring-offset-[var(--color-surface)]',
                    )}
                  >
                    {doc.color === color.id ? (
                      <Check className="h-3.5 w-3.5 text-[var(--color-text)]" />
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {doc.boundId && doc.detail && allLabels.length > 0 ? (
            <div className="border-t border-[var(--color-border)] pt-3">
              <span className="text-2xs text-[var(--color-text-faint)]">快速关联已有标签</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {allLabels.map((lb) => {
                  const has = doc.labelNames.includes(lb.name);
                  return (
                    <button
                      key={lb.id}
                      type="button"
                      onClick={() =>
                        doc.updateLabels(
                          has ? doc.labelNames.filter((n) => n !== lb.name) : [...doc.labelNames, lb.name]
                        )
                      }
                      className={cn(
                        'rounded-md border px-2 py-0.5 text-xs transition-colors',
                        has
                          ? 'border-[color-mix(in_srgb,var(--color-accent)_40%,transparent)] bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)] text-[var(--color-accent-strong)] font-medium'
                          : 'border-[var(--color-border)] text-[var(--color-text-muted)]'
                      )}
                    >
                      #{lb.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {doc.detail && doc.detail.allTags.length > 0 ? (
            <div className="border-t border-[var(--color-border)] pt-3">
              <span className="text-2xs text-[var(--color-text-faint)]">版本标记</span>
              <div className="mt-1.5 flex flex-wrap gap-3">
                {doc.detail.allTags.map((tg) => (
                  <span key={tg.id} className="inline-flex items-center gap-1 font-medium text-[var(--color-highlight-strong)]">
                    <Tag className="h-3 w-3" />
                    <span>{tg.name}</span>
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
