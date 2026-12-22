import React from 'react';
import {
  inputClass,
  labelClass,
  type InspectorFieldProps,
} from './inspectorFieldContext';

export const TextSectionFields: React.FC<InspectorFieldProps> = ({
  name,
  attrs,
  onChange,
  patch,
}) => (
  <>
      {name === 'toc' ? (
        <div className="space-y-2">
          <div>
            <label className={labelClass}>目录标题</label>
            <input
              value={attrs.title || ''}
              onChange={(event) => patch({ title: event.target.value })}
              placeholder="目录"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>包含层级</label>
            <select
              value={attrs.depth === '3' ? '3' : '2'}
              onChange={(event) => patch({ depth: event.target.value })}
              className={inputClass}
            >
              <option value="2">H1–H2</option>
              <option value="3">H1–H3</option>
            </select>
          </div>
        </div>
      ) : null}
      {name === 'sidenote' ? (
        <div className="space-y-2">
          <div>
            <label className={labelClass}>旁注标题</label>
            <input
              value={attrs.title || ''}
              onChange={(event) => patch({ title: event.target.value })}
              placeholder="例如：背景 / 数据来源 / 补充说明"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>宽屏位置</label>
            <select
              value={attrs.side === 'left' ? 'left' : 'right'}
              onChange={(event) => {
                const next = { ...attrs };
                if (event.target.value === 'left') next.side = 'left';
                else delete next.side;
                onChange(next);
              }}
              className={inputClass}
            >
              <option value="right">右侧留白</option>
              <option value="left">左侧留白</option>
            </select>
          </div>
        </div>
      ) : null}
      {name === 'section' ? (
        <div className="space-y-2">
          <div>
            <label className={labelClass}>眉题</label>
            <input
              value={attrs.eyebrow || ''}
              onChange={(event) => patch({ eyebrow: event.target.value })}
              placeholder="例如：产品方案 / 2026"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>章节标题</label>
            <input
              value={attrs.title || ''}
              onChange={(event) => patch({ title: event.target.value })}
              placeholder="例如：从问题到方案"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>导语</label>
            <input
              value={attrs.lead || ''}
              onChange={(event) => patch({ lead: event.target.value })}
              placeholder="一句话概括本章节"
              className={inputClass}
            />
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
  </>
);
