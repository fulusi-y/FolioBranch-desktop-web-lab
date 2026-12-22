import { mdTokens } from './mdTokens';

const NEWSPRINT_TOKENS = mdTokens({
  text: '#2C2620',
  heading: '#1C1712',
  muted: '#5C4E3C',
  faint: '#8C7B63',
  accent: '#8C3B1A',
  'accent-strong': '#6E2E14',
  surface: '#EFE7D8',
  'surface-subtle': '#F7F2E8',
  border: '#DFD2B8',
  'border-strong': '#C9BC9E',
  'code-bg': 'rgba(139, 108, 66, 0.12)',
  'code-text': '#6E3317',
  'code-block-bg': '#EFE7D8',
  'code-block-border': '#DFD2B8',
  'quote-bg': 'transparent',
  'quote-border': '#B59E7A',
  'table-header-bg': '#EFE7D8',
  'table-stripe-bg': 'rgba(139, 108, 66, 0.06)',
  'mark-bg': '#FDE68A',
  'mark-text': '#5C3A0A',
  'kbd-bg': '#EFE7D8',
  'kbd-border': '#C9BC9E',
  info: '#6B5B44',
  'info-soft': '#EFE7D8',
  warning: '#A66B1F',
  'warning-soft': '#F4E7CF',
  danger: '#9C3B1E',
  'danger-soft': '#F2DED3',
  success: '#5F6B3A',
  'success-soft': '#E7E9D8',
});

const NEWSPRINT_DARK_TOKENS = mdTokens({
  text: '#E7DEC9',
  heading: '#F5EEDB',
  muted: '#C2B299',
  faint: '#9A8A72',
  accent: '#E29B72',
  'accent-strong': '#F2B894',
  surface: '#171410',
  'surface-subtle': '#1F1B16',
  border: '#332C24',
  'border-strong': '#4D4335',
  'code-bg': 'rgba(214, 184, 138, 0.14)',
  'code-text': '#E7B28A',
  'code-block-bg': '#171410',
  'code-block-border': '#332C24',
  'quote-bg': 'transparent',
  'quote-border': '#6B5B44',
  'table-header-bg': '#1F1B16',
  'table-stripe-bg': 'rgba(214, 184, 138, 0.06)',
  'mark-bg': '#4A3410',
  'mark-text': '#FDE68A',
  'kbd-bg': '#1F1B16',
  'kbd-border': '#4D4335',
  info: '#C2B299',
  'info-soft': '#2A241D',
  warning: '#E0B15E',
  'warning-soft': '#352B1B',
  danger: '#E29B72',
  'danger-soft': '#35201E',
  success: '#B8C48A',
  'success-soft': '#262A1C',
});

export const NEWSPRINT_THEME_CSS = `/* Typora Newsprint 报刊衬线 */
#write {
${NEWSPRINT_TOKENS}
  font-family: var(--font-serif);
  font-size: 16.5px;
  line-height: 1.92;
  letter-spacing: 0.012em;
  color: #2C2620;
  background-color: #F7F2E8;
  padding: 1.75rem 2.1rem;
  border-radius: 10px;
  border: 1px solid #E5DAC6;
}
.dark #write {
${NEWSPRINT_DARK_TOKENS}
  color: #E7DEC9;
  background-color: #1F1B16;
  border-color: #332C24;
}
#write h1 {
  font-family: var(--font-serif);
  font-size: 2rem;
  font-weight: 700;
  text-align: center;
  padding-bottom: 0.55em;
  margin: 0.2em 0 1.1em;
  border-bottom: 2px double #C9BC9E;
  color: #1C1712;
}
.dark #write h1 {
  color: #F5EEDB;
  border-bottom-color: #4D4335;
}
#write h2 {
  font-family: var(--font-serif);
  font-size: 1.42rem;
  font-weight: 600;
  margin: 1.75em 0 0.65em;
  color: #231D16;
}
.dark #write h2 { color: #F0E6CE; }
#write h3 {
  font-family: var(--font-serif);
  font-size: 1.15rem;
  font-style: italic;
  margin: 1.4em 0 0.5em;
}
#write a {
  color: #8C3B1A;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.dark #write a { color: #E29B72; }
#write blockquote {
  border-left: 2px solid #B59E7A;
  padding: 0.2rem 1.15rem;
  margin: 1.3em 0.5rem;
  font-style: italic;
  color: #5C4E3C;
}
.dark #write blockquote {
  border-left-color: #6B5B44;
  color: #C2B299;
}
#write hr {
  border: 0;
  text-align: center;
  margin: 2.2rem auto;
  height: auto;
  background: transparent;
}
#write hr::before {
  content: "§   ·   §";
  color: #9C8B72;
  letter-spacing: 0.35em;
  font-size: 0.85em;
}
#write code {
  background: rgba(139, 108, 66, 0.12);
  color: #6E3317;
  padding: 0.12em 0.36em;
  border-radius: 4px;
  font-size: 0.85em;
}
.dark #write code {
  background: rgba(214, 184, 138, 0.14);
  color: #E7B28A;
}
#write pre {
  background: #EFE7D8;
  border: 1px solid #DFD2B8;
  border-radius: 6px;
  padding: 0.9rem 1.05rem;
}
.dark #write pre {
  background: #171410;
  border-color: #332C24;
}
#write pre code { background: transparent; color: inherit; padding: 0; }`;
