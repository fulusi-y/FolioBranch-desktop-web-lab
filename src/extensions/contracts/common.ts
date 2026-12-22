export type ExtensionType = 'appearance' | 'content' | 'view' | 'ai';

export const EXTENSION_TYPES = [
  'appearance',
  'content',
  'view',
  'ai',
] as const satisfies readonly ExtensionType[];

export interface ExtensionValidation {
  ok: boolean;
  errors: string[];
  warnings: string[];
}

export interface JsonSchema {
  type?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
  enum?: unknown[];
  [key: string]: unknown;
}

export function isExtensionType(value: unknown): value is ExtensionType {
  return (
    value === 'appearance' ||
    value === 'content' ||
    value === 'view' ||
    value === 'ai'
  );
}
