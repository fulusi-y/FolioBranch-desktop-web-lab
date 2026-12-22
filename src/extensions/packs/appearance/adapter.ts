export {
  APPEARANCE_EXTENSION_PREFIX,
  LEGACY_APPEARANCE_PACKS_KEY,
  appearanceExtensionId,
  appearancePackId,
  installAppearanceExtensionJson,
  parseAppearanceExtensionJson,
  toAppearanceExtension,
  toAppearancePack,
  type AppearanceInstallResult,
  type AppearanceParseResult,
} from './appearancePackCore';
export { migrateLegacyAppearancePacks } from './appearancePackMigration';
