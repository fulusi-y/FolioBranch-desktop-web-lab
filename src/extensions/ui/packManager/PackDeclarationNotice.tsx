import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { EXTENSION_TYPE_HINTS } from '../labels';

export const PackDeclarationNotice: React.FC = () => {
  return (
    <div className="ui-settings-block ui-settings-block-muted">
      <div className="flex items-center gap-1.5 text-2xs font-medium text-[var(--color-text)]">
        <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-accent)]" />
        声明式扩展
      </div>
      <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-muted)]">
        扩展不会直接访问数据库或文件系统；外观包只提供维度值、token、组件 variant 与受限 CSS。
        {EXTENSION_TYPE_HINTS.content} {EXTENSION_TYPE_HINTS.view}{' '}
        {EXTENSION_TYPE_HINTS.ai}
      </p>
    </div>
  );
};
