import type { ExtensionType } from '../../contracts/common';
import type { ExtensionCatalogEntry } from '../../catalog/types';

export interface CatalogDetailDialogProps {
  entry: ExtensionCatalogEntry;
  installed: boolean;
  sameTypeCount: number;
  onClose: () => void;
  onInstall: (entry: ExtensionCatalogEntry) => void;
  onOpenUsage: (type: ExtensionType) => void;
}

export const CATALOG_TYPE_USAGE: Record<ExtensionType, string> = {
  appearance: '安装后到「外观」中替换同类维度值。',
  content: '安装后在编辑器输入 /，使用模板或 directive。',
  view: '安装后在笔记页顶部「扩展视图」中使用。',
  ai: '安装后在已保存笔记右上角「AI 写作动作」中使用。',
};
