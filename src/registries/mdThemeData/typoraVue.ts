import { mdTokens } from './mdTokens';

const TYPORA_VUE_TOKENS = mdTokens({
  text: '#34495E',
  heading: '#2C3E50',
  muted: '#4E6478',
  faint: '#7A8FA3',
  accent: '#42B983',
  'accent-strong': '#2E8B63',
  surface: '#F7FAF8',
  'surface-subtle': '#F3FAF6',
  border: '#D9EDE3',
  'border-strong': '#BFE8D4',
  'code-bg': '#F3FAF6',
  'code-text': '#2E8B63',
  'code-block-bg': '#F7FAF8',
  'code-block-border': '#D9EDE3',
  'quote-bg': 'rgba(66, 185, 131, 0.08)',
  'quote-border': '#42B983',
  'table-header-bg': 'rgba(66, 185, 131, 0.12)',
  'table-stripe-bg': 'rgba(66, 185, 131, 0.04)',
  'mark-bg': '#DCFCE7',
  'mark-text': '#166534',
  'kbd-bg': '#F7FAF8',
  'kbd-border': '#BFE8D4',
  info: '#2E8B63',
  'info-soft': '#E8F8EF',
  warning: '#B45309',
  'warning-soft': '#FEF3C7',
  danger: '#B91C1C',
  'danger-soft': '#FEE2E2',
  success: '#2E8B63',
  'success-soft': '#DCFCE7',
});

const TYPORA_VUE_DARK_TOKENS = mdTokens({
  text: '#DCE5EE',
  heading: '#F0F6FC',
  muted: '#B4C8D8',
  faint: '#7F97A8',
  accent: '#6EE7B7',
  'accent-strong': '#A7F3D0',
  surface: '#141F1A',
  'surface-subtle': '#1A2A22',
  border: '#22382E',
  'border-strong': '#355247',
  'code-bg': 'rgba(66, 185, 131, 0.15)',
  'code-text': '#6EE7B7',
  'code-block-bg': '#141F1A',
  'code-block-border': '#22382E',
  'quote-bg': 'rgba(66, 185, 131, 0.12)',
  'quote-border': '#42B983',
  'table-header-bg': 'rgba(66, 185, 131, 0.18)',
  'table-stripe-bg': 'rgba(66, 185, 131, 0.06)',
  'mark-bg': '#14532D',
  'mark-text': '#BBF7D0',
  'kbd-bg': '#1A2A22',
  'kbd-border': '#355247',
  info: '#6EE7B7',
  'info-soft': '#123227',
  warning: '#FBBF24',
  'warning-soft': '#3A2A0A',
  danger: '#FCA5A5',
  'danger-soft': '#3A1515',
  success: '#6EE7B7',
  'success-soft': '#14532D',
});

export const TYPORA_VUE_THEME_CSS = `/* Typora Vue 经典绿 (社区热门风格) */
#write {
${TYPORA_VUE_TOKENS}
  font-family: "Plus Jakarta Sans", "Noto Sans SC", -apple-system, sans-serif;
  font-size: 15.5px;
  line-height: 1.75;
  color: #34495E;
}
.dark #write {
${TYPORA_VUE_DARK_TOKENS}
  color: #DCE5EE;
}
#write h1, #write h2, #write h3, #write h4 {
  color: #2C3E50;
  font-weight: 650;
}
.dark #write h1, .dark #write h2, .dark #write h3, .dark #write h4 {
  color: #F0F6FC;
}
#write h1 {
  font-size: 1.95rem;
  margin: 0.2em 0 0.8em;
}
#write h2 {
  font-size: 1.45rem;
  margin: 1.6em 0 0.7em;
  padding-bottom: 0.28em;
  border-bottom: 2px solid #42B983;
}
#write h3 {
  font-size: 1.15rem;
  margin: 1.3em 0 0.5em;
  padding-left: 0.65em;
  border-left: 4px solid #42B983;
}
#write a {
  color: #42B983;
  font-weight: 500;
  text-decoration: none;
  border-bottom: 1px solid rgba(66, 185, 131, 0.45);
}
#write blockquote {
  border-left: 4px solid #42B983;
  padding: 0.55rem 1rem;
  margin: 1.2em 0;
  background: rgba(66, 185, 131, 0.08);
  color: #4E6478;
  border-radius: 0 6px 6px 0;
}
.dark #write blockquote {
  background: rgba(66, 185, 131, 0.12);
  color: #B4C8D8;
}
#write code {
  background: #F3FAF6;
  color: #2E8B63;
  padding: 0.15em 0.42em;
  border-radius: 4px;
  font-size: 0.88em;
}
.dark #write code {
  background: rgba(66, 185, 131, 0.15);
  color: #6EE7B7;
}
#write pre {
  background: #F7FAF8;
  border: 1px solid #D9EDE3;
  border-radius: 8px;
  padding: 0.95rem 1.1rem;
}
.dark #write pre {
  background: #141F1A;
  border-color: #22382E;
}
#write pre code { background: transparent; color: inherit; padding: 0; }
#write th {
  background: rgba(66, 185, 131, 0.12);
  color: #1F5B41;
}
.dark #write th {
  background: rgba(66, 185, 131, 0.18);
  color: #A7F3D0;
}`;
