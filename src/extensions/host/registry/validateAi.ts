import {
  isAILocalHandler,
  type AIExtension,
} from '../../contracts/ai';

export function validateAi(
  value: AIExtension,
  errors: string[],
  warnings: string[],
): void {
  const declaredPermissions = new Set(value.permissions);
  const toolNames = new Set((value.tools ?? []).map((tool) => tool.name));

  for (const provider of value.providers ?? []) {
    if (!provider.id || !provider.label) {
      errors.push('AI providers require id and label.');
    }
    if (!provider.models?.length) {
      errors.push(`AI provider ${provider.id} must declare at least one model.`);
    }
    if (!['byok', 'oauth', 'none'].includes(provider.auth)) {
      errors.push(`AI provider ${provider.id} has an unknown auth mode.`);
    }
  }

  for (const tool of value.tools ?? []) {
    if (!tool.name || !tool.description) {
      errors.push('AI tools require name and description.');
    }
    if (!declaredPermissions.has(tool.permission)) {
      errors.push(`AI tool ${tool.name} uses undeclared permission ${tool.permission}.`);
    }
    if (tool.transport.type === 'mcp' && !tool.transport.server) {
      errors.push(`AI tool ${tool.name} requires an MCP server.`);
    }
    if (tool.transport.type === 'local' && !tool.transport.handler) {
      errors.push(`AI tool ${tool.name} requires a local handler.`);
    }
  }

  for (const action of value.actions ?? []) {
    if (!action.id || !action.label) {
      errors.push('AI actions require id and label.');
    }
    if (!action.prompt && !action.handler) {
      errors.push(`AI action ${action.id} requires prompt or local handler.`);
    }
    if (action.handler !== undefined && !isAILocalHandler(action.handler)) {
      errors.push(`AI action ${action.id} has an unknown local handler.`);
    }
    if (action.prompt !== undefined && typeof action.prompt !== 'string') {
      errors.push(`AI action ${action.id} prompt must be a string.`);
    }
    if (!action.scope?.length) {
      errors.push(`AI action ${action.id} must declare a scope.`);
    }
    if (action.scope?.some((scope) => !['selection', 'note', 'workspace'].includes(scope))) {
      errors.push(`AI action ${action.id} has an unknown scope.`);
    }
    if (!['diff', 'new-note', 'tags', 'tasks', 'summary'].includes(action.output)) {
      errors.push(`AI action ${action.id} has an unknown output.`);
    }
    if (!['always', 'on-write'].includes(action.confirm)) {
      errors.push(`AI action ${action.id} has an unknown confirmation policy.`);
    }
    if (
      action.scope?.some((scope) => scope === 'note' || scope === 'workspace') &&
      !declaredPermissions.has('notes:read')
    ) {
      errors.push(`AI action ${action.id} requires notes:read.`);
    }
    if (
      ['diff', 'new-note', 'tags', 'tasks'].includes(action.output) &&
      !declaredPermissions.has('notes:write')
    ) {
      errors.push(`AI action ${action.id} requires notes:write.`);
    }
    for (const toolName of action.tools ?? []) {
      if (!toolNames.has(toolName)) {
        warnings.push(
          `AI action ${action.id} references tool ${toolName}, which is not declared in this pack.`,
        );
      }
    }
  }

  for (const agent of value.agents ?? []) {
    if (!agent.id || !agent.systemPrompt) {
      errors.push('AI agents require id and systemPrompt.');
    }
    if (!Number.isInteger(agent.maxSteps) || agent.maxSteps < 1 || agent.maxSteps > 20) {
      errors.push('AI agent maxSteps must be between 1 and 20.');
    }
    for (const toolName of agent.tools ?? []) {
      if (!toolNames.has(toolName)) {
        warnings.push(
          `AI agent ${agent.id} references tool ${toolName}, which is not declared in this pack.`,
        );
      }
    }
  }

  if (!value.providers && !value.actions && !value.tools && !value.agents) {
    warnings.push('AI pack contributes nothing.');
  }
}
