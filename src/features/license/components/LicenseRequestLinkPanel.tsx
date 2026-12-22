import React from 'react';
import { Check, KeyRound, Loader2, Mail } from 'lucide-react';
import type { LicensePortalState } from '../useLicensePortal';

interface LicenseRequestLinkPanelProps {
  portal: LicensePortalState;
}

export const LicenseRequestLinkPanel: React.FC<LicenseRequestLinkPanelProps> = ({ portal }) => {
  const { email, setEmail, sending, requestLink, devLink } = portal;

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <section className="marketing-card p-6 md:p-8 lg:col-span-7">
        <div className="marketing-label">REQUEST LINK · 身份验证</div>
        <div className="mt-2.5 flex items-center gap-2">
          <Mail className="h-4 w-4 text-[var(--mk-ink-soft)]" />
          <h2 className="text-[18px] font-semibold text-[var(--mk-ink)]">接收管理链接</h2>
        </div>
        <p className="mt-2 max-w-[54ch] text-xs leading-6 text-[var(--mk-ink-soft)]">
          使用购买时填写的邮箱。无需密码，链接会直接登录授权管理页。
        </p>
        <form onSubmit={requestLink} className="mt-5">
          <label htmlFor="license-link-email" className="marketing-label">
            接收管理链接的邮箱
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <input
              id="license-link-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="writer@example.com"
              autoComplete="email"
              aria-label="接收管理链接的邮箱"
              className="marketing-input min-w-0 flex-1"
            />
            <button
              type="submit"
              disabled={sending}
              className="marketing-primary justify-center whitespace-nowrap disabled:opacity-50"
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              {sending ? '发送中…' : '发送管理链接'}
            </button>
          </div>
        </form>
        {devLink ? (
          <div className="mt-4 rounded-xl border border-[var(--mk-line)] bg-[var(--mk-surface)] p-4 text-xs leading-6 text-[var(--mk-ink-soft)]">
            开发模式：邮件没有真实发送。
            <a href={devLink} className="ml-1 font-medium text-[var(--mk-ink)] underline">
              打开授权管理链接
            </a>
          </div>
        ) : null}
      </section>

      <section className="marketing-card p-6 md:p-8 lg:col-span-5">
        <div className="marketing-label">HOW IT WORKS · 凭证说明</div>
        <div className="mt-2.5 flex items-center gap-2">
          <Check className="h-4 w-4 text-[var(--color-accent)]" />
          <h2 className="text-[18px] font-semibold text-[var(--mk-ink)]">管理链接能做什么</h2>
        </div>
        <ul className="mt-4 space-y-3 border-t border-[var(--mk-line)] pt-4 text-xs leading-[1.75] text-[var(--mk-ink-soft)]">
          <li>查看当前会员等级与有效期。</li>
          <li>查看已绑定设备的机器码和最近活跃时间。</li>
          <li>远程解绑旧设备，释放设备席位。</li>
          <li>重装或换机时为当前桌面设备重新签发离线授权证书。</li>
          <li>不会读取、上传或修改你的笔记正文。</li>
        </ul>
      </section>
    </div>
  );
};
