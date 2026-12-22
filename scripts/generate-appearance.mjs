#!/usr/bin/env node
/**
 * Generate the appearance artifacts from the one-file-per-theme catalog.
 *
 * Source of truth: src/appearance/themes/<id>.json
 * Generated outputs:
 *   - src/appearance/tokens/colors/<id>.css
 *   - src/appearance/tokens/colors.generated.css
 *   - src/appearance/themes.generated.ts
 *   - public/theme-init.js
 *
 * Run with --check in lint to guarantee the generated files are in sync.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const THEMES_DIR = path.join(ROOT, 'src', 'appearance', 'themes');
const COLORS_DIR = path.join(ROOT, 'src', 'appearance', 'tokens', 'colors');
const GENERATED_CSS_INDEX = path.join(
  ROOT,
  'src',
  'appearance',
  'colors.generated.css',
);
const GENERATED_TS = path.join(ROOT, 'src', 'appearance', 'themes.generated.ts');
const DEFAULTS_FILE = path.join(ROOT, 'src', 'appearance', 'defaults.json');
const THEME_INIT = path.join(ROOT, 'public', 'theme-init.js');

const REQUIRED_TOKENS = [
  '--color-bg',
  '--color-bg-subtle',
  '--color-surface',
  '--color-surface-raised',
  '--color-surface-subtle',
  '--color-surface-muted',
  '--color-text',
  '--color-text-secondary',
  '--color-text-muted',
  '--color-text-faint',
  '--color-border',
  '--color-border-subtle',
  '--color-border-strong',
  '--color-accent',
  '--color-accent-strong',
  '--color-accent-soft',
  '--color-accent-faint',
  '--color-accent-text',
  '--color-on-accent',
  '--color-highlight',
  '--color-highlight-strong',
  '--color-highlight-soft',
  '--color-on-highlight',
  '--color-danger',
  '--color-danger-strong',
  '--color-danger-soft',
  '--color-on-danger',
  '--color-info',
  '--color-info-soft',
  '--color-focus',
  '--color-selection',
  '--color-overlay',
  '--color-inverse-bg',
  '--color-inverse-text',
  '--color-code-bg',
  '--color-code-border',
  '--color-code-text',
  '--color-code-muted',
  '--color-code-accent',
];

/**
 * Allowed values for the six micro-tuning axes. Themes never declare these
 * axes: their defaults live in src/appearance/defaults.json and users may
 * override them independently of the active color theme.
 */
const PREFERENCE_OVERRIDE_VALUES = {
  type: ['editorial', 'workbench'],
  density: ['comfortable', 'compact'],
  chrome: ['editorial', 'workbench'],
  layout: ['editorial', 'workbench'],
  elevation: ['inset', 'drop'],
  shape: ['sharp', 'soft', 'round'],
};

const CHECK = process.argv.includes('--check');
const problems = [];

function readDefaultPreferenceValues() {
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(DEFAULTS_FILE, 'utf8'));
  } catch (error) {
    problems.push(
      `defaults.json: invalid JSON (${error instanceof Error ? error.message : error})`,
    );
    return {};
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    problems.push('defaults.json: must contain an object');
    return {};
  }
  const values = {};
  for (const key of Object.keys(raw)) {
    if (!(key in PREFERENCE_OVERRIDE_VALUES)) {
      problems.push(`defaults.json: unknown micro-tuning axis ${key}`);
      continue;
    }
    if (!PREFERENCE_OVERRIDE_VALUES[key].includes(raw[key])) {
      problems.push(`defaults.json: invalid ${key}=${JSON.stringify(raw[key])}`);
      continue;
    }
    values[key] = raw[key];
  }
  for (const key of Object.keys(PREFERENCE_OVERRIDE_VALUES)) {
    if (!(key in values)) problems.push(`defaults.json: missing ${key}`);
  }
  return values;
}

function readThemes() {
  if (!fs.existsSync(THEMES_DIR)) {
    problems.push('missing src/appearance/themes directory');
    return [];
  }
  const files = fs
    .readdirSync(THEMES_DIR)
    .filter((name) => name.endsWith('.json'))
    .sort();
  const themes = [];
  const seen = new Set();
  for (const file of files) {
    let theme;
    try {
      theme = JSON.parse(fs.readFileSync(path.join(THEMES_DIR, file), 'utf8'));
    } catch (error) {
      problems.push(`${file}: invalid JSON (${error instanceof Error ? error.message : error})`);
      continue;
    }
    const expectedId = file.slice(0, -'.json'.length);
    if (!theme || typeof theme !== 'object') {
      problems.push(`${file}: manifest must be an object`);
      continue;
    }
    for (const field of ['id', 'name', 'shortLabel', 'description', 'persona']) {
      if (typeof theme[field] !== 'string' || !theme[field].trim()) {
        problems.push(`${file}: missing ${field}`);
      }
    }
    if (theme.id !== expectedId) {
      problems.push(`${file}: id must match filename (${expectedId})`);
    }
    if (seen.has(theme.id)) problems.push(`${file}: duplicate theme id ${theme.id}`);
    seen.add(theme.id);
    if (!['free', 'pro'].includes(theme.tier)) {
      problems.push(`${file}: tier must be free or pro`);
    }
    if (theme.entitlement !== null && typeof theme.entitlement !== 'string') {
      problems.push(`${file}: entitlement must be null or a string`);
    }
    if (typeof theme.featured !== 'boolean') problems.push(`${file}: featured must be boolean`);
    if (!Number.isFinite(theme.order)) problems.push(`${file}: order must be a number`);

    const artwork = theme.artwork;
    if (!artwork || typeof artwork !== 'object' || Array.isArray(artwork)) {
      problems.push(`${file}: missing artwork object`);
    } else {
      if (typeof artwork.image !== 'string' || !artwork.image.trim()) {
        problems.push(`${file}: missing artwork.image`);
      } else if (artwork.image.startsWith('/')) {
        const assetPath = path.join(ROOT, 'public', artwork.image.slice(1));
        if (!fs.existsSync(assetPath)) {
          problems.push(`${file}: artwork.image asset not found (${path.relative(ROOT, assetPath)})`);
        }
      }
      if (artwork.position !== undefined && typeof artwork.position !== 'string') {
        problems.push(`${file}: artwork.position must be a string`);
      }
      for (const ratioKey of ['opacityLight', 'opacityDark', 'scrimLight', 'scrimDark']) {
        if (artwork[ratioKey] !== undefined) {
          if (typeof artwork[ratioKey] !== 'number' || artwork[ratioKey] < 0 || artwork[ratioKey] > 1) {
            problems.push(`${file}: artwork.${ratioKey} must be a number between 0 and 1`);
          }
        }
      }
    }

    const values = theme.values ?? {};
    for (const key of Object.keys(values)) {
      if (key !== 'color') {
        problems.push(
          `${file}: values.${key} is not allowed; color themes may only declare values.color`,
        );
      }
    }
    if (values.color !== theme.id) {
      problems.push(`${file}: values.color must equal theme id`);
    }

    for (const mode of ['light', 'dark']) {
      const tokens = theme.colors?.[mode];
      if (!tokens || typeof tokens !== 'object') {
        problems.push(`${file}: missing colors.${mode}`);
        continue;
      }
      for (const token of REQUIRED_TOKENS) {
        if (typeof tokens[token] !== 'string' || !tokens[token].trim()) {
          problems.push(`${file}: missing colors.${mode}.${token}`);
        }
      }
      for (const token of Object.keys(tokens)) {
        if (!token.startsWith('--color-')) {
          problems.push(`${file}: colors.${mode} token ${token} is outside --color-*`);
        }
      }
    }
    themes.push(theme);
  }
  if (themes.length === 0) problems.push('no themes found');
  const orders = themes.map((theme) => theme.order);
  if (new Set(orders).size !== orders.length) problems.push('theme order values must be unique');
  const featured = themes.filter((theme) => theme.featured);
  if (featured.length === 0) problems.push('at least one theme must set featured=true');
  return themes.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

function cssBlock(selector, tokens, extraVars = []) {
  const lines = [selector + ' {'];
  for (const token of REQUIRED_TOKENS) {
    lines.push(`  ${token}: ${tokens[token]};`);
  }
  for (const [key, value] of extraVars) {
    lines.push(`  ${key}: ${value};`);
  }
  lines.push('}');
  return lines.join('\n');
}

function colorCss(theme) {
  const artwork = theme.artwork ?? {};
  const lightOpacity = artwork.opacityLight ?? 0.68;
  const darkOpacity = artwork.opacityDark ?? 0.24;
  const lightScrim = artwork.scrimLight ?? 0.54;
  const darkScrim = artwork.scrimDark ?? 0.62;
  return [
    `/* Generated by scripts/generate-appearance.mjs from src/appearance/themes/${theme.id}.json. Do not edit by hand. */`,
    '',
    cssBlock(`[data-color="${theme.id}"]`, theme.colors.light, [
      ['--theme-artwork-opacity', String(lightOpacity)],
      ['--theme-artwork-scrim', String(lightScrim)],
    ]),
    '',
    cssBlock(`.dark [data-color="${theme.id}"],\n[data-color="${theme.id}"].dark`, theme.colors.dark, [
      ['--theme-artwork-opacity', String(darkOpacity)],
      ['--theme-artwork-scrim', String(darkScrim)],
    ]),
    '',
  ].join('\n');
}

function generatedTs(themes) {
  const imports = themes
    .map((theme, index) => `import theme_${index} from './themes/${theme.id}.json';`)
    .join('\n');
  const ids = themes.map((theme) => `'${theme.id}'`).join(', ');
  const definitions = themes.map((_, index) => `theme_${index}`).join(', ');
  return [
    '/* Generated by scripts/generate-appearance.mjs. Do not edit by hand. */',
    "import type { ThemeDefinition } from './contracts/themes';",
    imports,
    '',
    `export const THEME_IDS = [${ids}] as const;`,
    'export type ThemeId = (typeof THEME_IDS)[number];',
    '',
    `export const THEME_DEFINITIONS = [${definitions}] as unknown as readonly ThemeDefinition[];`,
    '',
  ].join('\n');
}

function themeInit(themes, defaultValues) {
  const defaultId = themes.find((theme) => theme.featured).id;
  const ids = `[${themes.map((theme) => `'${theme.id}'`).join(', ')}]`;
  return `/**
 * Pre-hydration appearance bootstrap.
 *
 * Generated by scripts/generate-appearance.mjs from src/appearance/themes/*.json
 * and src/appearance/defaults.json. Do not edit by hand; run
 * npm run appearance:generate after changing themes or defaults.
 */
(function () {
  try {
    var theme = localStorage.getItem('gitkeep.appTheme');
    if (${ids}.indexOf(theme) === -1) theme = '${defaultId}';
    var microDefaults = ${JSON.stringify(defaultValues)};
    var overrideValues = ${JSON.stringify(PREFERENCE_OVERRIDE_VALUES)};
    var root = document.documentElement;
    root.setAttribute('data-color', theme);
    var appearance = {};
    for (var baseKey in microDefaults) appearance[baseKey] = microDefaults[baseKey];
    function applyOverrides(raw) {
      if (!raw || typeof raw !== 'object') return;
      for (var key in overrideValues) {
        var value = raw[key];
        if (typeof value === 'string' && overrideValues[key].indexOf(value) !== -1) {
          appearance[key] = value;
        }
      }
    }
    try { applyOverrides(JSON.parse(localStorage.getItem('gitkeep.appearanceOverrides') || 'null')); } catch (e) {}
    try { applyOverrides(JSON.parse(localStorage.getItem('gitkeep.appearancePrefs') || 'null')); } catch (e) {}
    root.setAttribute('data-chrome', appearance.chrome);
    root.setAttribute('data-layout', appearance.layout);
    root.setAttribute('data-type', appearance.type);
    root.setAttribute('data-density', appearance.density);
    root.setAttribute('data-elevation', appearance.elevation);
    root.setAttribute('data-shape', appearance.shape);
    var mode = localStorage.getItem('gitkeep.themeMode') || 'system';
    var isDark =
      mode === 'dark' ||
      (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;
}

function writeOrCheck(file, content) {
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (CHECK) {
    if (current !== content) {
      problems.push(`stale generated file: ${path.relative(ROOT, file).replaceAll('\\', '/')}`);
    }
    return;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
}

const themes = readThemes();
const defaultPreferenceValues = readDefaultPreferenceValues();
if (problems.length > 0) {
  console.error('Appearance theme catalog failed:');
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

const outputs = [];
for (const theme of themes) {
  outputs.push([path.join(COLORS_DIR, `${theme.id}.css`), colorCss(theme)]);
}
outputs.push([
  GENERATED_CSS_INDEX,
  [
    '/* Generated by scripts/generate-appearance.mjs. Do not edit by hand. */',
    ...themes.map((theme) => `@import "./tokens/colors/${theme.id}.css";`),
    '',
  ].join('\n'),
]);
outputs.push([GENERATED_TS, generatedTs(themes)]);
outputs.push([THEME_INIT, themeInit(themes, defaultPreferenceValues)]);

for (const [file, content] of outputs) writeOrCheck(file, content);

if (problems.length > 0) {
  console.error('Appearance generated artifacts are out of date:');
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error('Run: npm run appearance:generate');
  process.exit(1);
}

if (!CHECK) {
  console.log(`Generated appearance artifacts for ${themes.length} themes (${themes.map((t) => t.id).join(', ')}).`);
}
