export const EXTENSION_PERMISSIONS = [
  'notes:read',
  'notes:write',
  'workspace:read',
  'workspace:write',
  'files:read',
  'files:write',
  'network',
  'ai:model',
  'ui:panel',
  'ui:command',
  'clipboard',
] as const;

export type ExtensionPermission = (typeof EXTENSION_PERMISSIONS)[number];

export const PERMISSION_DESCRIPTIONS: Record<ExtensionPermission, string> = {
  'notes:read': '读取笔记内容与元数据',
  'notes:write': '写入笔记；必须经 host 和用户确认',
  'workspace:read': '读取文件夹、标签和工作区统计',
  'workspace:write': '修改文件夹、标签或工作区结构',
  'files:read': '读取本地文件或附件',
  'files:write': '写入本地文件或附件',
  network: '访问网络；安装时会显示目标用途',
  'ai:model': '调用 AI 模型',
  'ui:panel': '在受控侧栏或面板槽中渲染',
  'ui:command': '注册命令或命令面板项',
  clipboard: '读取或写入剪贴板',
};

export function isExtensionPermission(
  value: unknown,
): value is ExtensionPermission {
  return (
    typeof value === 'string' &&
    (EXTENSION_PERMISSIONS as readonly string[]).includes(value)
  );
}
