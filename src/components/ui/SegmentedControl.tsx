import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';

export interface SegmentedOption<T extends string> {
  id: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  title?: string;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

interface ThumbRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Compact token-driven radio group with a sliding indicator thumb. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: SegmentedControlProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const optionRefs = useRef(new Map<T, HTMLButtonElement | null>());
  const [thumb, setThumb] = useState<ThumbRect | null>(null);
  const [thumbReady, setThumbReady] = useState(false);

  const measureThumb = useCallback(() => {
    const activeEl = optionRefs.current.get(value);
    if (!activeEl) {
      setThumb(null);
      return;
    }
    const next: ThumbRect = {
      x: activeEl.offsetLeft,
      y: activeEl.offsetTop,
      w: activeEl.offsetWidth,
      h: activeEl.offsetHeight,
    };
    setThumb((prev) =>
      prev &&
      prev.x === next.x &&
      prev.y === next.y &&
      prev.w === next.w &&
      prev.h === next.h
        ? prev
        : next
    );
  }, [value]);

  useLayoutEffect(() => {
    measureThumb();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measureThumb());
    ro.observe(container);
    optionRefs.current.forEach((el) => {
      if (el) ro.observe(el);
    });
    return () => ro.disconnect();
  }, [measureThumb, options]);

  useLayoutEffect(() => {
    if (!thumb || thumbReady) return;
    const id = requestAnimationFrame(() => setThumbReady(true));
    return () => cancelAnimationFrame(id);
  }, [thumb, thumbReady]);

  const thumbStyle = thumb
    ? ({
        '--thumb-x': `${thumb.x}px`,
        '--thumb-y': `${thumb.y}px`,
        '--thumb-w': `${thumb.w}px`,
        '--thumb-h': `${thumb.h}px`,
      } as React.CSSProperties)
    : undefined;

  return (
    <div
      ref={containerRef}
      className={cn('ui-segmented', className)}
      role="radiogroup"
      aria-label={ariaLabel}
      data-has-thumb={thumb ? 'true' : undefined}
      data-thumb-ready={thumbReady ? 'true' : undefined}
    >
      {thumb ? (
        <span
          aria-hidden="true"
          className="ui-segmented-thumb"
          style={thumbStyle}
        />
      ) : null}
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            ref={(el) => {
              optionRefs.current.set(option.id, el);
            }}
            type="button"
            role="radio"
            aria-checked={active}
            data-active={active}
            title={option.title}
            onClick={() => onChange(option.id)}
            className="ui-segmented-option"
          >
            {option.icon}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
