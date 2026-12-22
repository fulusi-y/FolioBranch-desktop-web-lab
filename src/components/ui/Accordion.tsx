import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface AccordionItem {
  id: string;
  title: React.ReactNode;
  meta?: React.ReactNode;
  content: React.ReactNode;
}

interface AccordionProps {
  items: AccordionItem[];
  ariaLabel: string;
  defaultOpenId?: string | null;
  allowMultiple?: boolean;
  className?: string;
}

/**
 * Token-driven disclosure list used by settings guides.
 * Collapsed panels stay mounted for the grid-row transition, so they are marked
 * inert/aria-hidden and never enter the tab order or accessibility tree.
 */
export const Accordion: React.FC<AccordionProps> = ({
  items,
  ariaLabel,
  defaultOpenId = null,
  allowMultiple = false,
  className,
}) => {
  const baseId = useId();
  const [openIds, setOpenIds] = useState<string[]>(() => (defaultOpenId ? [defaultOpenId] : []));

  const toggle = (id: string) => {
    setOpenIds((previous) => {
      if (previous.includes(id)) return previous.filter((entry) => entry !== id);
      return allowMultiple ? [...previous, id] : [id];
    });
  };

  return (
    <div className={cn('ui-accordion', className)} role="group" aria-label={ariaLabel}>
      {items.map((item) => {
        const open = openIds.includes(item.id);
        const triggerId = `${baseId}-${item.id}-trigger`;
        const panelId = `${baseId}-${item.id}-panel`;
        return (
          <div
            key={item.id}
            className="ui-accordion-item"
            data-accordion-item={item.id}
            data-open={open ? 'true' : 'false'}
          >
            <h4 className="ui-accordion-heading">
              <button
                id={triggerId}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                data-accordion-trigger={item.id}
                onClick={() => toggle(item.id)}
                className="ui-accordion-trigger"
              >
                <span className="ui-accordion-title">{item.title}</span>
                <span className="ui-accordion-trigger-side">
                  {item.meta ? <span className="ui-accordion-meta">{item.meta}</span> : null}
                  <ChevronDown aria-hidden="true" className="ui-accordion-chevron" />
                </span>
              </button>
            </h4>
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              aria-hidden={!open}
              data-accordion-panel={item.id}
              className={cn('ui-accordion-panel', open && 'is-open')}
            >
              <div className="ui-accordion-panel-inner" inert={!open}>
                {item.content}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
