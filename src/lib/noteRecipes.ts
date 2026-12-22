export interface NoteRecipe {
  key: string;
  label: string;
  /** Insert-command IDs that fit this document recipe, in display order. */
  recommended: string[];
}

/**
 * Document recipes are stored on a note so the editor can converge its insert
 * menu on the blocks that fit the document the author chose at creation time.
 */
export const NOTE_RECIPES: Record<string, NoteRecipe> = {
  essay: {
    key: 'essay',
    label: '文章 / Essay',
    recommended: ['section', 'pullquote', 'image', 'summary'],
  },
  'product-brief': {
    key: 'product-brief',
    label: '产品方案',
    recommended: ['hero', 'summary', 'split', 'stats', 'gallery'],
  },
  tutorial: {
    key: 'tutorial',
    label: '教程 / 操作手册',
    recommended: ['steps', 'image', 'callout', 'codeBlock', 'details'],
  },
  'retro-report': {
    key: 'retro-report',
    label: '复盘 / 报告',
    recommended: ['stats', 'gallery', 'details', 'pullquote', 'summary'],
  },
  research: {
    key: 'research',
    label: '研究长文',
    recommended: ['summary', 'toc', 'sidenote', 'image', 'pullquote'],
  },
  'photo-essay': {
    key: 'photo-essay',
    label: '摄影 / 记录',
    recommended: ['hero', 'gallery', 'image', 'sidenote'],
  },
};

export function normalizeNoteRecipe(value?: string | null): string {
  const key = (value || '').trim();
  return NOTE_RECIPES[key] ? key : '';
}

export function noteRecipeLabel(value?: string | null): string {
  return NOTE_RECIPES[normalizeNoteRecipe(value)]?.label ?? '';
}

export function recommendedInsertIds(value?: string | null): string[] {
  return NOTE_RECIPES[normalizeNoteRecipe(value)]?.recommended ?? [];
}

export function noteRecipeFromTemplateId(templateId: string): string {
  const key = templateId.startsWith('recipe-') ? templateId.slice('recipe-'.length) : '';
  return normalizeNoteRecipe(key);
}
