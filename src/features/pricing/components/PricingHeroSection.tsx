import React from 'react';
import { Check, LockKeyhole } from 'lucide-react';

export const PricingHeroSection: React.FC = () => {
  return (
    <section className="mx-auto max-w-[1240px] px-5 pb-10 pt-10 md:px-8 md:pb-12 md:pt-14">
      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="marketing-label">Pricing · 一次购买，固定期限</div>
          <h1 className="marketing-display mt-4 text-[clamp(2.1rem,3.5vw,3.2rem)] leading-[1.07] text-[var(--mk-ink)]">
            简单、诚实的定价。
          </h1>
          <p className="mt-5 max-w-[54ch] text-pretty text-sm leading-[1.85] text-[var(--mk-ink-soft)] md:text-[15px]">
            无需注册，也没有自动续费。选择期限并填写邮箱，支付后直接拿到授权码。
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[var(--mk-line)] px-3 py-1.5 text-2xs text-[var(--mk-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--mk-accent)]" />
            当前预览版 · 结算台启用 Mock 渠道
          </div>
        </div>

        <aside className="marketing-card p-5 md:p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <LockKeyhole className="h-4 w-4 text-[var(--mk-accent)]" />
            <span className="text-sm font-semibold text-[var(--mk-ink)]">购买前须知</span>
          </div>
          <ul className="mt-4 grid gap-2.5">
            {[
              '无需注册账户，邮箱只用于绑定授权。',
              '月度、年度、永久均为一次性购买。',
              '授权码在桌面端离线验签，断网可用。',
              '每份授权最多绑定 3 台设备。',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-xs leading-[1.75] text-[var(--mk-ink-soft)]">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--mk-accent)]" />
                {item}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
};
