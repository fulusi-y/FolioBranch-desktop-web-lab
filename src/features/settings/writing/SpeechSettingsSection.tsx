import React from 'react';
import { Loader2, Mic, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useSpeechController } from '../../dictation/SpeechProvider';
import {
  formatBytes,
  type SpeechAccelerator,
  type SpeechModelStatus,
} from '../../../lib/speech';
import {
  SpeechAcceleratorPanel,
  type SpeechAcceleratorOption,
} from './SpeechAcceleratorPanel';
import { SpeechModelCard } from './SpeechModelCard';
import { SpeechPreflightPanel } from './SpeechPreflightPanel';

const ACCELERATOR_OPTIONS: SpeechAcceleratorOption[] = [
  {
    id: 'auto',
    label: '自动',
    description: '有可用 GPU 时优先使用；GPU 加载失败自动回退 CPU。',
  },
  { id: 'cpu', label: 'CPU', description: '稳定、可预测，所有机器可用。' },
  {
    id: 'gpu',
    label: 'GPU',
    description: 'Vulkan 加速；需要 GPU 版本与可用的显卡驱动。',
  },
];

/**
 * Speech settings live under "写作与编辑" because dictation is a writing input,
 * not a system preference or an extension pack. The section is the stable
 * management surface for model/license/privacy; the editor button only toggles
 * the session.
 */
export const SpeechSettingsSection: React.FC = () => {
  const {
    available,
    models,
    accelerator,
    preflight,
    downloading,
    busy,
    phase,
    selectModel,
    setAccelerator,
    refreshAccelerator,
    download,
    deleteModel,
    cancelDownload,
    refreshPreflight,
  } = useSpeechController();

  const engineUnavailable = !available || (models[0] ? !models[0].engineAvailable : false);
  const canSwitch = !busy && phase === 'idle';
  const acceleratorLabel = (value: SpeechAccelerator) =>
    ACCELERATOR_OPTIONS.find((option) => option.id === value)?.label ?? value;
  const gpuDetail = accelerator
    ? accelerator.gpuAvailable
      ? `${accelerator.gpuName ?? 'Vulkan GPU'}${
          accelerator.gpuMemoryFree > 0
            ? ` · 可用显存约 ${formatBytes(accelerator.gpuMemoryFree)}`
            : ''
        }`
      : accelerator.probeError ?? '未检测到可用的 Vulkan GPU。'
    : '正在探测推理设备…';

  const handleAccelerator = (next: SpeechAccelerator) => {
    if (!canSwitch || accelerator?.selected === next) return;
    void setAccelerator(next).then((ok) => {
      if (ok) toast.success(`已切换推理设备：${acceleratorLabel(next)}。`);
    });
  };

  const handleSelect = (item: SpeechModelStatus) => {
    if (!canSwitch || item.selected) return;
    void selectModel(item.id).then((ok) => {
      if (ok) toast.success(`已切换到 ${item.label}。`);
    });
  };

  const handleDownload = (item: SpeechModelStatus) => {
    if (busy || !item.engineAvailable) return;
    const confirmed = window.confirm(
      `需要下载 ${formatBytes(item.sizeBytes)} 的语音模型 ${item.label}。\n\n模型来自 Hugging Face，许可证：${item.license}。\n音频默认只在本机处理。是否继续？`,
    );
    if (!confirmed) return;
    void download(item.id).then((status) => {
      if (status) toast.success(`${item.label} 已下载完成。`);
    });
  };

  const handleDelete = (item: SpeechModelStatus) => {
    if (busy) return;
    const confirmed = window.confirm(
      `删除语音模型 ${item.label} 后，下次使用需要重新下载。笔记本身不会受影响，是否继续？`,
    );
    if (!confirmed) return;
    void deleteModel(item.id).then((status) => {
      if (status) toast.success(`${item.label} 已删除。`);
    });
  };

  const handleRefreshAccelerator = () => {
    void refreshAccelerator().then((status) => {
      if (status) toast.info('已重新探测推理设备。');
    });
  };

  const handleRefreshPreflight = () => {
    void refreshPreflight();
  };

  const handleCancelDownload = () => {
    void cancelDownload().then(() => toast.info('已取消语音模型下载。'));
  };

  return (
    <div className="space-y-3 border-t border-[var(--color-border)] pt-6">
      <div className="flex items-start gap-3">
        <Mic className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" />
        <div>
          <h3 className="text-sm font-medium text-[var(--color-text)]">语音输入</h3>
          <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
            在编辑器内按 Ctrl/Cmd + Shift + M 开始或停止听写；音频与转写默认只在本机处理。
          </p>
        </div>
      </div>

      {!available ? (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-accent-faint)]/70 p-3 text-xs leading-relaxed text-[var(--color-text-muted)]">
          语音听写仅在桌面正式版可用。Web 沙盒和桌面 shell 预览不会显示麦克风按钮。
        </div>
      ) : engineUnavailable ? (
        <div className="rounded-xl border border-[color-mix(in_srgb,var(--color-highlight)_30%,transparent)] bg-[color-mix(in_srgb,var(--color-highlight)_8%,transparent)] p-3 text-xs leading-relaxed text-[var(--color-text-secondary)]">
          当前桌面构建未启用本地语音引擎。开发调试用
          <code className="mx-1 rounded bg-[var(--color-surface)] px-1 py-0.5 font-mono text-2xs">
            npm run desktop:dev
          </code>
          ；发布构建需要使用
          <code className="mx-1 rounded bg-[var(--color-surface)] px-1 py-0.5 font-mono text-2xs">
            speech-native
          </code>
          feature 和预编译 prefix。
        </div>
      ) : models.length === 0 ? (
        <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
          <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" />
          正在读取语音模型状态…
        </div>
      ) : (
        <div className="space-y-3">
          <SpeechAcceleratorPanel
            accelerator={accelerator}
            options={ACCELERATOR_OPTIONS}
            canSwitch={canSwitch}
            gpuDetail={gpuDetail}
            onSelect={handleAccelerator}
            onRefresh={handleRefreshAccelerator}
          />

          <p className="text-2xs leading-relaxed text-[var(--color-text-faint)]">
            可同时保留多个模型，同一时间只加载当前使用的模型。切换模型不会改变已下载的文件；录音或转写进行中不能切换。
          </p>

          <div className="space-y-2">
            {models.map((item) => (
              <SpeechModelCard
                key={item.id}
                model={item}
                downloading={downloading}
                busy={busy}
                phase={phase}
                canSwitch={canSwitch}
                onSelect={handleSelect}
                onDownload={handleDownload}
                onDelete={handleDelete}
                onCancelDownload={handleCancelDownload}
              />
            ))}
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-accent-faint)]/60 p-3 text-2xs leading-relaxed text-[var(--color-text-muted)]">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" />
            <span>
              默认全程离线：音频不离开本机，转写正文不写日志。模型下载使用固定来源与 SHA-256
              校验；下载完成后可在上方删除。
            </span>
          </div>

          {preflight ? (
            <SpeechPreflightPanel preflight={preflight} onRefresh={handleRefreshPreflight} />
          ) : null}
        </div>
      )}
    </div>
  );
};
