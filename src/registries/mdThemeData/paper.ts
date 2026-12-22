import { mdTokens } from './mdTokens';

const PAPER_TOKENS = mdTokens({
  text: '#1F1D1A',
  heading: '#181613',
  muted: '#5C564E',
  faint: '#8A8378',
  accent: '#047857',
  'accent-strong': '#065F46',
  surface: '#F6F3EC',
  'surface-subtle': '#EFECE6',
  border: '#E7E2D9',
  'border-strong': '#D6CFC3',
  'code-bg': '#EFECE6',
  'code-text': '#9A3412',
  'code-block-bg': '#F6F3EC',
  'code-block-border': '#E7E2D9',
  'quote-bg': 'rgba(243, 239, 232, 0.55)',
  'quote-border': '#D6CFC3',
  'table-header-bg': '#F6F3EC',
  'table-stripe-bg': 'rgba(175, 184, 193, 0.06)',
  'mark-bg': '#FEF3C7',
  'mark-text': '#78350F',
  'kbd-bg': '#F6F3EC',
  'kbd-border': '#D6CFC3',
  info: '#3A5F8A',
  'info-soft': '#E7EDF5',
  warning: '#B9822C',
  'warning-soft': '#F4EBDD',
  danger: '#B5443A',
  'danger-soft': '#F6E5E2',
  success: '#047857',
  'success-soft': '#E1EBE4',
});

const PAPER_DARK_TOKENS = mdTokens({
  text: '#EAE5DC',
  heading: '#F5F2EC',
  muted: '#A8A095',
  faint: '#7D766B',
  accent: '#34D399',
  'accent-strong': '#6EE7B7',
  surface: '#1A1815',
  'surface-subtle': '#2A2621',
  border: '#2E2A24',
  'border-strong': '#4A443B',
  'code-bg': '#2A2621',
  'code-text': '#FDBA74',
  'code-block-bg': '#1A1815',
  'code-block-border': '#2E2A24',
  'quote-bg': 'rgba(36, 33, 29, 0.65)',
  'quote-border': '#4A443B',
  'table-header-bg': '#1A1815',
  'table-stripe-bg': 'rgba(175, 184, 193, 0.06)',
  'mark-bg': '#3A2E12',
  'mark-text': '#FDE68A',
  'kbd-bg': '#2A2621',
  'kbd-border': '#4A443B',
  info: '#8FB4E0',
  'info-soft': '#1B2A3A',
  warning: '#DFB15B',
  'warning-soft': '#352B1B',
  danger: '#F0A39B',
  'danger-soft': '#35201E',
  success: '#34D399',
  'success-soft': '#20342A',
});

export const PAPER_THEME_CSS = `/* FolioBranch — 温润纸感 (Paper Editorial) · Typora #write 兼容 */
#write {
${PAPER_TOKENS}
  font-family: var(--font-sans);
  font-size: 15.5px;
  line-height: 1.82;
  color: #1F1D1A;
}
.dark #write {
${PAPER_DARK_TOKENS}
  color: #EAE5DC;
}
#write h1 {
  font-size: 1.85rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  line-height: 1.3;
  margin: 0.4em 0 0.7em;
  color: #181613;
}
.dark #write h1 { color: #F5F2EC; }
#write h2 {
  font-size: 1.38rem;
  font-weight: 650;
  letter-spacing: -0.02em;
  margin: 1.55em 0 0.6em;
  padding-bottom: 0.25em;
  border-bottom: 1px solid #E7E2D9;
  color: #1F1D1A;
}
.dark #write h2 { border-bottom-color: #2E2A24; color: #F2EFE9; }
#write h3 {
  font-size: 1.12rem;
  font-weight: 600;
  margin: 1.3em 0 0.45em;
  color: #2B2823;
}
.dark #write h3 { color: #E8E3D9; }
#write a {
  color: #047857;
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-color: rgba(4, 120, 87, 0.35);
}
.dark #write a {
  color: #34D399;
  text-decoration-color: rgba(52, 211, 153, 0.35);
}
#write blockquote {
  border-left: 3px solid #D6CFC3;
  padding: 0.25rem 1rem;
  margin: 1.1em 0;
  color: #5C564E;
  background: rgba(243, 239, 232, 0.55);
  border-radius: 0 6px 6px 0;
}
.dark #write blockquote {
  border-left-color: #4A443B;
  color: #A8A095;
  background: rgba(36, 33, 29, 0.65);
}
#write code {
  background: #EFECE6;
  color: #9A3412;
  padding: 0.14em 0.38em;
  border-radius: 4px;
  font-size: 0.87em;
}
.dark #write code {
  background: #2A2621;
  color: #FDBA74;
}
#write pre {
  background: #F6F3EC;
  border: 1px solid #E7E2D9;
  border-radius: 8px;
  padding: 0.9rem 1.05rem;
}
.dark #write pre {
  background: #1A1815;
  border-color: #2E2A24;
}
#write pre code {
  background: transparent;
  color: inherit;
  padding: 0;
}`;
