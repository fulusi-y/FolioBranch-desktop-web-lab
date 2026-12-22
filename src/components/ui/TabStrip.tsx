import React from 'react';
import { ContextMenu } from './ContextMenu';
import { TabStripSwitcher } from './tabStrip/TabStripSwitcher';
import { TabStripTrack } from './tabStrip/TabStripTrack';
import { useTabStrip } from './tabStrip/useTabStrip';
import type { WorkspaceTabStripProps } from './tabStrip/tabStripTypes';

export { SPACE_TAB_META } from './tabStrip/tabStripMeta';
export type { WorkspaceTabStripProps };

/**
 * Mainstream IDE / Browser-grade adaptive tab strip:
 * - Pinned home anchor stays fixed on the left (never scrolls away).
 * - Tabs compress smoothly to readable min-width before horizontal scrolling activates.
 * - Zero visible scrollbar; supports vertical mouse-wheel horizontal scroll + smooth left/right chevrons + edge fade masks.
 * - Auto-scrolls the active tab cleanly into view so it is never clipped.
 * - Dedicated "All Open Tabs" overflow switcher popover with search & batch cleanup (Close Others / Close All).
 */
export const WorkspaceTabStrip: React.FC<WorkspaceTabStripProps> = (props) => {
  const strip = useTabStrip(props);

  return (
    <>
      <div className="flex min-w-0 flex-1 items-center gap-1">
        <TabStripTrack strip={strip} />
        <TabStripSwitcher strip={strip} />
        {strip.trailingSlot}
      </div>
      {strip.menuState && strip.menuItems.length > 0 ? (
        <ContextMenu
          x={strip.menuState.x}
          y={strip.menuState.y}
          items={strip.menuItems}
          onClose={strip.closeMenu}
          ariaLabel={`${strip.menuState.label} 标签操作`}
        />
      ) : null}
    </>
  );
};
