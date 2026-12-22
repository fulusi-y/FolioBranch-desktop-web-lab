import React, { useMemo, useState } from 'react';
import { Node, mergeAttributes } from '@tiptap/core';
import {
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type ReactNodeViewProps,
} from '@tiptap/react';
import katex from 'katex';
import { Sigma, X } from 'lucide-react';

function renderLatex(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex || '\\text{空公式}', {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      output: 'mathml',
    });
  } catch {
    return '';
  }
}

const MathInspector: React.FC<{
  latex: string;
  onChange: (next: string) => void;
}> = ({ latex, onChange }) => {
  const [open, setOpen] = useState(false);
  return (
    <span
      className="relative inline-flex shrink-0"
      contentEditable={false}
      onMouseDown={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-5 w-5 items-center justify-center rounded text-[var(--color-text-faint)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
        title="编辑公式"
        aria-label="编辑公式"
      >
        <Sigma className="h-3 w-3" />
      </button>
      {open ? (
        <span className="absolute right-0 top-full z-50 mt-1 block w-64 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 text-left shadow-xl">
          <span className="mb-1.5 flex items-center justify-between text-2xs font-semibold text-[var(--color-text)]">
            LaTeX 公式
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setOpen(false)}
              className="rounded p-0.5 text-[var(--color-text-faint)] hover:bg-[var(--color-surface-subtle)]"
              aria-label="关闭公式编辑"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
          <textarea
            value={latex}
            onChange={(event) => onChange(event.target.value)}
            rows={3}
            spellCheck={false}
            placeholder="例如：E = mc^2"
            className="w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1.5 font-mono text-2xs text-[var(--color-text)] focus:border-[var(--color-accent)] focus:outline-none"
          />
          <span className="mt-1 block text-2xs text-[var(--color-text-faint)]">
            支持 KaTeX 语法；空公式会显示占位文本。
          </span>
        </span>
      ) : null}
    </span>
  );
};

const MathInlineView: React.FC<ReactNodeViewProps> = ({ node, editor, updateAttributes }) => {
  const latex = String(node.attrs.latex || '');
  const html = useMemo(() => renderLatex(latex, false), [latex]);
  return (
    <NodeViewWrapper
      as="span"
      className="md-math-inline"
      data-md-math="inline"
      data-md-latex={latex}
      contentEditable={false}
    >
      <span className="md-math-render" dangerouslySetInnerHTML={{ __html: html }} />
      {editor.isEditable ? (
        <MathInspector latex={latex} onChange={(next) => updateAttributes({ latex: next })} />
      ) : null}
    </NodeViewWrapper>
  );
};

const MathBlockView: React.FC<ReactNodeViewProps> = ({ node, editor, updateAttributes }) => {
  const latex = String(node.attrs.latex || '');
  const html = useMemo(() => renderLatex(latex, true), [latex]);
  return (
    <NodeViewWrapper
      as="div"
      className="md-math-block"
      data-md-math="block"
      data-md-latex={latex}
      contentEditable={false}
    >
      {editor.isEditable ? (
        <div className="md-math-block-toolbar">
          <MathInspector latex={latex} onChange={(next) => updateAttributes({ latex: next })} />
        </div>
      ) : null}
      <div className="md-math-render" dangerouslySetInnerHTML={{ __html: html }} />
    </NodeViewWrapper>
  );
};

export const FolioMathInline = Node.create({
  name: 'folioMathInline',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      latex: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-md-latex') || '',
        renderHTML: (attributes) => ({ 'data-md-latex': attributes.latex }),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'span[data-md-math="inline"]' }];
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      'span',
      mergeAttributes(HTMLAttributes, { 'data-md-math': 'inline' }),
      ['span', { 'data-md-math-anchor': '' }, String(node.attrs.latex || '')],
    ];
  },
  addNodeView() {
    return ReactNodeViewRenderer(MathInlineView);
  },
});

export const FolioMathBlock = Node.create({
  name: 'folioMathBlock',
  group: 'block',
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      latex: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-md-latex') || '',
        renderHTML: (attributes) => ({ 'data-md-latex': attributes.latex }),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'div[data-md-math="block"]' }];
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, { 'data-md-math': 'block' }),
      ['span', { 'data-md-math-anchor': '' }, String(node.attrs.latex || '')],
    ];
  },
  addNodeView() {
    return ReactNodeViewRenderer(MathBlockView);
  },
});
