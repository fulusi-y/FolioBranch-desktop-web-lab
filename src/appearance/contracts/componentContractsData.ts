import type {
  ComponentContract,
  ComponentId,
} from './componentContractsTypes';

const COLOR_TOKENS = [
  '--color-surface',
  '--color-surface-subtle',
  '--color-text',
  '--color-text-muted',
  '--color-border',
  '--color-accent',
  '--color-accent-text',
  '--color-highlight',
  '--color-danger',
] as const;

export const COMPONENT_CONTRACTS: Readonly<
  Record<ComponentId, ComponentContract>
> = {
  'note-card': {
    id: 'note-card',
    apiVersion: 1,
    variants: {
      card: { description: 'Boxed workbench card with a clear boundary.' },
      editorial: { description: 'Hairline editorial row without a card box.' },
    },
    sizes: {
      sm: 'Compact card used by dense or narrow layouts.',
      md: 'Default card size.',
    },
    tones: {
      neutral: 'Uses the note/surface color.',
      accent: 'Accent-tinted card for emphasis.',
      highlight: 'Highlight-tinted card for pinned or special content.',
    },
    slots: ['root', 'header', 'meta', 'body', 'footer', 'actions'],
    tokens: [
      ...COLOR_TOKENS,
      '--radius-card',
      '--elevation-card',
      '--space-card',
      '--leading-body',
    ],
  },
  'memo-composer': {
    id: 'memo-composer',
    apiVersion: 1,
    variants: {
      boxed: { description: 'Boxed composer with a card boundary.' },
      editorial: { description: 'Borderless editorial composer with hairline rhythm.' },
    },
    slots: ['root', 'editor', 'actions', 'meta'],
    tokens: [
      ...COLOR_TOKENS,
      '--radius-card',
      '--elevation-card',
      '--space-card',
      '--space-control-x',
      '--space-control-y',
    ],
  },
  tabs: {
    id: 'tabs',
    apiVersion: 1,
    variants: {
      segmented: { description: 'Filled segmented control with pill selection.' },
      underline: { description: 'Editorial tabs with an underline indicator.' },
    },
    slots: ['root', 'list', 'item', 'indicator'],
    tokens: [
      '--color-surface',
      '--color-surface-subtle',
      '--color-text',
      '--color-text-muted',
      '--color-accent',
      '--radius-control',
      '--space-control-x',
      '--control-h-md',
    ],
  },
  search: {
    id: 'search',
    apiVersion: 1,
    variants: {
      boxed: { description: 'Bordered search field.' },
      minimal: { description: 'Underline-only editorial search field.' },
    },
    slots: ['root', 'icon', 'input', 'clear'],
    tokens: [
      '--color-surface',
      '--color-bg',
      '--color-text',
      '--color-text-faint',
      '--color-border',
      '--color-accent',
      '--radius-control',
      '--space-control-x',
      '--control-h-md',
    ],
  },
  toggle: {
    id: 'toggle',
    apiVersion: 1,
    variants: {
      pill: { description: 'Bordered pill toggle.' },
      underline: { description: 'Text toggle with an underline pressed state.' },
    },
    slots: ['root', 'icon', 'label'],
    tokens: [
      '--color-surface',
      '--color-surface-subtle',
      '--color-text',
      '--color-text-muted',
      '--color-border',
      '--color-accent',
      '--radius-control',
      '--space-control-x',
      '--control-h-md',
    ],
  },
  select: {
    id: 'select',
    apiVersion: 1,
    variants: {
      boxed: { description: 'Bordered select trigger.' },
      minimal: { description: 'Underline-only editorial select trigger.' },
    },
    slots: ['root', 'trigger', 'menu'],
    tokens: [
      '--color-surface',
      '--color-text',
      '--color-text-secondary',
      '--color-border',
      '--radius-control',
      '--space-control-x',
      '--control-h-md',
    ],
  },
  'settings-row': {
    id: 'settings-row',
    apiVersion: 1,
    variants: {
      card: { description: 'Boxed settings block.' },
      ruled: { description: 'Hairline settings row without a box.' },
    },
    slots: ['root', 'label', 'description', 'control'],
    tokens: [
      ...COLOR_TOKENS,
      '--radius-card',
      '--space-card',
      '--space-stack',
    ],
  },
  'nav-item': {
    id: 'nav-item',
    apiVersion: 1,
    variants: {
      filled: { description: 'Filled rounded navigation selection.' },
      rail: { description: 'Left-rule editorial navigation selection.' },
    },
    slots: ['root', 'icon', 'label', 'badge'],
    tokens: [
      '--color-surface-subtle',
      '--color-border-subtle',
      '--color-text',
      '--color-text-secondary',
      '--color-accent',
      '--radius-control',
      '--space-control-x',
      '--space-control-y',
    ],
  },
  'memo-layout': {
    id: 'memo-layout',
    apiVersion: 1,
    variants: {
      wall: { description: 'Masonry wall of note cards.' },
      stream: { description: 'Two-column editorial stream with hairline rows.' },
    },
    slots: ['root', 'column', 'item'],
    tokens: ['--space-section', '--space-stack', '--measure-wide'],
  },
  portal: {
    id: 'portal',
    apiVersion: 1,
    variants: {
      card: { description: 'Rounded portal card with an icon tile.' },
      editorial: { description: 'Top-rule editorial index entry with a number.' },
    },
    slots: ['root', 'index', 'icon', 'title', 'description', 'meta'],
    tokens: [
      ...COLOR_TOKENS,
      '--radius-card',
      '--elevation-card',
      '--space-card',
      '--space-stack',
    ],
  },
  timeline: {
    id: 'timeline',
    apiVersion: 1,
    variants: {
      card: { description: 'Boxed timeline groups.' },
      rail: { description: 'Hairline timeline rail without card boxes.' },
    },
    slots: ['root', 'group', 'entry', 'marker', 'body'],
    tokens: [
      ...COLOR_TOKENS,
      '--radius-card',
      '--border-width-hairline',
      '--space-section',
      '--space-stack',
    ],
  },
  'editor-sheet': {
    id: 'editor-sheet',
    apiVersion: 1,
    variants: {
      paper: { description: 'Lifted document sheet with paper edge and shadow.' },
      flat: { description: 'Flat document surface without a lifted sheet.' },
    },
    slots: ['root', 'header', 'title', 'body', 'footer'],
    tokens: [
      ...COLOR_TOKENS,
      '--radius-sheet',
      '--elevation-sheet',
      '--measure-reading',
      '--font-display',
      '--font-reading',
      '--leading-body',
    ],
  },
};
