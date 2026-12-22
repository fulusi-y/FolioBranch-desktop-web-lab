import React from 'react';
import { PageHeader } from '../../../components/ui/PageHeader';
import { AccountProPanel } from '../../account/AccountProPanel';

export const AccountSettingsSection: React.FC = () => (
    <section className="space-y-6">
      <PageHeader
        title="账户与 Pro 授权"
        description="笔记默认只保存在本机；Pro 可通过 14 天试用或离线授权码解锁。"
      />
      <div className="ui-settings-embedded">
        <AccountProPanel />
      </div>
    </section>
);
