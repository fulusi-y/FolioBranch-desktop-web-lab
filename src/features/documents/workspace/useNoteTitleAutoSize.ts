import { useCallback, useEffect, useRef } from 'react';

interface UseNoteTitleAutoSizeOptions {
  active: boolean;
  title: string;
  content: string;
  loading: boolean;
}

export function useNoteTitleAutoSize({
  active,
  title,
  content,
  loading,
}: UseNoteTitleAutoSizeOptions) {
  const titleInputRef = useRef<HTMLTextAreaElement | null>(null);

  const resizeTitleInput = useCallback(() => {
    // Inactive note tabs are mounted but display:none; measuring them would
    // collapse the title to 0px. Re-measure when the tab becomes active.
    if (!active) return;
    const el = titleInputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [active]);

  useEffect(() => {
    resizeTitleInput();
  }, [title, loading, resizeTitleInput]);

  // The placeholder is derived from the first content line, so re-measure it
  // while the title is still empty and the body changes.
  useEffect(() => {
    if (!title.trim()) resizeTitleInput();
  }, [content, title, resizeTitleInput]);

  useEffect(() => {
    window.addEventListener('resize', resizeTitleInput);
    return () => window.removeEventListener('resize', resizeTitleInput);
  }, [resizeTitleInput]);

  return { titleInputRef, resizeTitleInput };
}
