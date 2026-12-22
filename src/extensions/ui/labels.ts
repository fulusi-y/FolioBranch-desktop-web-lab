import type { ExtensionType } from '../contracts/common';
import type { ExtensionSource } from '../host/types';

export const EXTENSION_TYPE_LABELS: Record<ExtensionType, string> = {
  appearance: '外观',
  content: '内容',
  view: '视图',
  ai: 'AI',
};

export const EXTENSION_TYPE_HINTS: Record<ExtensionType, string> = {
  appearance: '颜色、字体、密度、控件、布局、材质与圆角。',
  content: 'Markdown 指令、模板、自定义块与声明式渲染器。',
  view: '看板、表格、日历、图谱与仪表盘。',
  ai: '模型、动作、工具与 Agent。',
};

export const EXTENSION_SOURCE_LABELS: Record<ExtensionSource, string> = {
  builtin: '内置扩展',
  local: '已安装',
  marketplace: '目录安装',
};
