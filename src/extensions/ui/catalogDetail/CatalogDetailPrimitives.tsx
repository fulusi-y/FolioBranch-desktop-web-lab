import React from 'react';

export const CatalogChip: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 text-2xs text-[var(--color-text-muted)]">
      {children}
    </span>
  );
};

export const CatalogSection: React.FC<{
  title: string;
  children: React.ReactNode;
}> = ({ title, children }) => {
  return (
    <section className="space-y-2">
      <h4 className="text-2xs font-semibold text-[var(--color-text)]">
        {title}
      </h4>
      {children}
    </section>
  );
};
