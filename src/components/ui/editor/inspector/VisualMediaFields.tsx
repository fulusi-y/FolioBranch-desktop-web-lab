import React from 'react';
import { cn } from '../../../../lib/utils';
import {
  inputClass,
  keepEditorSelection,
  labelClass,
  type InspectorFieldProps,
} from './inspectorFieldContext';

export const VisualMediaFields: React.FC<InspectorFieldProps> = ({
  name,
  attrs,
  onChange,
  patch,
  importing,
  localAssets,
  pickAsset,
}) => (
  <>
      {name === 'hero' ? (
        <div className="space-y-2">
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className={cn(labelClass, 'mb-0')}>背景图片</label>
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
            <label className={labelClass}>替代文字</label>
            <input
              value={attrs.alt || ''}
              onChange={(event) => patch({ alt: event.target.value })}
              placeholder="背景图片说明"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>高度</label>
            <select
              value={attrs.height || 'medium'}
              onChange={(event) => {
                const next = { ...attrs };
                if (event.target.value === 'medium') delete next.height;
                else next.height = event.target.value;
                onChange(next);
              }}
              className={inputClass}
            >
              <option value="short">短 · 12rem</option>
              <option value="medium">中 · 18rem</option>
              <option value="tall">高 · 24rem</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>内容对齐</label>
            <select
              value={attrs.align === 'center' ? 'center' : 'left'}
              onChange={(event) => {
                const next = { ...attrs };
                if (event.target.value === 'center') next.align = 'center';
                else delete next.align;
                onChange(next);
              }}
              className={inputClass}
            >
              <option value="left">左对齐</option>
              <option value="center">居中</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>打印分页</label>
            <select
              value={attrs.break === 'page' ? 'page' : 'auto'}
              onChange={(event) => {
                const next = { ...attrs };
                if (event.target.value === 'page') next.break = 'page';
                else delete next.break;
                onChange(next);
              }}
              className={inputClass}
            >
              <option value="auto">跟随内容</option>
              <option value="page">从新页开始</option>
            </select>
          </div>
        </div>
      ) : null}
      {name === 'audio' || name === 'video' ? (
        <div className="space-y-2">
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className={cn(labelClass, 'mb-0')}>媒体地址（src）</label>
              <button
                type="button"
                onMouseDown={keepEditorSelection}
                disabled={importing}
                onClick={() => pickAsset(name === 'audio' ? 'audio' : 'video', 'src')}
                className="text-2xs font-medium text-[var(--color-accent-strong)] hover:underline disabled:opacity-50"
              >
                {importing ? '选择中…' : localAssets ? '选择文件' : '填写 URL'}
              </button>
            </div>
            <input
              value={attrs.src || ''}
              onChange={(event) => patch({ src: event.target.value })}
              placeholder="https://… 或 assets/…"
              className={inputClass}
            />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className={cn(labelClass, 'mb-0')}>封面（poster，可选）</label>
              <button
                type="button"
                onMouseDown={keepEditorSelection}
                disabled={importing}
                onClick={() => pickAsset('image', 'poster')}
                className="text-2xs font-medium text-[var(--color-accent-strong)] hover:underline disabled:opacity-50"
              >
                {localAssets ? '选择封面' : '填写 URL'}
              </button>
            </div>
            <input
              value={attrs.poster || ''}
              onChange={(event) => patch({ poster: event.target.value })}
              placeholder="https://… 或 assets/…"
              className={inputClass}
            />
          </div>
          <div className="flex flex-wrap gap-3 pt-1 text-2xs text-[var(--color-text-muted)]">
            {(['loop', 'muted'] as const).map((flag) => (
              <label key={flag} className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={attrs[flag] === 'true'}
                  onChange={(event) => {
                    const next = { ...attrs };
                    if (event.target.checked) next[flag] = 'true';
                    else delete next[flag];
                    onChange(next);
                  }}
                  className="h-3.5 w-3.5 accent-[var(--color-accent)]"
                />
                {flag === 'loop' ? '循环' : '静音'}
              </label>
            ))}
          </div>
        </div>
      ) : null}
  </>
);
