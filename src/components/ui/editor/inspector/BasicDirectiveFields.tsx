import React from 'react';
import { CALLOUT_TYPES } from '../../../../lib/markdownDirectives';
import { DIRECTIVE_CARD_ICONS } from '../directiveIcons';
import {
  inputClass,
  labelClass,
  type InspectorFieldProps,
} from './inspectorFieldContext';

const CALLOUT_LABELS: Record<string, string> = {
  note: '提示',
  tip: '建议',
  info: '信息',
  warning: '注意',
  danger: '警告',
};

export const BasicDirectiveFields: React.FC<InspectorFieldProps> = ({
  name,
  attrs,
  onChange,
  patch,
}) => (
  <>
      {name === 'callout' ? (
        <div className="space-y-2">
          <div>
            <label className={labelClass}>类型</label>
            <select
              value={attrs.type || 'info'}
              onChange={(event) => patch({ type: event.target.value })}
              className={inputClass}
            >
              {Array.from(CALLOUT_TYPES).map((type) => (
                <option key={type} value={type}>
                  {CALLOUT_LABELS[type] ?? type}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>标题</label>
            <input
              value={attrs.title || ''}
              onChange={(event) => patch({ title: event.target.value })}
              placeholder="例如：核心目标"
              className={inputClass}
            />
          </div>
        </div>
      ) : null}

      {name === 'progress' ? (
        <div className="space-y-2">
          <div>
            <label className={labelClass}>标签</label>
            <input
              value={attrs.label || ''}
              onChange={(event) => patch({ label: event.target.value })}
              placeholder="例如：完成度"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>数值（0–100）</label>
            <input
              type="number"
              min={0}
              max={100}
              value={attrs.value || '0'}
              onChange={(event) => {
                const value = Math.min(100, Math.max(0, Number(event.target.value) || 0));
                patch({ value: String(value) });
              }}
              className={inputClass}
            />
          </div>
        </div>
      ) : null}

      {name === 'card' ? (
        <div className="space-y-2">
          <div>
            <label className={labelClass}>图标</label>
            <select
              value={attrs.icon || 'sparkles'}
              onChange={(event) => patch({ icon: event.target.value })}
              className={inputClass}
            >
              {Object.keys(DIRECTIVE_CARD_ICONS).map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>标题</label>
            <input
              value={attrs.title || ''}
              onChange={(event) => patch({ title: event.target.value })}
              placeholder="例如：文档管理"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>副标题</label>
            <input
              value={attrs.subtitle || ''}
              onChange={(event) => patch({ subtitle: event.target.value })}
              placeholder="例如：文件优先"
              className={inputClass}
            />
          </div>
        </div>
      ) : null}
      {name === 'pullquote' ? (
        <div>
          <label className={labelClass}>出处（可选）</label>
          <input
            value={attrs.cite || ''}
            onChange={(event) => patch({ cite: event.target.value })}
            placeholder="例如：某位作者 / 访谈"
            className={inputClass}
          />
        </div>
      ) : null}
      {name === 'summary' || name === 'steps' || name === 'stats' ? (
        <div>
          <label className={labelClass}>
            {name === 'summary'
              ? '摘要标题'
              : name === 'steps'
                ? '步骤标题'
                : '指标标题'}
          </label>
          <input
            value={attrs.title || ''}
            onChange={(event) => patch({ title: event.target.value })}
            placeholder={
              name === 'summary'
                ? '摘要'
                : name === 'steps'
                  ? '操作步骤'
                  : '关键指标'
            }
            className={inputClass}
          />
        </div>
      ) : null}
      {name === 'flow' ? (
        <div className="space-y-2">
          <div>
            <label className={labelClass}>标题</label>
            <input
              value={attrs.title || ''}
              onChange={(event) => patch({ title: event.target.value })}
              placeholder="例如：知识流"
              className={inputClass}
            />
          </div>
          <p className="text-2xs leading-relaxed text-[var(--color-text-faint)]">
            图表源码在块下方的「图表源码」中编辑。
          </p>
        </div>
      ) : null}

      {name === 'details' ? (
        <div className="space-y-2">
          <div>
            <label className={labelClass}>摘要标题</label>
            <input
              value={attrs.title || ''}
              onChange={(event) => patch({ title: event.target.value })}
              placeholder="例如：更多说明"
              className={inputClass}
            />
          </div>
          <label className="inline-flex items-center gap-1.5 pt-1 text-2xs text-[var(--color-text-muted)]">
            <input
              type="checkbox"
              checked={attrs.open === 'true'}
              onChange={(event) => {
                const next = { ...attrs };
                if (event.target.checked) next.open = 'true';
                else delete next.open;
                onChange(next);
              }}
              className="h-3.5 w-3.5 accent-[var(--color-accent)]"
            />
            默认展开
          </label>
        </div>
      ) : null}
  </>
);
