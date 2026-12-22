import React from 'react';
import { cn } from '../../lib/utils';
import { DesktopMemoWidgetIcon } from './desktopMemoWidget/DesktopMemoWidgetIcon';
import { DesktopMemoWidgetPanel } from './desktopMemoWidget/DesktopMemoWidgetPanel';
import { useDesktopMemoWidget } from './desktopMemoWidget/useDesktopMemoWidget';

/**
 * Hover-expanding floating memo composer rendered inside the dedicated
 * `memo-widget` Tauri window. Geometry (64px icon <-> 360x288 panel) is
 * controlled by Rust so the webview keeps minimal permissions.
 */
export const DesktopMemoWidget: React.FC = () => {
  const widget = useDesktopMemoWidget();
  const { expanded, setExpanded, setHovered, setFocused, setPendingFocus, draft, beginDrag, collapse } = widget;

  return (
    <div
      data-testid="desktop-memo-widget"
      data-expanded={expanded ? 'true' : 'false'}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && expanded) {
          event.preventDefault();
          (document.activeElement as HTMLElement | null)?.blur?.();
          collapse();
        }
      }}
      className={cn(
        'relative h-screen w-screen overflow-hidden bg-transparent p-2',
        expanded ? 'flex' : 'flex items-center justify-center'
      )}
    >
      {expanded ? (
        <DesktopMemoWidgetPanel widget={widget} />
      ) : (
        <DesktopMemoWidgetIcon
          hasDraft={Boolean(draft.trim())}
          onMouseDown={beginDrag}
          onOpen={() => {
            setExpanded(true);
            setPendingFocus(true);
          }}
        />
      )}
    </div>
  );
};
