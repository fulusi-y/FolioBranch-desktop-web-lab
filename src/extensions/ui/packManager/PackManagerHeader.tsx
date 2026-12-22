import React from 'react';
import { Blocks } from 'lucide-react';

export const PackManagerHeader: React.FC = () => {
  return (
    <div className="border-b border-[var(--color-border)] pb-4">
      <div className="flex items-center gap-2">
        <Blocks className="h-4 w-4 text-[var(--color-accent)]" />
        <h2 className="font-serif-editorial text-xl font-semibold text-[var(--color-text)]">
          扩展中心
        </h2>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
        外观、内容、视图与 AI 共用同一套声明式扩展契约。当前开放外观包、内容包、只读视图包与本地 AI 动作；导入、授权、启停与卸载都在本地完成。
      </p>
      <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-faint)]">
        使用位置：外观 → 外观与形态（或设置）；内容 → 编辑器输入 /；视图 → 笔记页顶部；AI → 笔记右上角 ✨。
      </p>
      <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-faint)]">
        内置扩展随应用提供，可直接启停；外部扩展需要导入 JSON 后才会安装。视觉主题与界面微调由各自契约提供，扩展包只贡献受控 token，不在主题页做混搭。
      </p>
    </div>
  );
};
