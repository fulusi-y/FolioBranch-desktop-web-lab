import React from 'react';
import { cn } from '../../../../lib/utils';
import { DictationSheetAction } from '../../../dictation/DictationSheetAction';
import type { NoteDocumentState, NotePopoverKind } from '../noteWorkspaceTypes';
import type { NoteEditorModeState } from '../useNoteEditorMode';
import { SourceInsertToolbar } from './SourceInsertToolbar';

interface NoteEditorCanvasProps {
  doc: NoteDocumentState;
  readOnly: boolean;
  openPopover: NotePopoverKind;
  showSheetTitle: boolean;
  isWideCanvas: boolean;
  paperCard: string;
  colorDef: ReturnType<typeof import('../../../../lib/gitkeep').noteColorOf>;
  editorCanvasRef: React.RefObject<HTMLDivElement | null>;
  sheetRef: React.RefObject<HTMLElement | null>;
  titleInputRef: React.RefObject<HTMLTextAreaElement | null>;
  titleReadOnly: boolean;
  displayTitle: string;
  textareaRef: NoteEditorModeState['textareaRef'];
  triggerSavePrompt: () => void;
  handleSelectEditor: (id: string) => void;
  EditorComponent: NoteEditorModeState['EditorComponent'];
  activeEditorDef: NoteEditorModeState['activeEditorDef'];
  splitPreview: boolean;
  insertSnippet: (snippet: string) => void;
  handleSelectSourceLayout: (layout: 'source' | 'split') => void;
}

export const NoteEditorCanvas: React.FC<NoteEditorCanvasProps> = ({
  doc,
  readOnly,
  openPopover,
  showSheetTitle,
  isWideCanvas,
  paperCard,
  colorDef,
  editorCanvasRef,
  sheetRef,
  titleInputRef,
  titleReadOnly,
  displayTitle,
  textareaRef,
  triggerSavePrompt,
  handleSelectEditor,
  EditorComponent,
  activeEditorDef,
  splitPreview,
  insertSnippet,
  handleSelectSourceLayout,
}) => {
  const sourceInsertToolbar =
    activeEditorDef.id === 'source' ? (
      <SourceInsertToolbar
        readOnly={readOnly}
        splitPreview={splitPreview}
        insertSnippet={insertSnippet}
        handleSelectSourceLayout={handleSelectSourceLayout}
      />
    ) : null;

  return (
    <div className="relative flex flex-1 min-h-0 flex-col overflow-hidden">
      <div ref={editorCanvasRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex min-h-full flex-col px-4 py-5 sm:px-6 sm:py-6">
          <article
            key={doc.boundId ?? 'draft-sheet'}
            ref={sheetRef}
            className={cn(
              'editor-sheet ui-sheet-elevated group/sheet relative mx-auto flex w-full flex-1 flex-col rounded-2xl border border-[color-mix(in_srgb,var(--color-border)_62%,transparent)]',
              showSheetTitle && 'editor-sheet--titled',
              isWideCanvas
                ? 'max-w-[1120px] 2xl:max-w-[1200px]'
                : 'max-w-[820px] 2xl:max-w-[880px]',
              paperCard
            )}
          >
            {doc.color !== 'default' ? (
              <span
                aria-hidden="true"
                data-testid="note-color-spine"
                className={cn(
                  'pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-2xl opacity-0 transition-opacity duration-200 motion-reduce:transition-none',
                  'group-hover/sheet:opacity-100 group-focus-within/sheet:opacity-100',
                  openPopover === 'info' && 'opacity-100'
                )}
              >
                <span className={cn('absolute inset-x-10 top-0 h-[2.5px] rounded-b-full', colorDef.edge)} />
              </span>
            ) : null}
            {doc.loading ? (
              <div className="space-y-4 px-6 pt-8 sm:px-10 sm:pt-10">
                <div className="h-8 w-2/5 animate-pulse rounded bg-[var(--color-border)]" />
                <div className="h-4 w-full animate-pulse rounded bg-[var(--color-border)]" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-[var(--color-border)]" />
              </div>
            ) : (
              <>
                {showSheetTitle ? (
                  <div className="px-6 pt-8 sm:px-10 sm:pt-10">
                    {doc.detail?.eyebrow ? (
                      <div className="mb-2 text-2xs font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-strong)]">
                        {doc.detail.eyebrow}
                      </div>
                    ) : null}
                    {titleReadOnly ? (
                      <h1
                        aria-label="笔记标题"
                        className="w-full font-serif-editorial text-[clamp(2rem,2.6vw,2.5rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--color-text)]"
                      >
                        {doc.title || displayTitle}
                      </h1>
                    ) : (
                      <textarea
                        ref={titleInputRef}
                        rows={1}
                        value={doc.title}
                        readOnly={titleReadOnly}
                        onChange={(e) => {
                          if (!titleReadOnly) {
                            doc.setTitleValue(e.target.value.replace(/\s*\n+\s*/g, ' '));
                          }
                        }}
                        onKeyDown={(e) => {
                          if (titleReadOnly) return;
                          if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                            e.preventDefault();
                            e.currentTarget.blur();
                          } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                            e.preventDefault();
                            triggerSavePrompt();
                          }
                        }}
                        placeholder={displayTitle}
                        title={
                          readOnly
                            ? '示例工作区只读'
                            : '点击直接修改笔记名称（留空则自动提取正文首行）'
                        }
                        aria-label="笔记标题"
                        className={cn(
                          'w-full resize-none overflow-hidden bg-transparent font-serif-editorial text-[clamp(2rem,2.6vw,2.5rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none',
                          readOnly && 'cursor-default'
                        )}
                      />
                    )}
                    {doc.detail?.lead ? (
                      <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-[var(--color-text-muted)]">
                        {doc.detail.lead}
                      </p>
                    ) : null}
                    {doc.detail?.meta || doc.labelNames.length > 0 ? (
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-2xs tracking-[0.02em] text-[var(--color-text-faint)]">
                        {doc.detail?.meta ? <span>{doc.detail.meta}</span> : null}
                        {doc.detail?.meta && doc.labelNames.length > 0 ? (
                          <span aria-hidden="true">·</span>
                        ) : null}
                        {doc.labelNames.map((name) => (
                          <span key={name} className="font-medium text-[var(--color-text-muted)]">
                            #{name}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    <div className="mt-5 h-px bg-[color-mix(in_srgb,var(--color-border)_65%,transparent)]" aria-hidden="true" />
                  </div>
                ) : null}
                <div
                  className={cn(
                    'px-6 pb-10 sm:px-10 sm:pb-12',
                    showSheetTitle ? 'pt-6' : 'pt-8 sm:pt-10'
                  )}
                >
                  <EditorComponent
                    noteType={doc.detail?.type ?? 'note'}
                    title={doc.title}
                    content={doc.content}
                    onContentChange={readOnly ? () => {} : doc.setContentValue}
                    textareaRef={textareaRef}
                    onSubmitRequest={readOnly ? () => {} : triggerSavePrompt}
                    onRequestEdit={
                      readOnly ? undefined : () => handleSelectEditor('wysiwyg')
                    }
                    splitPreview={splitPreview}
                    surfaceColor={doc.color}
                    readOnly={readOnly}
                    recipe={doc.detail?.recipe}
                    toolbar={sourceInsertToolbar}
                  />
                </div>
              </>
            )}
          </article>
        </div>
      </div>

      {/* Speech is floating data: keep it inside the visible paper corner
          without occupying manuscript layout space. */}
      {!readOnly && !doc.loading && activeEditorDef.id === 'wysiwyg' ? (
        <DictationSheetAction
          sheetRef={sheetRef}
          viewportRef={editorCanvasRef}
        />
      ) : null}

    </div>
  );
};
