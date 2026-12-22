import type { ContentExtension } from '../../contracts/content';
import { BUILTIN_RECIPE_TEMPLATES } from './builtinRecipeTemplates';
import { BUILTIN_STARTER_TEMPLATES } from './builtinStarterTemplates';

export const BUILTIN_CONTENT_EXTENSIONS: readonly ContentExtension[] = [
  {
    id: 'com.foliobranch.content.starter',
    type: 'content',
    name: 'FolioBranch 内容模板',
    version: '1.0.0',
    apiVersion: 1,
    description: '会议纪要、周报、读书笔记与项目复盘模板。',
    capabilities: ['template'],
    permissions: [],
    preview: {
      label: '内置内容模板',
      description: '四类常用写作模板，可从编辑器 / 菜单直接插入。',
    },
    templates: [...BUILTIN_STARTER_TEMPLATES, ...BUILTIN_RECIPE_TEMPLATES],
  },
];
