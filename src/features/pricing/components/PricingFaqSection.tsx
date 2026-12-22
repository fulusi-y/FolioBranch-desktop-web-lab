import React, { useState } from 'react';
import { FAQ } from '../pricingContent';

export const PricingFaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-[1000px] px-5 py-14 md:px-8 md:py-20">
      <div className="marketing-display text-[44px] leading-none text-[var(--mk-line-strong)]">
        02
      </div>
      <h2 className="marketing-display mt-3 text-[clamp(1.9rem,3vw,2.75rem)] leading-[1.1] text-[var(--mk-ink)]">
        购买前，你可能会问。
      </h2>
      <div className="mt-7 border-y border-[var(--mk-line)]">
        {FAQ.map((item, index) => {
          const open = openIndex === index;
          const panelId = `pricing-faq-panel-${index}`;
          const buttonId = `pricing-faq-button-${index}`;
          return (
            <div key={item.q} className="border-b border-[var(--mk-line)] last:border-b-0">
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(open ? null : index)}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium text-[var(--mk-ink)] transition-colors hover:text-[var(--mk-accent)]"
                >
                  {item.q}
                  <span className="mk-accordion-icon shrink-0 text-[var(--mk-muted)]" aria-hidden="true">
                    +
                  </span>
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={`mk-accordion-panel ${open ? 'is-open' : ''}`}
              >
                <div>
                  <p className="max-w-[72ch] pb-4 pr-8 text-xs leading-[1.85] text-[var(--mk-ink-soft)]">
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
