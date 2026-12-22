import { ContentDirectiveView } from '../../../extensions/packs/content/DirectiveRenderer';
import { getContentDirective } from '../../../extensions/packs/content/store';
import { decodeDirectiveAttrs } from '../../../lib/markdownDirectives';
import type { HeadingCollector } from './markdownViewModel';
import type { DirectiveDivProps } from './markdownDirectiveTypes';
import {
  MarkdownHeroSection,
  renderAudioVideoLeafDirective,
  renderCoverLeafDirective,
  renderFlowDirective,
  renderGalleryDirective,
  renderImageLeafDirective,
  renderProgressLeafDirective,
  renderSplitDirective,
} from './MarkdownMediaDirectives';
import {
  renderCalloutDirective,
  renderCardDirective,
  renderCardsDirective,
  renderDetailsDirective,
  renderPullquoteDirective,
  renderSectionDirective,
  renderSidenoteDirective,
  renderStatsDirective,
  renderStepsDirective,
  renderSummaryDirective,
  renderUnknownDirective,
} from './MarkdownTextDirectives';
import { renderTocLeafDirective } from './MarkdownTocDirective';

export function MarkdownDirectiveDiv(
  props: DirectiveDivProps,
  headingCollector: HeadingCollector,
) {
  const {
    node: _node,
    children,
    'data-md-directive': directiveName,
    'data-md-leaf': leafName,
    'data-md-attrs': encodedAttrs,
    'data-md-code': encodedCode,
    'data-md-count': encodedCount,
    'data-md-toc-id': sectionTocId,
    'data-md-unsupported': unsupported,
    ...rest
  } = props;

  const directiveId = directiveName || leafName;
  const packDirective = directiveId
    ? getContentDirective(directiveId)
    : undefined;
  if (packDirective) {
    const packedCount = Number.parseInt(encodedCount || '0', 10);
    return (
      <ContentDirectiveView
        definition={packDirective}
        attrs={decodeDirectiveAttrs(encodedAttrs)}
        code={encodedCode}
        count={Number.isFinite(packedCount) ? packedCount : 0}
      >
        {children}
      </ContentDirectiveView>
    );
  }

  if (leafName === 'image') return renderImageLeafDirective(encodedAttrs);
  if (directiveName === 'hero') {
    const attrs = decodeDirectiveAttrs(encodedAttrs);
    return <MarkdownHeroSection attrs={attrs}>{children}</MarkdownHeroSection>;
  }
  if (directiveName === 'sidenote') return renderSidenoteDirective(encodedAttrs, children);
  if (directiveName === 'pullquote') return renderPullquoteDirective(encodedAttrs, children);
  if (directiveName === 'summary') return renderSummaryDirective(encodedAttrs, children);
  if (directiveName === 'stats') return renderStatsDirective(encodedAttrs, children);
  if (directiveName === 'steps') return renderStepsDirective(encodedAttrs, children);
  if (directiveName === 'section') return renderSectionDirective(encodedAttrs, sectionTocId, children);
  if (directiveName === 'split') return renderSplitDirective(encodedAttrs, children);
  if (directiveName === 'gallery') return renderGalleryDirective(encodedAttrs, encodedCount, children);
  if (leafName === 'toc') return renderTocLeafDirective(encodedAttrs, headingCollector);
  if (leafName === 'cover') return renderCoverLeafDirective(encodedAttrs);
  if (leafName === 'audio' || leafName === 'video') return renderAudioVideoLeafDirective(leafName, encodedAttrs);
  if (leafName === 'progress') return renderProgressLeafDirective(leafName, encodedAttrs);
  if (directiveName === 'flow') return renderFlowDirective(encodedAttrs, encodedCode);
  if (directiveName === 'cards') return renderCardsDirective(children);
  if (directiveName === 'details') return renderDetailsDirective(encodedAttrs, children);
  if (directiveName === 'card') return renderCardDirective(encodedAttrs, children);
  if (directiveName === 'callout') return renderCalloutDirective(encodedAttrs, children);
  if (directiveName || leafName) return renderUnknownDirective(directiveName, leafName, unsupported, children);
  return <div {...rest}>{children}</div>;
}
