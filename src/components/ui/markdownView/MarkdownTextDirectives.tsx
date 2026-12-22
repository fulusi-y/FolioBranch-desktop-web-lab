import React from 'react';
import {
  Gauge,
  Info,
  Lightbulb,
  ListOrdered,
  OctagonAlert,
  TriangleAlert,
} from 'lucide-react';
import {
  CALLOUT_TYPES,
  decodeDirectiveAttrs,
} from '../../../lib/markdownDirectives';
import { cn } from '../../../lib/utils';
import { directiveCardIcon } from '../editor/directiveIcons';

const CALLOUT_META: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  note: { label: '提示', icon: Info },
  tip: { label: '建议', icon: Lightbulb },
  info: { label: '信息', icon: Info },
  warning: { label: '注意', icon: TriangleAlert },
  danger: { label: '警告', icon: OctagonAlert },
};

export function renderSidenoteDirective(encodedAttrs: string | undefined, children: React.ReactNode) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  return (
    <aside
      className="md-sidenote"
      data-side={attrs.side === 'left' ? 'left' : 'right'}
    >
      <div className="md-sidenote-title">{attrs.title || '旁注'}</div>
      <div className="md-sidenote-body">{children}</div>
    </aside>
  );
}

export function renderPullquoteDirective(encodedAttrs: string | undefined, children: React.ReactNode) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  return (
    <figure className="md-pullquote">
      <blockquote>{children}</blockquote>
      {attrs.cite ? <figcaption>— {attrs.cite}</figcaption> : null}
    </figure>
  );
}

export function renderSummaryDirective(encodedAttrs: string | undefined, children: React.ReactNode) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  return (
    <aside className="md-summary">
      <div className="md-summary-head">
        <div className="md-summary-title">
          {attrs.title || '摘要'}
        </div>
      </div>
      <div className="md-summary-body">{children}</div>
    </aside>
  );
}

export function renderStatsDirective(encodedAttrs: string | undefined, children: React.ReactNode) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  return (
    <section className="md-stats">
      <div className="md-stats-head">
        <Gauge className="h-3.5 w-3.5" />
        <span className="md-stats-title">
          {attrs.title || '关键指标'}
        </span>
      </div>
      <div className="md-stats-body">{children}</div>
    </section>
  );
}

export function renderStepsDirective(encodedAttrs: string | undefined, children: React.ReactNode) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  return (
    <section className="md-steps">
      <div className="md-steps-head">
        <ListOrdered className="h-3.5 w-3.5" />
        <span className="md-steps-title">
          {attrs.title || '操作步骤'}
        </span>
      </div>
      <div className="md-steps-body">{children}</div>
    </section>
  );
}

export function renderSectionDirective(encodedAttrs: string | undefined, sectionTocId: string | undefined, children: React.ReactNode) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  return (
    <section
      className="md-section"
      data-break={attrs.break === 'page' ? 'page' : undefined}
    >
      <div className="md-section-head">
        {attrs.eyebrow ? (
          <div className="md-section-eyebrow">{attrs.eyebrow}</div>
        ) : null}
        <h2 className="md-section-title" id={sectionTocId}>
          {attrs.title || '新章节'}
        </h2>
        {attrs.lead ? (
          <p className="md-section-lead">{attrs.lead}</p>
        ) : null}
      </div>
      <div className="md-section-body">{children}</div>
    </section>
  );
}

export function renderDetailsDirective(encodedAttrs: string | undefined, children: React.ReactNode) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  return (
    <details className="md-details" open={attrs.open === 'true'}>
      <summary>{attrs.title || '更多说明'}</summary>
      <div className="md-details-body">{children}</div>
    </details>
  );
}

export function renderCardsDirective(children: React.ReactNode) {
  return <div className="md-cards md-cards-preview">{children}</div>;
}

export function renderCardDirective(encodedAttrs: string | undefined, children: React.ReactNode) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  const Icon = directiveCardIcon(attrs.icon);
  return (
    <div className="md-card">
      <div className="md-card-heading">
        <span className="md-card-icon">
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <div className="md-card-title">{attrs.title || '卡片'}</div>
          {attrs.subtitle ? (
            <div className="md-card-subtitle">{attrs.subtitle}</div>
          ) : null}
        </div>
      </div>
      <div className="md-card-body">{children}</div>
    </div>
  );
}

export function renderCalloutDirective(encodedAttrs: string | undefined, children: React.ReactNode) {
  const attrs = decodeDirectiveAttrs(encodedAttrs);
  const type = CALLOUT_TYPES.has(attrs.type) ? attrs.type : 'info';
  const meta = CALLOUT_META[type] ?? CALLOUT_META.info;
  const Icon = meta.icon;
  return (
    <div className={cn('md-callout', `md-callout-${type}`)} data-kind={type}>
      <div className="md-callout-heading">
        <span className="md-callout-icon">
          <Icon className="h-4 w-4" />
        </span>
        <span className="md-callout-title">{attrs.title || meta.label}</span>
      </div>
      <div className="md-callout-body">{children}</div>
    </div>
  );
}

export function renderUnknownDirective(directiveName: string | undefined, leafName: string | undefined, unsupported: string | undefined, children: React.ReactNode) {
  const name = directiveName || leafName || 'unknown';
  return (
    <div className="md-unknown-directive" data-md-unknown={name}>
      <div className="md-unknown-directive-title">
        {unsupported === 'true' ? '未识别扩展块' : '扩展块'} · {name}
      </div>
      {children}
    </div>
  );
}
