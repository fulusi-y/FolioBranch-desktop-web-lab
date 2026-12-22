import React from 'react';
import { ArrowRight } from 'lucide-react';

export const WelcomePricingSection: React.FC = () => {
  return (
    <section className="border-t border-[var(--mk-line)]">
      <div className="mx-auto grid max-w-[1240px] items-center gap-6 px-5 py-10 md:grid-cols-12 md:px-8 md:py-12">
        <div className="md:col-span-4">
          <div className="marketing-display marketing-index text-[44px] leading-none md:text-[48px]">
            06
          </div>
          <h2 className="marketing-display mt-3 text-[clamp(1.65rem,2.5vw,2.25rem)] leading-[1.15] text-[var(--mk-ink)]">
            <span className="block">Free 永久可用。</span>
            <span className="block">
              Pro 一次购买，<span className="whitespace-nowrap">固定期限。</span>
            </span>
          </h2>
        </div>
        <div className="md:col-span-6">
          <p className="max-w-[58ch] text-sm leading-[1.85] text-[var(--mk-ink-soft)] md:text-[15px]">
            不自动续费，不按年扣款。月度、年度、永久三种期限，按你需要选择。授权码在支付完成后直接显示，复制到桌面端即可激活。
          </p>
          <div className="mt-4 flex flex-wrap gap-x-7 gap-y-2 text-2xs text-[var(--mk-muted)]">
            <span>无需注册账户</span>
            <span>最多 3 台设备</span>
            <span>离线可用</span>
          </div>
        </div>
        <div className="md:col-span-2 md:text-right">
          <a href="/pricing" className="marketing-secondary">
            查看定价
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
};
