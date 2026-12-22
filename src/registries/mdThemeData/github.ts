import { mdTokens } from './mdTokens';

const GITHUB_TOKENS = mdTokens({
  text: '#1F2328',
  heading: '#1F2328',
  muted: '#656D76',
  faint: '#8C959F',
  accent: '#0969DA',
  'accent-strong': '#0550AE',
  surface: '#F6F8FA',
  'surface-subtle': '#F6F8FA',
  border: '#D0D7DE',
  'border-strong': '#AFB8C1',
  'code-bg': 'rgba(175, 184, 193, 0.22)',
  'code-text': '#1F2328',
  'code-block-bg': '#F6F8FA',
  'code-block-border': '#D0D7DE',
  'quote-bg': 'transparent',
  'quote-border': '#D0D7DE',
  'table-header-bg': '#F6F8FA',
  'table-stripe-bg': 'rgba(175, 184, 193, 0.08)',
  'mark-bg': '#FFF8C5',
  'mark-text': '#4D2D00',
  'kbd-bg': '#F6F8FA',
  'kbd-border': '#D0D7DE',
  info: '#0969DA',
  'info-soft': '#DDF4FF',
  warning: '#9A6700',
  'warning-soft': '#FFF8C5',
  danger: '#CF222E',
  'danger-soft': '#FFEBE9',
  success: '#1A7F37',
  'success-soft': '#DAFBE1',
});

const GITHUB_DARK_TOKENS = mdTokens({
  text: '#E6EDF3',
  heading: '#E6EDF3',
  muted: '#8B949E',
  faint: '#6E7681',
  accent: '#58A6FF',
  'accent-strong': '#79C0FF',
  surface: '#161B22',
  'surface-subtle': '#161B22',
  border: '#30363D',
  'border-strong': '#484F58',
  'code-bg': 'rgba(110, 118, 129, 0.4)',
  'code-text': '#E6EDF3',
  'code-block-bg': '#161B22',
  'code-block-border': '#30363D',
  'quote-bg': 'transparent',
  'quote-border': '#30363D',
  'table-header-bg': '#161B22',
  'table-stripe-bg': 'rgba(110, 118, 129, 0.1)',
  'mark-bg': '#3B2300',
  'mark-text': '#F8E3A1',
  'kbd-bg': '#161B22',
  'kbd-border': '#30363D',
  info: '#58A6FF',
  'info-soft': '#0C2D6B',
  warning: '#D29922',
  'warning-soft': '#3B2300',
  danger: '#F85149',
  'danger-soft': '#3B1219',
  success: '#3FB950',
  'success-soft': '#0F5323',
});

export const GITHUB_THEME_CSS = `/* GitHub Markdown 工程规范 */
#write {
${GITHUB_TOKENS}
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans SC", Helvetica, Arial, sans-serif;
  font-size: 15px;
  line-height: 1.7;
  color: #1F2328;
}
.dark #write {
${GITHUB_DARK_TOKENS}
  color: #E6EDF3;
}
#write h1, #write h2 {
  font-weight: 600;
  padding-bottom: 0.3em;
  border-bottom: 1px solid #D0D7DE;
  margin-top: 1.4em;
  margin-bottom: 0.7em;
}
.dark #write h1, .dark #write h2 {
  border-bottom-color: #30363D;
}
#write h1 { font-size: 1.9em; margin-top: 0.2em; }
#write h2 { font-size: 1.42em; }
#write h3 { font-size: 1.18em; font-weight: 600; margin-top: 1.25em; }
#write a {
  color: #0969DA;
  text-decoration: none;
}
#write a:hover { text-decoration: underline; }
.dark #write a { color: #58A6FF; }
#write blockquote {
  padding: 0 1em;
  color: #656D76;
  border-left: 0.25em solid #D0D7DE;
  margin: 1em 0;
}
.dark #write blockquote {
  color: #8B949E;
  border-left-color: #30363D;
}
#write code {
  background: rgba(175, 184, 193, 0.22);
  padding: 0.18em 0.4em;
  border-radius: 6px;
  font-size: 85%;
  color: inherit;
}
#write pre {
  background: #F6F8FA;
  border: 1px solid #D0D7DE;
  border-radius: 6px;
  padding: 1rem;
}
.dark #write pre {
  background: #161B22;
  border-color: #30363D;
}
#write pre code { background: transparent; padding: 0; font-size: 13px; }
#write th {
  background: #F6F8FA;
  font-weight: 600;
}
.dark #write th { background: #161B22; }
#write tr:nth-child(2n) { background: rgba(175, 184, 193, 0.08); }`;
