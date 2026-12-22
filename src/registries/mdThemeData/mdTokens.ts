/**
 * Render the stable `--md-*` theme tokens consumed by `src/styles/markdown.css`.
 * Themes own colors and radii; the base stylesheet owns structure and media
 * layout. Keeping this as a tiny generator avoids 20 near-identical CSS lines
 * per theme while preserving a readable, grep-able output contract.
 */
export function mdTokens(tokens: Record<string, string>): string {
  return Object.entries(tokens)
    .map(([name, value]) => `  --md-${name}: ${value};`)
    .join('\n');
}
