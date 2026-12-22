import type React from 'react';

/**
 * App-level command registry.
 *
 * Commands are the single source for the command palette, keyboard shortcuts
 * and future context menus. A feature registers a command; it must not add a
 * private keydown handler that duplicates the palette behavior.
 */
export interface AppCommand {
  id: string;
  title: string;
  description?: string;
  /** Display-only hint, e.g. "Ctrl+Shift+M". */
  keys?: string;
  icon?: React.ComponentType<{ className?: string }>;
  /** Whether the command is currently applicable. */
  when?: () => boolean;
  run: () => void | Promise<void>;
}

const commands = new Map<string, AppCommand>();
const listeners = new Set<() => void>();
let version = 0;

function emit(): void {
  version += 1;
  listeners.forEach((listener) => listener());
}

export function registerCommand(command: AppCommand): () => void {
  commands.set(command.id, command);
  emit();
  return () => {
    if (commands.get(command.id) === command) {
      commands.delete(command.id);
      emit();
    }
  };
}

export function listCommands(): AppCommand[] {
  return [...commands.values()].sort((a, b) => a.id.localeCompare(b.id));
}

export function getCommandsVersion(): number {
  return version;
}

export function subscribeCommands(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function runCommand(id: string): Promise<boolean> {
  const command = commands.get(id);
  if (!command || (command.when && !command.when())) return false;
  await command.run();
  return true;
}
