/**
 * Appearance token contract.
 *
 * A token is a named design decision with a type and exactly one owner.
 * Ownership is what keeps dimensions independent: changing color must not
 * change geometry, changing density must not change typography.
 *
 * This file is the source of truth for linting and for the appearance resolver.
 * It intentionally describes names and ownership only; actual values live in
 * the dimension CSS files.
 */

export type AppearanceDimension =
  | 'color'
  | 'mode'
  | 'type'
  | 'density'
  | 'chrome'
  | 'layout'
  | 'elevation'
  | 'shape';

/** `invariant` tokens must never be changed by an appearance pack. */
export type TokenOwner = AppearanceDimension | 'invariant';

export type TokenCategory =
  | 'color'
  | 'space'
  | 'radius'
  | 'typography'
  | 'elevation'
  | 'border'
  | 'motion'
  | 'measure'
  | 'z-index';

export interface TokenGroup {
  category: TokenCategory;
  owner: TokenOwner;
  description: string;
  tokens: readonly string[];
}

export const TOKEN_GROUPS = [
  {
    category: 'color',
    owner: 'color',
    description:
      'Semantic color roles. Light/dark is a mode context, not a second owner.',
    tokens: [
      '--color-bg',
      '--color-bg-subtle',
      '--color-surface',
      '--color-surface-raised',
      '--color-surface-subtle',
      '--color-surface-muted',
      '--color-text',
      '--color-text-secondary',
      '--color-text-muted',
      '--color-text-faint',
      '--color-border',
      '--color-border-subtle',
      '--color-border-strong',
      '--color-accent',
      '--color-accent-strong',
      '--color-accent-soft',
      '--color-accent-faint',
      '--color-accent-text',
      '--color-on-accent',
      '--color-highlight',
      '--color-highlight-strong',
      '--color-highlight-soft',
      '--color-on-highlight',
      '--color-danger',
      '--color-danger-strong',
      '--color-danger-soft',
      '--color-on-danger',
      '--color-info',
      '--color-info-soft',
      '--color-focus',
      '--color-selection',
      '--color-overlay',
      '--color-inverse-bg',
      '--color-inverse-text',
      '--color-code-bg',
      '--color-code-border',
      '--color-code-text',
      '--color-code-muted',
      '--color-code-accent',
    ],
  },
  {
    category: 'space',
    owner: 'density',
    description:
      'Role-based spacing and control heights. Components consume roles, not raw scale values.',
    tokens: [
      '--spacing',
      '--space-section',
      '--space-card',
      '--space-control-x',
      '--space-control-y',
      '--space-stack',
      '--space-inline',
      '--control-h-sm',
      '--control-h-md',
      '--control-h-lg',
      '--leading-tight',
      '--leading-body',
      '--leading-relaxed',
    ],
  },
  {
    category: 'typography',
    owner: 'type',
    description:
      'Display and reading typography only. The app shell keeps its fixed UI font.',
    tokens: [
      '--font-display',
      '--font-reading',
      '--text-display-size',
      '--text-title-size',
      '--text-body-size',
      '--text-caption-size',
      '--text-mono-size',
      '--weight-display',
      '--weight-title',
      '--weight-body',
      '--weight-emphasis',
      '--tracking-display',
    ],
  },
  {
    category: 'typography',
    owner: 'invariant',
    description:
      'Application shell fonts are intentionally not themeable; changing them breaks toolbars and controls.',
    tokens: ['--font-ui', '--font-mono'],
  },
  {
    category: 'radius',
    owner: 'shape',
    description:
      'Container geometry. Structural geometry for tabs/indicators belongs to the chrome variant, not to shape.',
    tokens: [
      '--radius-sm',
      '--radius-md',
      '--radius-lg',
      '--radius-xl',
      '--radius-2xl',
      '--radius-3xl',
      '--radius-control',
      '--radius-card',
      '--radius-panel',
      '--radius-sheet',
      '--radius-pill',
    ],
  },
  {
    category: 'border',
    owner: 'shape',
    description: 'Container border widths. Hairlines stay invariant.',
    tokens: ['--border-width-control', '--border-width-card'],
  },
  {
    category: 'border',
    owner: 'invariant',
    description: 'Hairlines are a structural language, not a user preference.',
    tokens: ['--border-width-hairline'],
  },
  {
    category: 'elevation',
    owner: 'elevation',
    description:
      'Card and panel material. The editor sheet keeps its own invariant paper elevation.',
    tokens: ['--elevation-card', '--elevation-panel', '--highlight-inset'],
  },
  {
    category: 'elevation',
    owner: 'elevation',
    description:
      'Legacy shadow scale. Owned by elevation until the P7 rename to role tokens.',
    tokens: ['--shadow-sm', '--shadow-md', '--shadow-lg', '--shadow-sheet'],
  },
  {
    category: 'elevation',
    owner: 'invariant',
    description:
      'The sheet is the document surface; it must not flip with the card material axis.',
    tokens: ['--elevation-sheet'],
  },
  {
    category: 'measure',
    owner: 'layout',
    description: 'Reading measure and wide canvas width.',
    tokens: ['--measure-reading', '--measure-wide'],
  },
  {
    category: 'motion',
    owner: 'invariant',
    description: 'Motion is global until a dedicated accessibility axis exists.',
    tokens: ['--duration-fast', '--duration-base', '--ease-out'],
  },
  {
    category: 'z-index',
    owner: 'invariant',
    description: 'Stacking order is an engineering invariant.',
    tokens: ['--z-base', '--z-sticky', '--z-modal', '--z-toast'],
  },
] as const satisfies readonly TokenGroup[];

export type TokenName = (typeof TOKEN_GROUPS)[number]['tokens'][number];

export const TOKEN_OWNER_BY_NAME: Readonly<Record<string, TokenOwner>> =
  Object.fromEntries(
    TOKEN_GROUPS.flatMap((group) =>
      group.tokens.map((token) => [token, group.owner] as const),
    ),
  );

export function tokenOwner(name: string): TokenOwner | undefined {
  return TOKEN_OWNER_BY_NAME[name];
}
