import React from 'react';
import { cn } from '../../lib/utils';
import { MemoComposerFooter } from './memoComposer/MemoComposerFooter';
import { MemoComposerHeader } from './memoComposer/MemoComposerHeader';
import { MemoComposerLabels } from './memoComposer/MemoComposerLabels';
import { MemoComposerPromotePrompt } from './memoComposer/MemoComposerPromotePrompt';
import type { MemoComposerProps } from './memoComposer/memoComposerModel';
import { useMemoComposer } from './memoComposer/useMemoComposer';

export type { MemoComposerProps };

export const MemoComposer: React.FC<MemoComposerProps> = ({
  labels,
  autoFocus = false,
  variant = 'inline',
  onRequestClose,
  onCaptured,
  onPromotedNote,
  className,
}) => {
  const composer = useMemoComposer({ variant, onCaptured, onPromotedNote });
  const {
    isDialog,
    editorial,
    colorDef,
    focused,
    SurfaceComponent,
    rawValue,
    setRawValue,
    handleSubmit,
    inputRef,
    setFocused,
  } = composer;

  return (
    <div
      data-variant={isDialog ? 'dialog' : editorial ? 'editorial' : 'boxed'}
      className={cn(
        'transition-colors duration-150',
        isDialog
          ? 'flex min-h-0 flex-col bg-transparent'
          : editorial
            ? 'border-b border-[var(--color-border)] bg-transparent pb-1'
            : cn(
                'rounded-xl border shadow-[var(--elevation-card)]',
                colorDef.card,
                focused
                  ? 'border-[var(--color-border-strong)]'
                  : 'border-[color-mix(in_srgb,var(--color-border)_72%,transparent)]'
              ),
        className
      )}
    >
      {/* Single-row header: dialog title + capture mode switcher + shortcut hint. */}
      <MemoComposerHeader composer={composer} onRequestClose={onRequestClose} />

      {/* Main Capture Surface Input */}
      <div
        className={cn(
          isDialog ? 'px-5 py-4' : 'px-4 py-3',
          editorial && !isDialog && 'px-0'
        )}
      >
        <SurfaceComponent
          value={rawValue}
          onValueChange={setRawValue}
          onSubmitRequest={handleSubmit}
          inputRef={inputRef}
          autoFocus={autoFocus}
          surfaceColor={composer.color}
          density={isDialog ? 'dialog' : 'inline'}
          onFocusChange={setFocused}
        />
      </div>

      {/* Selected Labels Preview */}
      <MemoComposerLabels composer={composer} />

      {/* Long Memo -> Promote Soft Prompt */}
      <MemoComposerPromotePrompt composer={composer} />

      {/* Footer Actions */}
      <MemoComposerFooter composer={composer} labels={labels} />
    </div>
  );
};
