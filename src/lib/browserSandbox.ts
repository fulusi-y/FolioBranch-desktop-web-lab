import { historySandbox } from './sandbox/services/history';
import { ingestSandbox } from './sandbox/services/ingest';
import { licenseSandbox } from './sandbox/services/license';
import { notesSandbox } from './sandbox/services/notes';
import { taxonomySandbox } from './sandbox/services/taxonomy';
import { timelineSandbox } from './sandbox/services/timeline';
import { workspaceSandbox } from './sandbox/services/workspace';

export const browserSandbox = {
  ...notesSandbox,
  ...historySandbox,
  ...taxonomySandbox,
  ...timelineSandbox,
  ...workspaceSandbox,
  ...ingestSandbox,
  ...licenseSandbox,
};
