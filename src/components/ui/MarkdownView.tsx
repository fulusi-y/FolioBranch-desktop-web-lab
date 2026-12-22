import React, { useMemo, useSyncExternalStore } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkDirective from 'remark-directive';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { usePrefs, useThemeMode } from '../../hooks/usePrefs';
import { normalizeDirectiveFences } from '../../lib/markdownDirectives';
import { cn } from '../../lib/utils';
import { mdThemeOf, resolveMdThemeCss } from '../../registries/mdThemes';
import { AssetImage } from './AssetImage';
import {
  getContentRuntimeVersion,
  subscribeContentRuntime,
} from '../../extensions/packs/content/store';
import { dispatchOpenNoteRef, parseNoteRefHref } from './editor/mentionStore';
import { remarkFolioDirectives } from './editor/remarkFolioDirectives';
import { MarkdownDirectiveDiv } from './markdownView/MarkdownDirectiveDiv';
import {
  createHeadingCollector,
  isSafeUrl,
  type MarkdownViewProps,
} from './markdownView/markdownViewModel';

export { toggleMarkdownTaskAtIndex } from './markdownView/markdownViewModel';
export type { MarkdownViewProps };


export const MarkdownView: React.FC<MarkdownViewProps> = ({
  content,
  className,
  compact = false,
  themeOverride,
  customCssOverride,
  onToggleCheckbox,
  showDocumentHeader = false,
  documentTitle,
  eyebrow,
  lead,
  meta,
}) => {
  const [prefs] = usePrefs();
  const { isDark } = useThemeMode();
  const normalizedContent = useMemo(
    () => normalizeDirectiveFences(content),
    [content],
  );
  const contentRuntimeVersion = useSyncExternalStore(
    subscribeContentRuntime,
    getContentRuntimeVersion,
    getContentRuntimeVersion,
  );

  const themeId = themeOverride ?? prefs.mdTheme;
  const themeDef = mdThemeOf(themeId);
  const customCss = customCssOverride ?? prefs.mdCustomCss;

  const scopedCss = useMemo(
    () => resolveMdThemeCss(themeId, customCss),
    [themeId, customCss]
  );
  const headingCollector = useMemo(() => createHeadingCollector(), []);
  headingCollector.reset();

  let checkboxCounter = 0;

  return (
    <div
      className={cn(
        'gk-markdown',
        themeDef.className,
        compact && 'gk-markdown-compact',
        className
      )}
      data-content-runtime={contentRuntimeVersion}
    >
      {scopedCss ? <style>{scopedCss}</style> : null}
      {showDocumentHeader ? (
        <header className="md-document-header">
          {eyebrow ? (
            <div className="md-document-eyebrow">{eyebrow}</div>
          ) : null}
          {documentTitle ? (
            <h1 className="md-document-title">{documentTitle}</h1>
          ) : null}
          {lead ? <p className="md-document-lead">{lead}</p> : null}
          {meta ? <div className="md-document-meta">{meta}</div> : null}
        </header>
      ) : null}
      <ReactMarkdown
        remarkPlugins={[
          remarkGfm,
          remarkMath,
          remarkDirective,
          remarkFolioDirectives,
          headingCollector.plugin,
        ]}
        rehypePlugins={[[rehypeKatex, { output: 'mathml' }]]}
        components={{
          div: (props) => MarkdownDirectiveDiv(props, headingCollector),
          table({ node: _node, ...props }) {
            return (
              <div className="md-table-wrap">
                <table {...props} />
              </div>
            );
          },
          img({ node: _node, ...props }) {
            return <AssetImage {...props} zoom="click" />;
          },
          input({ type, checked, disabled: _disabled, ...props }) {
            if (type === 'checkbox') {
              const myIdx = checkboxCounter++;
              return (
                <input
                  type="checkbox"
                  checked={Boolean(checked)}
                  disabled={!onToggleCheckbox}
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                  onChange={(e) => {
                    if (onToggleCheckbox) {
                      e.stopPropagation();
                      onToggleCheckbox(myIdx, e.target.checked);
                    }
                  }}
                  className={cn(
                    'h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-accent)]',
                    onToggleCheckbox ? 'cursor-pointer' : 'pointer-events-none'
                  )}
                  {...props}
                />
              );
            }
            return <input type={type} {...props} />;
          },
          a({ href, children, node: _node, ...props }) {
            if (!isSafeUrl(href)) {
              return <span className="underline decoration-dotted">{children}</span>;
            }
            const refNoteId = parseNoteRefHref(href);
            if (refNoteId) {
              return (
                <a
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    dispatchOpenNoteRef(refNoteId);
                  }}
                  title="点击打开引用文档"
                  {...props}
                >
                  {children}
                </a>
              );
            }
            const isExternal = href?.startsWith('http://') || href?.startsWith('https://');
            return (
              <a
                href={href}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                onClick={(e) => e.stopPropagation()}
                {...props}
              >
                {children}
              </a>
            );
          },
          pre({ children }) {
            return <>{children}</>;
          },
          code({ className: codeClass, children, ...props }) {
            const match = /language-(\w+)/.exec(codeClass || '');
            const text = String(children).replace(/\n$/, '');
            const isBlock = Boolean(match) || text.includes('\n');
            if (!isBlock) {
              return <code {...props}>{children}</code>;
            }
            return (
              <div className="md-code-block text-[13px]">
                {match?.[1] ? (
                  <div className="md-code-lang">
                    <span>{match[1]}</span>
                  </div>
                ) : null}
                <SyntaxHighlighter
                  style={isDark ? oneDark : oneLight}
                  language={match ? match[1] : 'text'}
                  PreTag="div"
                  customStyle={{
                    margin: 0,
                    padding: '0.85rem 1rem',
                    background: 'transparent',
                    fontSize: '0.85rem',
                    lineHeight: 1.6,
                  }}
                >
                  {text}
                </SyntaxHighlighter>
              </div>
            );
          },
        }}
      >
        {normalizedContent}
      </ReactMarkdown>
    </div>
  );
};
