export type {
  ExtensionActivationIssue,
  InstallExtensionOptions,
  InstallExtensionResult,
} from './lifecycle/lifecycleTypes';
export { installExtension } from './lifecycle/installExtension';
export { rollbackExtension } from './lifecycle/rollbackExtension';
export { uninstallExtension } from './lifecycle/uninstallExtension';
export {
  getExtensionActivationIssue,
  isExtensionAuthorized,
  setExtensionEnabled,
} from './lifecycle/activation';
export {
  grantExtensionPermissions,
  revokeExtensionPermissions,
} from './lifecycle/permissions';
export {
  getExtensionRecord,
  getExtensionRecordsVersion,
  hasGrantedPermission,
  listActiveExtensions,
  listEnabledExtensions,
  listExtensionRecords,
  subscribeExtensionRecords,
} from './lifecycle/queries';
export { hydrateExtensionRecords } from './lifecycle/hydrateExtensionRecords';
