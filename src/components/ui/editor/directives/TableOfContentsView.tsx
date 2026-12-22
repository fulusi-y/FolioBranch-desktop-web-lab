import React, { useEffect, useState } from 'react';
import type { ReactNodeViewProps } from '@tiptap/react';
import { decodeDirectiveAttrs } from '../../../../lib/markdownDirectives';
import { DirectiveInspectorIfEditable } from './directiveBlockContext';

interface TocHeading {
  level: number;
  text: string;
  pos: number;
}

export const TableOfContentsView: React.FC<{
  editor: ReactNodeViewProps['editor'];
  title: string;
  depth: number;
  attrs: Record<string, string>;
  updateAttributes: ReactNodeViewProps['updateAttributes'];
}> = ({ editor, title, depth, attrs, updateAttributes }) => {
  const readHeadings = () => {
    const next: TocHeading[] = [];
    editor.state.doc.descendants((node, pos) => {
      if (node.type.name === 'folioDirectiveBlock') {
        if (node.attrs.name === 'section') {
          const attrs = decodeDirectiveAttrs(String(node.attrs.attrs || '{}'));
          const title = (attrs.title || '').trim();
          if (title) next.push({ level: 2, text: title, pos });
        }
        return;
      }
      if (node.type.name !== 'heading') return;
      const level = Number(node.attrs.level || 1);
      if (level <= depth) {
        next.push({ level, text: node.textContent.trim(), pos });
      }
    });
    return next.filter((heading) => heading.text.length > 0);
  };
  const [headings, setHeadings] = useState<TocHeading[]>(readHeadings);

  useEffect(() => {
    const refresh = () => setHeadings(readHeadings());
    refresh();
    editor.on('update', refresh);
    return () => {
      editor.off('update', refresh);
    };
    // `depth` changes the filtered heading set.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, depth]);

  const minLevel = headings.reduce(
    (value, heading) => Math.min(value, heading.level),
    depth,
  );

  const jumpTo = (pos: number) => {
    const dom = editor.view.nodeDOM(pos);
    editor.chain().focus().setTextSelection(pos + 1).run();
    if (dom instanceof HTMLElement) {
      dom.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav className="md-toc" aria-label={title}>
      <div className="md-toc-head">
        <span className="md-toc-title">{title}</span>
        <DirectiveInspectorIfEditable editable={editor.isEditable}
          name="toc"
          attrs={attrs}
          onChange={(next) => updateAttributes({ attrs: JSON.stringify(next) })}
        />
      </div>
      {headings.length === 0 ? (
        <div className="md-toc-empty">添加标题后，这里会自动生成目录。</div>
      ) : (
        <ol className="md-toc-list">
          {headings.map((heading) => (
            <li
              key={`${heading.pos}-${heading.text}`}
              style={{ paddingLeft: `${(heading.level - minLevel) * 0.9}em` }}
            >
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => jumpTo(heading.pos)}
              >
                {heading.text}
              </button>
            </li>
          ))}
        </ol>
      )}
    </nav>
  );
};
