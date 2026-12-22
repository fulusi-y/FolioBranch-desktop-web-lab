import React from 'react';
import { cn } from '../../../../lib/utils';
import {
  inputClass,
  keepEditorSelection,
  labelClass,
  type InspectorFieldProps,
} from './inspectorFieldContext';

export const GallerySplitFields: React.FC<InspectorFieldProps> = ({
  name,
  attrs,
  onChange,
  patch,
  importing,
  localAssets,
  pickAsset,
}) => (
  <>
      {name === 'split' ? (
        <div className="space-y-2">
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className={cn(labelClass, 'mb-0')}>图片（image）</label>
              <button
                type="button"
                onMouseDown={keepEditorSelection}
                disabled={importing}
                onClick={() => pickAsset('image', 'image')}
                className="text-2xs font-medium text-[var(--color-accent-strong)] hover:underline disabled:opacity-50"
              >
                {importing ? '选择中…' : localAssets ? '选择图片' : '填写 URL'}
              </button>
            </div>
            <input
              value={attrs.image || ''}
              onChange={(event) => patch({ image: event.target.value })}
              placeholder="https://… 或 assets/…"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>图片位置</label>
            <select
              value={attrs.side === 'right' ? 'right' : 'left'}
              onChange={(event) => {
                const next = { ...attrs };
                if (event.target.value === 'right') next.side = 'right';
                else delete next.side;
                onChange(next);
              }}
              className={inputClass}
            >
              <option value="left">图片在左</option>
              <option value="right">图片在右</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>图片比例</label>
            <select
              value={
                attrs.ratio === 'square' || attrs.ratio === 'portrait'
                  ? attrs.ratio
                  : 'landscape'
              }
              onChange={(event) => {
                const next = { ...attrs };
                if (event.target.value === 'landscape') delete next.ratio;
                else next.ratio = event.target.value;
                onChange(next);
              }}
              className={inputClass}
            >
              <option value="landscape">横向 4:3</option>
              <option value="square">方形 1:1</option>
              <option value="portrait">纵向 4:5</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>图片填充</label>
            <select
              value={attrs.fit === 'contain' ? 'contain' : 'cover'}
              onChange={(event) => {
                const next = { ...attrs };
                if (event.target.value === 'contain') next.fit = 'contain';
                else delete next.fit;
                onChange(next);
              }}
              className={inputClass}
            >
              <option value="cover">裁切填满</option>
              <option value="contain">完整显示</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>替代文字</label>
            <input
              value={attrs.alt || ''}
              onChange={(event) => patch({ alt: event.target.value })}
              placeholder="图片说明"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>图注</label>
            <input
              value={attrs.caption || ''}
              onChange={(event) => patch({ caption: event.target.value })}
              placeholder="可选图注"
              className={inputClass}
            />
          </div>
        </div>
      ) : null}
      {name === 'gallery' ? (
        <div className="space-y-2">
          <div>
            <label className={labelClass}>标题</label>
            <input
              value={attrs.title || ''}
              onChange={(event) => patch({ title: event.target.value })}
              placeholder="例如：界面截图"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>排列方式</label>
            <select
              value={attrs.layout === 'justified' ? 'justified' : 'grid'}
              onChange={(event) => {
                const next = { ...attrs };
                if (event.target.value === 'justified') {
                  next.layout = 'justified';
                } else {
                  delete next.layout;
                }
                onChange(next);
              }}
              className={inputClass}
            >
              <option value="grid">统一网格</option>
              <option value="justified">Justified 照片墙</option>
            </select>
          </div>
          {attrs.layout === 'justified' ? (
            <p className="text-2xs leading-relaxed text-[var(--color-text-faint)]">
              按图片原始比例自动分行，行内等高、整行铺满，不裁切也不留白。
            </p>
          ) : (
            <>
              <div>
                <label className={labelClass}>网格列数</label>
                <select
                  value={attrs.columns || '3'}
                  onChange={(event) => patch({ columns: event.target.value })}
                  className={inputClass}
                >
                  <option value="2">2 列</option>
                  <option value="3">3 列</option>
                  <option value="4">4 列</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>瓦片比例</label>
                <select
                  value={
                    attrs.ratio === 'landscape' || attrs.ratio === 'portrait'
                      ? attrs.ratio
                      : 'square'
                  }
                  onChange={(event) => {
                    const next = { ...attrs };
                    if (event.target.value === 'square') delete next.ratio;
                    else next.ratio = event.target.value;
                    onChange(next);
                  }}
                  className={inputClass}
                >
                  <option value="square">方形 1:1</option>
                  <option value="landscape">横向 4:3</option>
                  <option value="portrait">纵向 4:5</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>图片填充</label>
                <select
                  value={attrs.fit === 'contain' ? 'contain' : 'cover'}
                  onChange={(event) => {
                    const next = { ...attrs };
                    if (event.target.value === 'contain') next.fit = 'contain';
                    else delete next.fit;
                    onChange(next);
                  }}
                  className={inputClass}
                >
                  <option value="cover">裁切填满（推荐）</option>
                  <option value="contain">完整显示（留白）</option>
                </select>
              </div>
            </>
          )}
          <label className="flex items-center gap-1.5 text-2xs text-[var(--color-text-muted)]">
            <input
              type="checkbox"
              checked={attrs.collapsed === 'true'}
              onChange={(event) => {
                const next = { ...attrs };
                if (event.target.checked) next.collapsed = 'true';
                else delete next.collapsed;
                onChange(next);
              }}
              className="h-3.5 w-3.5 accent-[var(--color-accent)]"
            />
            阅读时默认折叠
          </label>
        </div>
      ) : null}
  </>
);
