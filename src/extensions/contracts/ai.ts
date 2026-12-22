import type { JsonSchema } from './common';
import type { ExtensionManifest } from './manifest';
import type { ExtensionPermission } from './permissions';

export const AI_LOCAL_HANDLERS = ['summary', 'tasks', 'outline'] as const;
export type AILocalHandler = (typeof AI_LOCAL_HANDLERS)[number];

export function isAILocalHandler(value: unknown): value is AILocalHandler {
  return (
    typeof value === 'string' &&
    (AI_LOCAL_HANDLERS as readonly string[]).includes(value)
  );
}

export type AIActionScope = 'selection' | 'note' | 'workspace';
export type AIActionOutput =
  | 'diff'
  | 'new-note'
  | 'tags'
  | 'tasks'
  | 'summary';

export interface AIActionDefinition {
  id: string;
  label: string;
  description: string;
  scope: AIActionScope[];
  inputSchema: JsonSchema;
  output: AIActionOutput;
  tools?: string[];
  /** Provider prompt. Optional when a local deterministic handler is used. */
  prompt?: string;
  /** Offline deterministic handler; no model call. */
  handler?: AILocalHandler;
  confirm: 'always' | 'on-write';
}

export interface AIToolTransport {
  type: 'mcp' | 'local';
  server?: string;
  handler?: string;
}

export interface AIToolDefinition {
  name: string;
  description: string;
  inputSchema: JsonSchema;
  permission: ExtensionPermission;
  transport: AIToolTransport;
}

export type AIProviderAuth = 'byok' | 'oauth' | 'none';

export interface AIModelDefinition {
  id: string;
  label: string;
  context?: number;
}

export interface AIProviderDefinition {
  id: string;
  label: string;
  models: AIModelDefinition[];
  capabilities: ('chat' | 'stream' | 'tools' | 'embed')[];
  auth: AIProviderAuth;
}

export interface AIAgentDefinition {
  id: string;
  label: string;
  systemPrompt: string;
  tools: string[];
  maxSteps: number;
  output: 'diff' | 'note' | 'plan';
}

export interface AIExtension extends ExtensionManifest {
  type: 'ai';
  providers?: AIProviderDefinition[];
  actions?: AIActionDefinition[];
  tools?: AIToolDefinition[];
  agents?: AIAgentDefinition[];
}
