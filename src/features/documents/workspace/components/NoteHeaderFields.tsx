import React from 'react';
import { noteDisplayTitle } from '../../../../lib/gitkeep';
import type { NoteDocumentState } from '../noteWorkspaceTypes';

export interface NoteHeaderDraft {
  eyebrow: string;
  lead: string;
  meta: string;
}

interface NoteHeaderFieldsProps {
  doc: NoteDocumentState;
  readOnly: boolean;
  headerDraft: NoteHeaderDraft;
  setHeaderDraft: React.Dispatch<React.SetStateAction<NoteHeaderDraft>>;
  savingHeader: boolean;
  savePageHeader: () => Promise<void>;
}

export const NoteHeaderFields: React.FC<NoteHeaderFieldsProps> = ({
  doc,
  readOnly,
  headerDraft,
  setHeaderDraft,
  savingHeader,
  savePageHeader,
}) => (
  <>
      <div>
        <label className="text-2xs text-[var(--color-text-faint)]">文档标题（留空则自动取正文首行，也可双击顶部标签重命名）</label>
        <input
          type="text"
          value={doc.title}
          readOnly={readOnly}
          onChange={(e) => {
            if (!readOnly) doc.setTitleValue(e.target.value);
          }}
          placeholder={noteDisplayTitle('', doc.content)}
          className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1.5 text-sm font-medium text-[var(--color-text)] focus:border-[var(--color-accent)] focus:outline-none read-only:cursor-default"
        />
      </div>

      <div className="space-y-2 border-t border-[var(--color-border)] pt-3">
        <div>
          <span className="text-2xs text-[var(--color-text-faint)]">
            文档页头（阅读与导出时显示）
          </span>
          <p className="mt-0.5 text-2xs leading-relaxed text-[var(--color-text-faint)]">
            用栏目、导语和元信息建立第一屏的编辑感；留空则不显示。
          </p>
        </div>
        <input
          type="text"
          value={headerDraft.eyebrow}
          readOnly={readOnly}
          onChange={(event) =>
            setHeaderDraft((prev) => ({
              ...prev,
              eyebrow: event.target.value,
            }))
          }
          placeholder="栏目 / Eyebrow，例如：产品方案 · 2026"
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1.5 text-xs text-[var(--color-text)] focus:border-[var(--color-accent)] focus:outline-none"
        />
        <textarea
          rows={2}
          value={headerDraft.lead}
          readOnly={readOnly}
          onChange={(event) =>
            setHeaderDraft((prev) => ({
              ...prev,
              lead: event.target.value,
            }))
          }
          placeholder="导语：一句话说明这篇文档要解决什么问题"
          className="w-full resize-none rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1.5 text-xs leading-relaxed text-[var(--color-text)] focus:border-[var(--color-accent)] focus:outline-none"
        />
        <input
          type="text"
          value={headerDraft.meta}
          readOnly={readOnly}
          onChange={(event) =>
            setHeaderDraft((prev) => ({
              ...prev,
              meta: event.target.value,
            }))
          }
          placeholder="元信息，例如：2026-12 · 作者 · 阅读 8 分钟"
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1.5 text-xs text-[var(--color-text)] focus:border-[var(--color-accent)] focus:outline-none"
        />
        {!readOnly ? (
          <button
            type="button"
            disabled={!doc.boundId || savingHeader}
            onClick={() => void savePageHeader()}
            className="inline-flex h-7 items-center rounded-lg bg-[var(--color-accent)] px-3 text-2xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)] disabled:opacity-50"
          >
            {savingHeader ? '保存中…' : '保存页头'}
          </button>
        ) : null}
      </div>
  </>
);
