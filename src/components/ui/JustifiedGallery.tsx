import React, { useEffect, useRef } from 'react';
import { cn } from '../../lib/utils';
import { watchJustifiedGallery } from '../../lib/justifiedGallery';

interface JustifiedGalleryProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/**
 * Preview-side justified photo wall. The editor uses the same layout utility
 * from its gallery NodeView so both renderers stay pixel-consistent.
 */
export const JustifiedGallery: React.FC<JustifiedGalleryProps> = ({
  children,
  className,
  ...props
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = ref.current;
    if (!grid) return;
    return watchJustifiedGallery(grid);
  }, [children]);

  return (
    <div
      ref={ref}
      className={cn('md-gallery-grid md-gallery-justified', className)}
      data-layout="justified"
      {...props}
    >
      {children}
    </div>
  );
};
