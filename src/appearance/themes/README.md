# Theme catalog

Each app theme is exactly one manifest file in this directory:

```text
src/appearance/themes/<id>.json
```

The manifest is the single source of truth for:

- identity and audience: `id`, `name`, `shortLabel`, `description`, `persona`;
- access metadata: `tier` (`free` / `pro`), reserved `entitlement` key
  (`null` for free themes; future Pro themes use e.g. `premiumThemes`);
- display metadata: `featured`, `order`;
- theme-owned style values (`values`);
- complete light and dark semantic color token maps (`colors.light` / `colors.dark`).

After adding or editing a theme file, run:

```bash
npm run appearance:generate
```

This updates the generated artifacts (`src/appearance/tokens/colors/<id>.css`,
`src/appearance/colors.generated.css`, `src/appearance/themes.generated.ts`,
`public/theme-init.js`). `npm run lint` fails when any generated artifact is stale.

Do not edit generated token CSS or `public/theme-init.js` by hand, and do not
copy theme values into component files.
