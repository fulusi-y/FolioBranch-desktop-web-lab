import { assetsApi } from './api/assetsApi';
import { exportApi } from './api/exportApi';
import { foldersApi } from './api/foldersApi';
import { ingestApi } from './api/ingestApi';
import { labelsApi } from './api/labelsApi';
import { licenseApi } from './api/licenseApi';
import { notesApi } from './api/notesApi';
import { workspaceApi } from './api/workspaceApi';

export { ApiError } from './errors';

export const api = {
  ...notesApi,
  ...labelsApi,
  ...foldersApi,
  ...workspaceApi,
  ...ingestApi,
  ...assetsApi,
  ...exportApi,
  ...licenseApi,
};
