import type { ComponentType } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import type { PreferenceAxis } from '../../../appearance';
import type { ThemeMode } from '../../../hooks/usePrefs';

export interface AppearancePreferenceOption {
  id: string;
  label: string;
  hint: string;
  /** Concrete outcome of selecting this option, shown under the row title. */
  effect: string;
}

export interface AppearancePreferenceAxis {
  key: PreferenceAxis;
  label: string;
  options: AppearancePreferenceOption[];
}

export const MODE_OPTIONS: {
  id: ThemeMode;
  label: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { id: 'system', label: '跟随系统', icon: Monitor },
  { id: 'light', label: '浅色', icon: Sun },
  { id: 'dark', label: '深色', icon: Moon },
];

export const APPEARANCE_PREFERENCE_AXES: AppearancePreferenceAxis[] = [
  {
    key: 'type',
    label: '字体气质',
    options: [
      {
        id: 'editorial',
        label: '编辑衬线',
        hint: 'Newsreader 标题 · 衬线阅读',
        effect:
          'Newsreader 衬线标题与正文，标题更轻、字距更紧；工具栏字体不变。',
      },
      {
        id: 'workbench',
        label: '工作台',
        hint: 'Fraunces 标题 · 界面正文',
        effect:
          'Fraunces 标题配无衬线正文，层级更利落；工具栏字体不变。',
      },
    ],
  },
  {
    key: 'density',
    label: '信息密度',
    options: [
      {
        id: 'comfortable',
        label: '舒适',
        hint: '间距与行高更松，适合长文写作与阅读。',
        effect: '控件更高、间距与行高更松，适合长文写作与阅读。',
      },
      {
        id: 'compact',
        label: '紧凑',
        hint: '间距与控件更紧，一屏容纳更多内容。',
        effect: '控件更矮、间距收紧，一屏能显示更多条目。',
      },
    ],
  },
  {
    key: 'chrome',
    label: '控件形态',
    options: [
      {
        id: 'editorial',
        label: '编辑线框',
        hint: '下划线 / 发丝线',
        effect:
          '输入框、筛选与标签改用下划线和细线分段，减少填充控件。',
      },
      {
        id: 'workbench',
        label: '盒状控件',
        hint: '圆角 / 填充',
        effect: '输入框、筛选与按钮使用圆角边框和浅填充。',
      },
    ],
  },
  {
    key: 'layout',
    label: '页面布局',
    options: [
      {
        id: 'editorial',
        label: '编辑流',
        hint: '双栏 / 细线',
        effect:
          '笔记默认使用列表视图，细线与编号分栏；手动选择的视图模式仍优先。',
      },
      {
        id: 'workbench',
        label: '工作台',
        hint: '卡片 / masonry',
        effect:
          '笔记默认使用卡片视图，入口以网格与卡片分块；手动选择的视图模式仍优先。',
      },
    ],
  },
  {
    key: 'elevation',
    label: '材质',
    options: [
      {
        id: 'inset',
        label: '内高光',
        hint: '纸面压印',
        effect: '卡片像纸面压印：只有轻微内高光，不投外阴影。',
      },
      {
        id: 'drop',
        label: '投影',
        hint: '浮起卡片',
        effect: '卡片与面板轻轻浮起，带柔和投影。',
      },
    ],
  },
  {
    key: 'shape',
    label: '圆角',
    options: [
      {
        id: 'sharp',
        label: '锐利',
        hint: '小圆角',
        effect: '小圆角，控件与卡片边角更利落。',
      },
      {
        id: 'soft',
        label: '柔和',
        hint: '中等圆角',
        effect: '中等圆角，在亲和与秩序之间取得平衡。',
      },
      {
        id: 'round',
        label: '圆润',
        hint: '大圆角',
        effect: '大圆角，容器、按钮与输入框更圆润。',
      },
    ],
  },
];
