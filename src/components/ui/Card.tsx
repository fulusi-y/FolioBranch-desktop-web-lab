import React from 'react';
import { cn } from '../../lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article';
  tone?: 'default' | 'subtle' | 'muted';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

/**
 * Token-driven surface container. Keeps border, radius and background in one
 * place; pages choose density and tone with props instead of re-declaring
 * `rounded-2xl border ... bg-[var(--color-surface)]` on every card.
 */
export const Card: React.FC<CardProps> = ({
  as = 'div',
  tone = 'default',
  padding = 'md',
  className,
  ...rest
}) => {
  const Tag = as as React.ElementType;
  return (
    <Tag
      {...rest}
      className={cn('ui-card', className)}
      data-tone={tone}
      data-padding={padding}
    />
  );
};
