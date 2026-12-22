import React, { useState } from 'react';
import { Check, Columns2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  loadDefaultEditorPref,
  saveDefaultEditorPref,
  useCaptureSurfacePref,
  usePrefs,
} from '../../../hooks/usePrefs';
import { listCaptureSurfaces } from '../../../registries/captureSurfaces';
import { PageHeader } from '../../../components/ui/PageHeader';
import { listNoteEditors } from '../../../registries/noteEditors';
import { SpeechSettingsSection } from './SpeechSettingsSection';

export const WritingSettingsSection: React.FC = () => {
  const [prefs, updatePrefs] = usePrefs();
  const [captureSurfaceId, setCaptureSurfaceId] = useCaptureSurfacePref();
  const [defaultEditorId, setDefaultEditorId] = useState<string>(() => loadDefaultEditorPref());
  const editors = listNoteEditors('note');
  const captureSurfaces = listCaptureSurfaces();

  return (
    <section className="space-y-8">
      <PageHeader
        title="写作与编辑"
        description="无论选择哪种写作方式，文档始终保存为纯 Markdown 文本；每篇笔记均可在顶栏随时切换模式并独立记忆。"
      />

      {/* Note Default Editor Mode */}
      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-medium text-[var(--color-text)]">笔记默认写作模式</h3>
          <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
            决定新建或首次打开笔记时的呈现方式。
          </p>
        </div>

        <div className="space-y-2.5">
          {editors.map((ed) => {
            const Icon = ed.icon;
            const active = defaultEditorId === ed.id;
            return (
              <button
                key={ed.id}
                type="button"
                onClick={() => {
                  setDefaultEditorId(ed.id);
                  saveDefaultEditorPref(ed.id);
                  toast.success(`默认写作模式已设为「${ed.label}」`);
                }}
                data-active={active}
                className="ui-settings-choice flex w-full items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-[var(--color-text)]">{ed.label}</span>
                      {ed.id === 'wysiwyg' ? (
                        <span className="text-2xs text-[var(--color-accent-strong)]">推荐</span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">{ed.hint}</p>
                  </div>
                </div>
                {active ? <Check className="h-4 w-4 shrink-0 text-[var(--color-accent)]" /> : null}
              </button>
            );
          })}
        </div>

        {/* Source Split Preview Option */}
        <label className="ui-settings-block flex cursor-pointer items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Columns2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
            <div>
              <p className="text-sm font-medium text-[var(--color-text)]">
                源码模式默认展开分屏对照预览
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                切换至「源码」模式时，自动在右侧并排显示当前主题的实时排版结果。
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={prefs.sourceSplitDefault}
            onChange={(e) => updatePrefs({ sourceSplitDefault: e.target.checked })}
            className="h-4 w-4 shrink-0 accent-[var(--color-accent)] cursor-pointer"
          />
        </label>
      </div>

      {/* Memo Quick Capture Default */}
      <div className="space-y-3 border-t border-[var(--color-border)] pt-6">
        <div>
          <h3 className="text-sm font-medium text-[var(--color-text)]">小记快速捕捉方式</h3>
          <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
            同步应用于今日速记栏、小记墙与快速捕捉弹窗；小记默认全程所见即所得，如需编写纯 Markdown 源码可一键升级为笔记。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {captureSurfaces.map((s) => {
            const Icon = s.icon;
            const active = captureSurfaceId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setCaptureSurfaceId(s.id);
                  toast.success(`默认小记捕捉已设为「${s.label}」`);
                }}
                data-active={active}
                className="ui-settings-choice ui-settings-choice-warm flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-highlight)]" />
                  <div>
                    <span className="text-sm font-medium text-[var(--color-text)]">{s.label}</span>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">{s.hint}</p>
                    <p className="mt-1 text-2xs text-[var(--color-text-faint)]">{s.submitHint}</p>
                  </div>
                </div>
                {active ? <Check className="h-4 w-4 shrink-0 text-[var(--color-highlight)]" /> : null}
              </button>
            );
          })}
        </div>
      </div>

      <SpeechSettingsSection />
    </section>
  );
};
