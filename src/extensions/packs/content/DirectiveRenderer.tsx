import React from 'react';
import { MermaidDiagram } from '../../../components/ui/MermaidDiagram';
import type { DirectiveAttrs } from '../../../lib/markdownDirectives';
import type { ContentDirectiveRecord } from './store';
import { DirectiveCallout } from './directiveRenderer/DirectiveCallout';
import { DirectiveChart } from './directiveRenderer/DirectiveChart';
import { DirectiveGallery } from './directiveRenderer/DirectiveGallery';
import { DirectiveProgress } from './directiveRenderer/DirectiveProgress';

interface ContentDirectiveViewProps {
  definition: ContentDirectiveRecord;
  attrs: DirectiveAttrs;
  code?: string;
  count?: number;
  children?: React.ReactNode;
}

/**
 * Renders a pack directive through a host-owned primitive. This is the only
 * place content packs reach the DOM; they supply data, not markup.
 */
export const ContentDirectiveView: React.FC<ContentDirectiveViewProps> = ({
  definition,
  attrs,
  code,
  count = 0,
  children,
}) => {
  const title = attrs.title || definition.title;

  switch (definition.primitive) {
    case 'callout':
      return (
        <DirectiveCallout name={definition.name} attrs={attrs} title={title}>
          {children}
        </DirectiveCallout>
      );

    case 'progress':
      return <DirectiveProgress name={definition.name} attrs={attrs} title={title} />;

    case 'gallery':
      return (
        <DirectiveGallery
          name={definition.name}
          attrs={attrs}
          title={title}
          count={count}
        >
          {children}
        </DirectiveGallery>
      );

    case 'cards':
      return (
        <div
          className="md-cards md-cards-preview"
          data-md-pack-directive={definition.name}
        >
          {children}
        </div>
      );

    case 'details':
      return (
        <details
          className="md-details"
          open={attrs.open === 'true'}
          data-md-pack-directive={definition.name}
        >
          <summary onMouseDown={(event) => event.preventDefault()}>
            {title || '更多说明'}
          </summary>
          <div className="md-details-body">{children}</div>
        </details>
      );

    case 'mermaid':
      return (
        <div
          className="md-diagram"
          data-engine="mermaid"
          data-md-pack-directive={definition.name}
        >
          {title ? <div className="md-diagram-title">{title}</div> : null}
          <MermaidDiagram code={code || ''} />
        </div>
      );

    case 'kpi':
      return (
        <div className="md-kpi" data-md-pack-directive={definition.name}>
          <div className="md-kpi-label">
            {attrs.label || title || '指标'}
          </div>
          <div className="md-kpi-value">{attrs.value || '—'}</div>
          {attrs.trend ? <div className="md-kpi-trend">{attrs.trend}</div> : null}
        </div>
      );

    case 'chart':
      return <DirectiveChart name={definition.name} attrs={attrs} title={title} />;

    case 'timeline':
      return (
        <div className="md-timeline" data-md-pack-directive={definition.name}>
          {title ? <div className="md-timeline-heading">{title}</div> : null}
          <div className="md-timeline-body">{children}</div>
        </div>
      );

    default:
      return null;
  }
};
