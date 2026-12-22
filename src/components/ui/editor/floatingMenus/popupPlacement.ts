export interface CaretPopupCoords {
  caretTop: number;
  caretBottom: number;
  left: number;
}

export interface MentionOption {
  id: string;
  group: '引用文档' | '快捷日期' | '标签';
  label: string;
  subtitle?: string;
  kind: 'note' | 'memo' | 'date' | 'label';
  value: string;
}

export interface PopupBounds {
  top: number;
  left: number;
  right: number;
  bottom: number;
}

export interface ComputedPlacement {
  containerStyle: React.CSSProperties;
  listMaxHeight: number;
}

export function scrollChildIntoContainer(container: HTMLElement | null, child: HTMLElement | null): void {
  if (!container || !child) return;
  const cTop = container.scrollTop;
  const cBottom = cTop + container.clientHeight;
  const elTop = child.offsetTop;
  const elBottom = elTop + child.offsetHeight;
  if (elTop < cTop) {
    container.scrollTop = Math.max(0, elTop - 6);
  } else if (elBottom > cBottom) {
    container.scrollTop = elBottom - container.clientHeight + 6;
  }
}

/**
 * Compute viewport-safe popup coordinates & dynamic scroll height so menus
 * never clip below the viewport (especially inside centered dialogs like MemoDialog).
 * When `bounds` is provided, the popup also stays inside that container.
 */
export function computePopupPlacement(
  coords: CaretPopupCoords,
  width: number,
  desiredListHeight = 280,
  chromeHeight = 36,
  bounds?: PopupBounds,
): ComputedPlacement {
  if (typeof window === 'undefined') {
    return {
      containerStyle: { top: coords.caretBottom + 6, left: coords.left },
      listMaxHeight: desiredListHeight,
    };
  }
  const margin = 12;
  const minLeft = bounds ? bounds.left + margin : margin;
  const maxLeft = bounds
    ? Math.max(minLeft, bounds.right - width - margin)
    : Math.max(margin, window.innerWidth - width - margin);
  const left = Math.min(Math.max(minLeft, coords.left), maxLeft);

  const availableBelow = bounds
    ? bounds.bottom - coords.caretBottom - margin
    : window.innerHeight - coords.caretBottom - margin;
  const availableAbove = bounds
    ? coords.caretTop - bounds.top - margin
    : coords.caretTop - margin;
  const spaceBelow = Math.max(0, availableBelow - 6);
  const spaceAbove = Math.max(0, availableAbove - 6);
  const desiredTotal = desiredListHeight + chromeHeight;

  const flipUp = spaceBelow < desiredTotal && spaceAbove > spaceBelow;
  if (flipUp) {
    const listMaxHeight = Math.max(80, Math.min(desiredListHeight, spaceAbove - chromeHeight));
    return {
      containerStyle: {
        left,
        bottom: window.innerHeight - coords.caretTop + 6,
      },
      listMaxHeight,
    };
  }

  const listMaxHeight = Math.max(80, Math.min(desiredListHeight, spaceBelow - chromeHeight));
  return {
    containerStyle: {
      left,
      top: coords.caretBottom + 6,
    },
    listMaxHeight,
  };
}
