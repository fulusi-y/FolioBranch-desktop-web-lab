import React from 'react';
import { cn } from '../../lib/utils';

export interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  eyebrow?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  titleAs?: 'h1' | 'h2';
  titleId?: string;
}

/**
 * Settings and workspace page header: display-serif title, optional leading
 * icon, muted description and right-aligned actions, separated from content by
 * a single border token.
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  icon,
  eyebrow,
  actions,
  className,
  titleAs: Title = 'h2',
  titleId,
}) => (
  <header className={cn('ui-page-header', className)}>
    <div className="ui-page-header-main">
      <div className="ui-page-header-heading">
        {icon ? (
          <span className="ui-page-header-icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <div>
          {eyebrow ? <div className="ui-page-header-eyebrow">{eyebrow}</div> : null}
          <Title
            id={titleId}
            className="ui-page-header-title font-serif-editorial font-semibold"
          >
            {title}
          </Title>
          {description ? (
            <p className="ui-page-header-description">{description}</p>
          ) : null}
        </div>
      </div>
    </div>
    {actions ? <div className="ui-page-header-actions">{actions}</div> : null}
  </header>
);
