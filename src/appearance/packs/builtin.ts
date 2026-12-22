import type { AppearanceDimension } from '../contracts/tokens';
import type { AppearancePack, PresetValues } from '../contracts/packs';

interface DimensionPackSpec {
  dimension: keyof PresetValues;
  value: string;
  name: string;
  description: string;
}

const SPECS: DimensionPackSpec[] = [
  {
    dimension: 'color',
    value: 'folio',
    name: 'Folio 配色',
    description: '奶油宣纸、棉白与深苔墨绿。',
  },
  {
    dimension: 'color',
    value: 'paper',
    name: 'Paper 配色',
    description: '鼠尾草雾绿、清白与深海松石。',
  },
  {
    dimension: 'color',
    value: 'studio',
    name: 'Studio 配色',
    description: '冷雾灰、纯白与钴靛蓝。',
  },
  {
    dimension: 'color',
    value: 'ink',
    name: 'Ink 配色',
    description: '纯粹雪白、炭墨黑与朱红印章。',
  },
  {
    dimension: 'color',
    value: 'rosegold',
    name: 'Rose Gold 配色',
    description: '香槟暖沙、珍珠白与玫瑰金铜。',
  },
  {
    dimension: 'color',
    value: 'blush',
    name: 'Blush 配色',
    description: '初樱粉雾、雪白与干枯玫瑰粉。',
  },
  {
    dimension: 'type',
    value: 'editorial',
    name: '编辑衬线',
    description: 'Newsreader 标题与衬线阅读。',
  },
  {
    dimension: 'type',
    value: 'workbench',
    name: '工作台',
    description: 'Fraunces 标题 · 界面正文',
  },
  {
    dimension: 'density',
    value: 'comfortable',
    name: '舒适',
    description: '更松的间距与行高',
  },
  {
    dimension: 'density',
    value: 'compact',
    name: '紧凑',
    description: '一屏容纳更多内容',
  },
  {
    dimension: 'chrome',
    value: 'editorial',
    name: '编辑线框',
    description: '下划线 / 发丝线',
  },
  {
    dimension: 'chrome',
    value: 'workbench',
    name: '盒状控件',
    description: '圆角 / 填充',
  },
  {
    dimension: 'layout',
    value: 'editorial',
    name: '编辑流',
    description: '双栏 / 细线',
  },
  {
    dimension: 'layout',
    value: 'workbench',
    name: '工作台',
    description: '卡片 / masonry',
  },
  {
    dimension: 'elevation',
    value: 'inset',
    name: '内高光',
    description: '纸面压印',
  },
  {
    dimension: 'elevation',
    value: 'drop',
    name: '投影',
    description: '浮起卡片',
  },
  {
    dimension: 'shape',
    value: 'sharp',
    name: '锐利',
    description: '小圆角',
  },
  {
    dimension: 'shape',
    value: 'soft',
    name: '柔和',
    description: '中等圆角',
  },
  {
    dimension: 'shape',
    value: 'round',
    name: '圆润',
    description: '大圆角',
  },
];

export const BUILTIN_APPEARANCE_PACKS: readonly AppearancePack[] = SPECS.map(
  (spec) => ({
    id: `${spec.dimension}-${spec.value}`,
    name: spec.name,
    version: '1.0.0',
    apiVersion: 1,
    capabilities: [spec.dimension as AppearanceDimension],
    values: { [spec.dimension]: spec.value } as Partial<PresetValues>,
    preview: {
      label: spec.name,
      description: spec.description,
      swatches: [],
    },
  }),
);
