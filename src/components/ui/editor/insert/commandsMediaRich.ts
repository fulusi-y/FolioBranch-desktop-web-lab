import { toast } from 'sonner';
import { Image as ImageIcon, LayoutGrid, Music, Video } from 'lucide-react';
import { api } from '../../../../lib/api';
import {
  assetDisplayName,
  insertGallery,
  insertMediaDirective,
  setDocumentCover,
} from '../../../../lib/mediaInsertion';
import { isTauriRuntime } from '../../../../lib/runtimeEngine';
import { openMediaLibrary } from '../../../../features/media/mediaLibrary';
import { promptAssetUrl } from './helpers';
import type { InsertCommand } from './types';

export const mediaRichCommands: InsertCommand[] = [
  {
    id: 'split',
    group: '媒体与表格',
    label: '图文分栏',
    desc: '图片与正文并排',
    keywords: ['split', 'columns', 'media', '图文', '分栏', '左图右文'],
    icon: LayoutGrid,
    weight: 82,
    action: (ed) => {
      const insert = (src: string, alt: string) =>
        ed
          .chain()
          .focus()
          .insertContent({
            type: 'folioDirectiveBlock',
            attrs: {
              name: 'split',
              attrs: JSON.stringify({ image: src, alt }),
            },
            content: [{ type: 'paragraph' }],
          })
          .run();
      if (!isTauriRuntime()) {
        const url = promptAssetUrl('图片');
        if (url) insert(url, url);
        return;
      }
      openMediaLibrary(ed, {
        mode: 'insert',
        onPick: (asset) => insert(asset.relativePath, assetDisplayName(asset)),
      });
    },
  },
  {
    id: 'screenshot-pair',
    group: '媒体与表格',
    label: '截图对比',
    desc: '两张截图并排 · 完整显示',
    keywords: ['screenshot', 'compare', 'before', 'after', '截图', '对比', '前后'],
    icon: LayoutGrid,
    weight: 78,
    action: (ed) => {
      const insert = (images: { src: string; alt?: string }[]) =>
        insertGallery(ed, images, {
          columns: 2,
          ratio: 'landscape',
          fit: 'contain',
        });
      if (!isTauriRuntime()) {
        const value = window.prompt('粘贴截图 URL，每行一个（建议 2 张）');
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
  {
    id: 'cover',
    group: '媒体与表格',
    label: '封面',
    desc: '文档顶部头图',
    keywords: ['cover', 'banner', 'header', '封面', '头图'],
    icon: ImageIcon,
    weight: 75,
    action: (ed) => {
      if (!isTauriRuntime()) {
        const url = promptAssetUrl('封面');
        if (url) setDocumentCover(ed, url, url);
        return;
      }
      openMediaLibrary(ed, {
        mode: 'insert',
        onPick: (asset) =>
          setDocumentCover(ed, asset.relativePath, assetDisplayName(asset)),
      });
    },
  },
  {
    id: 'video',
    group: '媒体与表格',
    label: '视频',
    desc: '插入视频',
    keywords: ['video', 'media', '视频', '媒体'],
    icon: Video,
    weight: 60,
    action: (ed) => {
      if (!isTauriRuntime()) {
        const url = promptAssetUrl('视频');
        if (url) insertMediaDirective(ed, 'video', url);
        return;
      }
      void api
        .importAsset('video')
        .then((asset) => {
          if (asset) insertMediaDirective(ed, 'video', asset.relativePath);
        })
        .catch((err) => {
          toast.error(err instanceof Error ? err.message : '插入视频失败');
        });
    },
  },
  {
    id: 'audio',
    group: '媒体与表格',
    label: '音频',
    desc: '插入音频',
    keywords: ['audio', 'music', '音频', '音乐', '媒体'],
    icon: Music,
    weight: 50,
    action: (ed) => {
      if (!isTauriRuntime()) {
        const url = promptAssetUrl('音频');
        if (url) insertMediaDirective(ed, 'audio', url);
        return;
      }
      void api
        .importAsset('audio')
        .then((asset) => {
          if (asset) insertMediaDirective(ed, 'audio', asset.relativePath);
        })
        .catch((err) => {
          toast.error(err instanceof Error ? err.message : '插入音频失败');
        });
    },
  },
];
