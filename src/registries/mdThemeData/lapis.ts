import { mdTokens } from './mdTokens';

const LAPIS_TOKENS = mdTokens({
  text: '#2B3340',
  heading: '#3A5BA0',
  muted: '#455269',
  faint: '#7A879B',
  accent: '#3A5BA0',
  'accent-strong': '#2F4B87',
  surface: '#F4F7FC',
  'surface-subtle': '#EDF2FA',
  border: '#D8E2F2',
  'border-strong': '#C9D8EE',
  'code-bg': '#EDF2FA',
  'code-text': '#2F5496',
  'code-block-bg': '#F4F7FC',
  'code-block-border': '#D8E2F2',
  'quote-bg': 'rgba(72, 112, 172, 0.07)',
  'quote-border': '#4870AC',
  'table-header-bg': '#EDF2FA',
  'table-stripe-bg': 'rgba(72, 112, 172, 0.04)',
  'mark-bg': '#DBEAFE',
  'mark-text': '#1E3A8A',
  'kbd-bg': '#EDF2FA',
  'kbd-border': '#C9D8EE',
  info: '#3A5BA0',
  'info-soft': '#E7EDF5',
  warning: '#B9822C',
  'warning-soft': '#F4EBDD',
  danger: '#B5443A',
  'danger-soft': '#F6E5E2',
  success: '#2E8B63',
  'success-soft': '#E8F8EF',
});

const LAPIS_DARK_TOKENS = mdTokens({
  text: '#DDE4F0',
  heading: '#8AB4F8',
  muted: '#BCC9DE',
  faint: '#8697B0',
  accent: '#8AB4F8',
  'accent-strong': '#B4D0FF',
  surface: '#141923',
  'surface-subtle': '#1C2638',
  border: '#273247',
  'border-strong': '#36568A',
  'code-bg': 'rgba(138, 180, 248, 0.15)',
  'code-text': '#9BC0FA',
  'code-block-bg': '#141923',
  'code-block-border': '#273247',
  'quote-bg': 'rgba(138, 180, 248, 0.1)',
  'quote-border': '#4870AC',
  'table-header-bg': '#1C2638',
  'table-stripe-bg': 'rgba(138, 180, 248, 0.06)',
  'mark-bg': '#1E3A8A',
  'mark-text': '#DBEAFE',
  'kbd-bg': '#1C2638',
  'kbd-border': '#36568A',
  info: '#8AB4F8',
  'info-soft': '#1C2638',
  warning: '#DFB15B',
  'warning-soft': '#352B1B',
  danger: '#F0A39B',
  'danger-soft': '#35201E',
  success: '#6EE7B7',
  'success-soft': '#123227',
});

export const LAPIS_THEME_CSS = `/* Typora Lapis 靛蓝技术刊 (中文排版优化) */
#write {
${LAPIS_TOKENS}
  font-family: var(--font-sans);
  font-size: 15.5px;
  line-height: 1.82;
  color: #2B3340;
}
.dark #write {
${LAPIS_DARK_TOKENS}
  color: #DDE4F0;
}
#write h1 {
  font-size: 1.9rem;
  font-weight: 700;
  color: #3A5BA0;
  margin: 0.25em 0 0.85em;
  letter-spacing: -0.02em;
}
.dark #write h1 { color: #8AB4F8; }
#write h2 {
  display: inline-block;
  font-size: 1.28rem;
  font-weight: 650;
  color: #FFFFFF;
  background: #4870AC;
  padding: 0.18em 0.72em;
  border-radius: 5px;
  margin: 1.65em 0 0.75em;
}
.dark #write h2 {
  background: #36568A;
  color: #EEF4FF;
}
#write h3 {
  font-size: 1.12rem;
  font-weight: 650;
  color: #3A5BA0;
  margin: 1.35em 0 0.5em;
  padding-bottom: 0.2em;
  border-bottom: 1px dashed rgba(72, 112, 172, 0.35);
}
.dark #write h3 { color: #93B8F8; }
#write a {
  color: #3A5BA0;
  text-decoration: none;
  border-bottom: 1px solid rgba(58, 91, 160, 0.45);
}
.dark #write a { color: #8AB4F8; }
#write strong { color: #2B4B8C; }
.dark #write strong { color: #B4D0FF; }
#write blockquote {
  border-left: 4px solid #4870AC;
  background: rgba(72, 112, 172, 0.07);
  padding: 0.55rem 1rem;
  margin: 1.15em 0;
  border-radius: 0 6px 6px 0;
  color: #455269;
}
.dark #write blockquote {
  background: rgba(138, 180, 248, 0.1);
  color: #BCC9DE;
}
#write code {
  background: #EDF2FA;
  color: #2F5496;
  padding: 0.14em 0.4em;
  border-radius: 4px;
  font-size: 0.87em;
}
.dark #write code {
  background: rgba(138, 180, 248, 0.15);
  color: #9BC0FA;
}
#write pre {
  background: #F4F7FC;
  border: 1px solid #D8E2F2;
  border-radius: 8px;
  padding: 0.95rem 1.05rem;
}
.dark #write pre {
  background: #141923;
  border-color: #273247;
}
#write pre code { background: transparent; color: inherit; padding: 0; }
#write th {
  background: #EDF2FA;
  color: #2F5496;
}
.dark #write th {
  background: #1C2638;
  color: #B4D0FF;
}`;
