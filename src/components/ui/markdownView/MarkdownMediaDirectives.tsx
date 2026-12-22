import React from 'react';
import { Images } from 'lucide-react';
import { useAssetUrl } from '../../../hooks/useAssetUrl';
import { heroBackgroundStyle } from '../../../lib/heroBackground';
import { decodeDirectiveAttrs } from '../../../lib/markdownDirectives';
import { cn } from '../../../lib/utils';
import { figureNumberingOff } from '../../../lib/figureCaption';
import { AssetImage } from '../AssetImage';
import { JustifiedGallery } from '../JustifiedGallery';
import { DirectiveMedia } from '../DirectiveMedia';
import { MermaidDiagram } from '../MermaidDiagram';

export const MarkdownHeroSection: React.FC<{
  attrs: Record<string, string>;
  children: React.ReactNode;
}> = ({ attrs, children }) => {
  const heroImage = useAssetUrl(attrs.image);
  const height =
    attrs.height === 'short' ? 'short' : attrs.height === 'tall' ? 'tall' : 'medium';
  const align = attrs.align === 'center' ? 'center' : 'left';
  return (
    <section
      className="md-hero"
      data-height={height}
      data-align={align}
      data-break={attrs.break === 'page' ? 'page' : undefined}
      style={heroBackgroundStyle(heroImage)}
    >
      <div className="md-hero-content">
        <div className="md-hero-body">{children}</div>
      </div>
    </section>
  );
};

export function renderImageLeafDirective(encodedAttrs: string | undefined) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  if (!attrs.src) return null;
  return (
    <figure
      className="md-image-directive md-figure"
      data-align={attrs.align || undefined}
    >
      <AssetImage
        src={attrs.src}
        alt={attrs.alt}
        title={attrs.title}
        style={{
          width: attrs.width ? `${attrs.width}px` : undefined,
          height: 'auto',
        }}
        zoom="click"
      />
      {attrs.caption || attrs.credit ? (
        <figcaption
          data-md-figure-number={figureNumberingOff(attrs.caption)}
        >
          {attrs.caption}
          {attrs.credit ? (
            <span className="md-image-credit">
              来源：{attrs.credit}
            </span>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function renderSplitDirective(encodedAttrs: string | undefined, children: React.ReactNode) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  const side = attrs.side === 'right' ? 'right' : 'left';
  const ratio =
    attrs.ratio === 'square'
      ? '1 / 1'
      : attrs.ratio === 'portrait'
        ? '4 / 5'
        : '4 / 3';
  const fit = attrs.fit === 'contain' ? 'contain' : 'cover';
  return (
    <div
      className="md-split"
      data-side={side}
      style={
        {
          '--md-split-ratio': ratio,
          '--md-split-fit': fit,
        } as React.CSSProperties
      }
    >
      <figure className="md-split-media">
        {attrs.image ? (
          <AssetImage
            src={attrs.image}
            alt={attrs.alt || attrs.caption || '图文分栏图片'}
            className="md-split-image"
            zoom="click"
          />
        ) : null}
        {attrs.caption ? (
          <figcaption>{attrs.caption}</figcaption>
        ) : null}
      </figure>
      <div className="md-split-copy">{children}</div>
    </div>
  );
}

export function renderGalleryDirective(encodedAttrs: string | undefined, encodedCount: string | undefined, children: React.ReactNode) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  const columns = attrs.columns || '3';
  const fit = attrs.fit === 'contain' ? 'contain' : 'cover';
  const ratio =
    attrs.ratio === 'landscape'
      ? '4 / 3'
      : attrs.ratio === 'portrait'
        ? '4 / 5'
        : '1 / 1';
  const count = Number.parseInt(encodedCount || '0', 10);
  const layout =
    attrs.layout === 'justified' ? 'justified' : 'grid';
  const gridStyle = {
    '--md-gallery-cols': columns,
    '--md-gallery-fit': fit,
    '--md-gallery-ratio': ratio,
  } as React.CSSProperties;
  const grid =
    layout === 'justified' ? (
      <JustifiedGallery style={gridStyle}>{children}</JustifiedGallery>
    ) : (
      <div
        className="md-gallery-grid"
        data-layout={layout}
        style={gridStyle}
      >
        {children}
      </div>
    );
  if (attrs.collapsed === 'true') {
    return (
      <details className="md-gallery md-gallery-collapsed">
        <summary>
          <Images className="h-3.5 w-3.5" />
          <span>{attrs.title || '图片网格'}</span>
          {count > 0 ? <span className="md-gallery-count">{count} 张</span> : null}
        </summary>
        {grid}
      </details>
    );
  }
  return (
    <div className="md-gallery">
      {attrs.title ? (
        <div className="md-gallery-heading">
          <Images className="h-3.5 w-3.5" />
          <span>{attrs.title}</span>
          {count > 0 ? (
            <span className="md-gallery-count">{count} 张</span>
          ) : null}
        </div>
      ) : null}
      {grid}
    </div>
  );
}

export function renderCoverLeafDirective(encodedAttrs: string | undefined) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  if (!attrs.src) return null;
  return (
    <figure className="md-cover">
      <AssetImage
        src={attrs.src}
        alt={attrs.alt || '文档封面'}
        title={attrs.title}
        className="md-cover-image"
        zoom="click"
      />
    </figure>
  );
}

export function renderAudioVideoLeafDirective(leafName: 'audio' | 'video', encodedAttrs: string | undefined) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  return (
    <div className={cn('md-embed', `md-${leafName}`)}>
      <DirectiveMedia kind={leafName} attrs={attrs} />
    </div>
  );
}

export function renderProgressLeafDirective(leafName: string, encodedAttrs: string | undefined) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  const raw = Number.parseInt(attrs.value ?? '0', 10);
  const value = Number.isFinite(raw) ? Math.min(100, Math.max(0, raw)) : 0;
  return (
    <div className="md-progress" data-md-leaf={leafName}>
      <div className="md-progress-label">
        <span>{attrs.label || '进度'}</span>
        <span className="tabular-nums">{value}%</span>
      </div>
      <div className="md-progress-track">
        <div className="md-progress-fill" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function renderFlowDirective(encodedAttrs: string | undefined, encodedCode: string | undefined) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  return (
    <div className="md-diagram" data-engine="mermaid">
      {attrs.title ? <div className="md-diagram-title">{attrs.title}</div> : null}
      <MermaidDiagram code={encodedCode || ''} />
    </div>
  );
}
