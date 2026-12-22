import React from 'react';
import { cn } from '../../lib/utils';
import { useMermaidDiagram } from './mermaid/useMermaidDiagram';

interface MermaidDiagramProps {
  code: string;
  className?: string;
}

/**
 * Lazy Mermaid renderer for `:::flow{engine="mermaid"}` directives.
 *
 * Mermaid emits an SVG with its own `<style>` block and style attributes. The
 * SVG is rendered as a blob image so the app CSP can keep `style-src` strict:
 * the diagram's internal CSS stays inside the image document, while the app
 * shell only sees a normal `<img>`.
 */
export const MermaidDiagram: React.FC<MermaidDiagramProps> = ({ code, className }) => {
  const { hostRef, normalized, image, error } = useMermaidDiagram(code);

  if (!normalized) {
    return (
      <div
        ref={hostRef}
        data-md-mermaid-state="empty"
        className={cn('md-diagram-canvas md-diagram-empty', className)}
      >
        在源码中填写图表内容，例如 graph TD; A --&gt; B
      </div>
    );
  }

  if (error) {
    return (
      <div
        ref={hostRef}
        data-md-mermaid-state="error"
        className={cn('md-diagram-canvas md-diagram-error', className)}
      >
        <div className="md-diagram-error-title">图表渲染失败</div>
        <pre>
          <code>{normalized}</code>
        </pre>
      </div>
    );
  }

  if (!image) {
    return (
      <div
        ref={hostRef}
        data-md-mermaid-state="loading"
        className={cn('md-diagram-canvas md-diagram-loading', className)}
      >
        正在渲染图表…
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      data-md-mermaid-state="ready"
      className={cn('md-diagram-canvas', className)}
    >
      <img
        src={image.url}
        alt="Mermaid 图表"
        className="md-diagram-image"
        data-mermaid-svg={image.encoded}
        draggable={false}
      />
    </div>
  );
};
