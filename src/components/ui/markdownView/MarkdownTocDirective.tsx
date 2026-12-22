import { decodeDirectiveAttrs } from '../../../lib/markdownDirectives';
import type { HeadingCollector } from './markdownViewModel';

export function renderTocLeafDirective(encodedAttrs: string | undefined, headingCollector: HeadingCollector) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  const depth = attrs.depth === '3' ? 3 : 2;
  const items = headingCollector.headings.filter(
    (heading) => heading.level <= depth,
  );
  const minLevel = items.reduce(
    (value, heading) => Math.min(value, heading.level),
    depth,
  );
  return (
    <nav className="md-toc" aria-label={attrs.title || '目录'}>
      <div className="md-toc-head">
        <span className="md-toc-title">
          {attrs.title || '目录'}
        </span>
      </div>
      {items.length === 0 ? (
        <div className="md-toc-empty">
          添加标题后，这里会自动生成目录。
        </div>
      ) : (
        <ol className="md-toc-list">
          {items.map((heading) => (
            <li
              key={heading.id}
              style={{
                paddingLeft: `${(heading.level - minLevel) * 0.9}em`,
              }}
            >
              <a href={`#${heading.id}`}>{heading.text}</a>
            </li>
          ))}
        </ol>
      )}
    </nav>
  );
}
