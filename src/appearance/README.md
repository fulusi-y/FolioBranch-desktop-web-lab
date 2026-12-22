# Appearance kernel

This directory owns the app appearance contract. The legacy
`data-app-theme` bundle was replaced by explicit, independent tokens.

## Contract

- `themes/<id>.json` — **one file per theme**, the single source of truth for
  identity, audience, access metadata (`tier` / reserved `entitlement`),
  `featured` flags, a complete default bundle of visual values (`color`,
  `type`, `density`, `chrome`, `layout`, `elevation`, `shape`) and
  light/dark semantic color tokens. Personal preferences are sparse overrides
  stored separately and never written here. Folio and Studio are the current
  `featured` default theme pair.
- `scripts/generate-appearance.mjs` — validates every theme manifest and
  generates token CSS, `themes.generated.ts` and `public/theme-init.js`.
  Run `npm run appearance:generate` after editing a theme file; `npm run lint`
  rejects stale generated output.
- `contracts/tokens.ts` — every semantic token and its single owner.
- `contracts/themes.ts` — theme manifest contract, including reserved `tier`
  (`free` / `pro`) and `entitlement` fields for future gated themes.
- `contracts/components.ts` — component contracts and allowed variants.
- `contracts/packs.ts` — declarative appearance-pack format.
- `presets.ts` — derived catalog (`PRESET_IDS`, `PRESET_META`, `PRESET_VALUES`)
  consumed by settings, onboarding and runtime. Each theme manifest declares a
  complete default bundle of visual axes; there is no `custom` theme state.
- `apply.ts` — resolves `theme defaults + sparse preference overrides` and is
  the single DOM attribute write point (`data-color / chrome / layout / type /
  density / elevation / shape`).
- `preferences.ts` — independent personal preference storage/runtime
  (`gitkeep.appearancePrefs`); preferences are sparse overrides on top of any
  theme's defaults. Theme switching never resets them.
- `events.ts` — storage keys and cross-component events for theme/preference
  reset and migration.

## Non-negotiables

1. One theme = one manifest file. Do not copy theme values into components,
   presets, `theme-init.js` or token CSS by hand.
2. One token, one owner. A color pack cannot change radius; density cannot
   change type; shape cannot change tab geometry.
3. Components consume contract props and semantic tokens. They never branch on
   a preset id such as `theme === 'folio'`; use the relevant axis or theme
   metadata instead.
4. Packs are data. Appearance packs never execute JavaScript or inject raw CSS.
5. The built-in themes and future Pro themes use the same manifest contract as
   future extension themes. Pro gating is metadata (`tier` / `entitlement`),
   not a separate styling path.
6. Theme and preference ownership is layered, not mixed: a theme manifest
   provides complete defaults, preferences hold sparse user overrides in their
   own storage/state, and `apply.ts` composes them once for the DOM. Never
   write preference state into a theme manifest or persist theme edits.
7. A new personal preference must be safe across every theme, consume real
   tokens/primitives across the app, and be tested before it is exposed in
   settings. Regressions are worse than a hidden option.

## Generated outputs

Never edit these by hand:

- `tokens/colors/<id>.css`
- `colors.generated.css`
- `themes.generated.ts`
- `public/theme-init.js`

Future Pro themes (for example gilded gold or rose) only need a new manifest
with `tier: "pro"` and an entitlement key, plus their access gate in the
settings/runtime layer; no page or component changes are required.
