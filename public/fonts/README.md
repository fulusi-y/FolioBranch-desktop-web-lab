# Self-hosted fonts

The desktop app must work fully offline. These Latin variable-font subsets are
bundled under `public/fonts` and loaded by `src/styles/fonts.css`:

- **Plus Jakarta Sans** — UI (`--font-ui`)
- **JetBrains Mono** — code and mono metadata (`--font-mono`)
- **Fraunces** — Paper theme display serif (`--font-display`)
- **Newsreader** — Folio theme display serif (`--font-display`)

Chinese glyphs intentionally use the system CJK stack instead of bundling
multi-megabyte CJK fonts:

- sans: Noto Sans SC → PingFang SC → Microsoft YaHei → Hiragino Sans GB
- serif: Noto Serif SC → Songti SC → SimSun → STSong

Source: <https://fonts.google.com>
License: SIL Open Font License 1.1 — <https://openfontlicense.org>
