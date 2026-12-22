import type { ExtensionType } from '../../contracts/common';

export const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
export const ID_SLUG = /^[a-z0-9][a-z0-9._-]*$/i;

export const CAPABILITIES: Record<ExtensionType, readonly string[]> = {
  appearance: [
    'color',
    'type',
    'density',
    'chrome',
    'layout',
    'elevation',
    'shape',
  ],
  content: ['directive', 'block', 'template', 'renderer'],
  view: ['view', 'query', 'layout', 'panel'],
  ai: ['provider', 'action', 'tool', 'agent'],
};
