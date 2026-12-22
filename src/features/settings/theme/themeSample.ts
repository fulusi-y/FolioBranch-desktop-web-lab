export const INITIAL_THEME_SAMPLE = `# 排版主题实时预览

好的排版让注意力回到文字本身。这份样张用于检查当前主题在标题层级、正文节奏、引用、列表、表格、代码与扩展块上的表现。

## 阅读的节奏

> 克制不是少做，而是让每个元素都有理由。标题、段落与留白应当共同建立清晰的阅读顺序。

- [x] 检查标题层级与段落间距
- [x] 检查引用、列表与表格样式
- [ ] 切换上方主题，对比阅读差异

| 元素 | 关注点 | 建议 |
| --- | --- | --- |
| 标题 | 字号、字重与间距 | 层级清晰，不喧宾夺主 |
| 正文 | 行高、行宽与对比度 | 长文阅读不疲劳 |
| 引用 | 左侧边线与背景 | 与正文有区分但不过度 |

\`\`\`ts
type ThemeRole = 'paper' | 'github' | 'vue' | 'newsprint' | 'lapis';

export function describeTheme(role: ThemeRole) {
  return \`Reading with \${role}\`;
}
\`\`\`

:::callout{type="info" title="扩展块同样继承主题"}
除了标准 Markdown 元素，提示块、卡片、进度条、公式、折叠块与脚注也会随主题一起变化。
:::

::progress{label="主题覆盖检查" value="100"}

::::cards
:::card{icon="file" title="编辑与阅读" subtitle="同一套样式"}
文档模式与只读预览共享同一份排版规则。
:::
:::card{icon="database" title="结构与扩展" subtitle="纯 Markdown"}
标准语法与扩展块在同一主题下保持一致。
:::
::::

行内公式 $E = mc^2$，块级公式：

$$
\\int_0^1 x^2 dx = \\frac{1}{3}
$$

:::details{title="展开查看折叠块与脚注"}
折叠块与脚注同样使用当前主题的字体、颜色与间距。[^1]
:::

[^1]: 脚注会继承正文主题排版。
`;
