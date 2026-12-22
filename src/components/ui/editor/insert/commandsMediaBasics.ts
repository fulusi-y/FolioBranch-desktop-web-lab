import { Images, ImagePlus, Minus, Table as TableIcon } from 'lucide-react';
import {
  assetDisplayName,
  insertGallery,
  insertImageReference,
  insertImportedAsset,
} from '../../../../lib/mediaInsertion';
import { isTauriRuntime } from '../../../../lib/runtimeEngine';
import { openMediaLibrary } from '../../../../features/media/mediaLibrary';
import { promptAssetUrl } from './helpers';
import type { InsertCommand } from './types';

export const mediaBasicCommands: InsertCommand[] = [
  {
    id: 'image',
    group: '媒体与表格',
    label: '图片',
    desc: '单张图示，可加图注',
    keywords: ['image', 'picture', 'photo', '图片', '照片', '资源'],
    icon: ImagePlus,
    weight: 100,
    action: (ed) => {
      if (!isTauriRuntime()) {
        const url = promptAssetUrl('图片');
        if (!url) return;
        insertImageReference(ed, url, url);
        return;
      }
      openMediaLibrary(ed, {
        mode: 'insert',
        onPick: (asset) => insertImportedAsset(ed, asset),
      });
    },
  },  {
    id: 'table',
    group: '媒体与表格',
    label: '表格',
    desc: '插入 3×3 表格',
    keywords: ['table', 'grid', '表格', '矩阵'],
    icon: TableIcon,
    weight: 90,
    action: (ed) => ed.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
  },
  {
    id: 'divider',
    group: '媒体与表格',
    label: '分割线',
    desc: '划分章节',
    keywords: ['hr', 'divider', 'line', '分割线', '分隔线'],
    icon: Minus,
    syntax: '---',
    weight: 85,
    action: (ed) => ed.chain().focus().setHorizontalRule().run(),
  },
  {
    id: 'gallery',
    group: '媒体与表格',
    label: '图片网格',
    desc: '照片组 · 统一裁切网格',
    keywords: ['gallery', 'grid', '相册', '多图', '图片网格', '折叠', '截图'],
    icon: Images,
    weight: 80,
    action: (ed) => {
      if (!isTauriRuntime()) {
        const value = window.prompt('粘贴图片 URL，每行一个（Web 演示仅支持外部链接）');
        const urls = (value || '')
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean);
        if (urls.length > 0) {
          insertGallery(
            ed,
            urls.map((url) => ({ src: url, alt: url }))
          );
        }
        return;
      }
      openMediaLibrary(ed, {
        mode: 'insert',
        multiple: true,
        onPick: (asset) =>
          insertGallery(ed, [
            { src: asset.relativePath, alt: assetDisplayName(asset) },
          ]),
        onPickMany: (assets) =>
          insertGallery(
            ed,
            assets.map((asset) => ({
              src: asset.relativePath,
              alt: assetDisplayName(asset),
            })),
          ),
      });
    },
  },
  {
    id: 'photo-wall',
    group: '媒体与表格',
    label: '照片墙',
    desc: '原始比例 · 行内等高',
    keywords: ['justified', 'wall', 'masonry', '照片墙', '相册', '摄影'],
    icon: Images,
    weight: 79,
    action: (ed) => {
      const insert = (images: { src: string; alt?: string }[]) =>
        insertGallery(ed, images, { layout: 'justified' });
      if (!isTauriRuntime()) {
        const value = window.prompt('粘贴图片 URL，每行一个');
        const urls = (value || '')
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean);
        if (urls.length > 0) {
          insert(urls.map((url) => ({ src: url, alt: url })));
        }
        return;
      }
      openMediaLibrary(ed, {
        mode: 'insert',
        multiple: true,
        onPick: (asset) =>
          insert([
            { src: asset.relativePath, alt: assetDisplayName(asset) },
          ]),
        onPickMany: (assets) =>
          insert(
            assets.map((asset) => ({
              src: asset.relativePath,
              alt: assetDisplayName(asset),
            })),
          ),
      });
    },
  },
];
