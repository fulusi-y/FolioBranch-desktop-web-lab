// Shared HTML/print stylesheet strings for standalone note and static-site exports.

export const EXPORT_CSS = `
@page {
  size: A4;
  margin: 18mm 16mm 20mm;
  @bottom-center {
    content: "第 " counter(page) " / " counter(pages) " 页";
    color: var(--color-text-faint);
    font-family: var(--font-serif, Georgia, serif);
    font-size: 9pt;
    letter-spacing: 0.08em;
  }
}
body {
  margin: 0;
  padding: 32px 18px;
  background: var(--color-bg);
}
.note-export-page {
  max-width: 860px;
  margin: 0 auto;
  padding: 40px;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
  box-shadow: 0 12px 40px color-mix(in srgb, var(--color-text) 8%, transparent);
}
@media print {
  html,
  body {
    padding: 0;
    background: var(--color-surface) !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .note-export-page {
    max-width: none;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    --md-bleed-inline: 0;
  }
  .note-export-page .gk-markdown {
    --md-bleed-inline: 0;
  }
  .note-site-nav {
    display: none !important;
  }
  .md-code-block,
  .md-code-block pre,
  .md-code-block code {
    background: var(--color-surface-subtle) !important;
    color: var(--color-text) !important;
  }
  .md-code-block * {
    color: var(--color-text) !important;
  }
  .md-table-wrap,
  .tableWrapper {
    overflow: visible !important;
  }
  pre {
    white-space: pre-wrap !important;
    overflow: visible !important;
  }
}
.note-site-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.4rem;
  padding-bottom: 0.8rem;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-faint);
  font-size: 0.78rem;
}
.note-site-nav a {
  color: var(--color-accent-strong);
  font-weight: 600;
  text-decoration: none;
}
.note-site-nav a:hover { text-decoration: underline; }
.note-link-missing {
  color: var(--color-text-muted);
  text-decoration: underline dotted;
  cursor: not-allowed;
}
`;

export const SITE_INDEX_CSS = `
@page {
  size: A4;
  margin: 18mm 16mm 20mm;
  @bottom-center {
    content: "第 " counter(page) " / " counter(pages) " 页";
    color: var(--color-text-faint);
    font-family: var(--font-serif, Georgia, serif);
    font-size: 9pt;
    letter-spacing: 0.08em;
  }
}
body { margin: 0; background: var(--color-bg); color: var(--color-text); }
.site-index {
  max-width: 920px;
  margin: 0 auto;
  padding: 64px 40px 88px;
}
.site-index-kicker {
  margin: 0 0 0.6rem;
  color: var(--color-accent-strong);
  font-size: 0.72rem;
  font-weight: 650;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.site-index h1 {
  margin: 0;
  font-family: var(--font-serif, Georgia, serif);
  font-size: clamp(2rem, 5vw, 3.2rem);
  font-weight: 600;
  line-height: 1.08;
  letter-spacing: -0.02em;
}
.site-index-summary {
  margin: 1rem 0 0;
  color: var(--color-text-muted);
  font-size: 0.92rem;
  line-height: 1.7;
}
.site-index-group { margin-top: 2.6rem; }
.site-index-group h2 {
  margin: 0 0 0.35rem;
  padding-bottom: 0.55rem;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-accent-strong);
  font-size: 0.74rem;
  font-weight: 650;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}
.site-index-list { margin: 0; padding: 0; list-style: none; }
.site-index-item a {
  display: block;
  padding: 1rem 0.1rem;
  border-bottom: 1px solid var(--color-border-subtle);
  color: var(--color-text);
  text-decoration: none;
}
.site-index-item a:hover .site-index-title,
.site-index-item a:focus-visible .site-index-title { color: var(--color-accent-strong); }
.site-index-title {
  display: block;
  font-family: var(--font-serif, Georgia, serif);
  font-size: 1.18rem;
  font-weight: 600;
  line-height: 1.35;
}
.site-index-lead {
  display: block;
  margin-top: 0.35rem;
  color: var(--color-text-muted);
  font-size: 0.9rem;
  line-height: 1.6;
}
.site-index-date {
  display: block;
  margin-top: 0.4rem;
  color: var(--color-text-faint);
  font-size: 0.74rem;
  letter-spacing: 0.02em;
}
.site-index-empty {
  margin-top: 3rem;
  padding: 2rem;
  border: 1px dashed var(--color-border-strong);
  border-radius: 12px;
  color: var(--color-text-muted);
  text-align: center;
}
@media (max-width: 640px) {
  .site-index { padding: 36px 20px 56px; }
}
`;
