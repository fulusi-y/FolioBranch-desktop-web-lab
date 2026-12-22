export interface MdThemeDefinition {
  id: string;
  name: string;
  englishName: string;
  hint: string;
  official: boolean;
  /** Semantic class added alongside `.gk-markdown` */
  className: string;
  /** Real Typora-style CSS stylesheet rules (using `#write` or `.gk-markdown` selectors) */
  cssText: string;
  /** Preview swatch palette for Settings cards */
  swatch: {
    bg: string;
    surface: string;
    accent: string;
    text: string;
    border: string;
  };
}
