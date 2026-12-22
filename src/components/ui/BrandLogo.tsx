import React from 'react';
import { cn } from '../../lib/utils';

export const BRAND_NAME = 'FolioBranch';
export const BRAND_TAGLINE = '随手记与版本化 Markdown 知识工作台';

interface BrandLogoProps {
  /** 'mark' = 仅图形徽标；'lockup' = 徽标 + FolioBranch 品牌字标 */
  variant?: 'mark' | 'lockup';
  /** 徽标尺寸：sm(24) | md(28) | lg(36) | xl(44) */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  textClassName?: string;
}

const SIZE_PX: Record<NonNullable<BrandLogoProps['size']>, number> = {
  sm: 24,
  md: 28,
  lg: 36,
  xl: 44,
};

export const BrandMark: React.FC<{ size?: number; className?: string }> = ({
  size = 28,
  className,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={cn('shrink-0', className)}
  >
    {/* Folded Folio Sheet Body */}
    <path
      d="M8.5 3H18.5L28 12.5V24.5C28 26.9853 25.9853 29 23.5 29H8.5C6.01472 29 4 26.9853 4 24.5V7.5C4 5.01472 6.01472 3 8.5 3Z"
      className="fill-[#1F1D1A] dark:fill-[#25221D] stroke-[#1F1D1A] dark:stroke-[#3D372E]"
      strokeWidth="1"
    />
    {/* Amber Dog-Ear Corner Fold (Quick Capture Spark) */}
    <path
      d="M18.5 3L28 12.5H21C19.6193 12.5 18.5 11.3807 18.5 10V3Z"
      fill="#F59E0B"
    />
    {/* Branching Commit Curve */}
    <path
      d="M11.5 20.8C11.5 17.6 19.8 18.4 19.8 16.5"
      stroke="#34D399"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Main Trunk Spine */}
    <path
      d="M11.5 10V23"
      stroke="#FAF8F5"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Commit Nodes */}
    <circle cx="11.5" cy="10" r="2" fill="#FAF8F5" />
    <circle cx="11.5" cy="23" r="2" fill="#FAF8F5" />
    <circle cx="19.8" cy="16.5" r="2.1" fill="#34D399" />
  </svg>
);

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'lockup',
  size = 'md',
  className,
  textClassName,
}) => {
  const px = SIZE_PX[size];
  if (variant === 'mark') {
    return <BrandMark size={px} className={className} />;
  }

  return (
    <span className={cn('inline-flex items-center gap-2 select-none whitespace-nowrap shrink-0', className)}>
      <BrandMark size={px} />
      <span
        className={cn(
          'font-serif-editorial font-bold tracking-tight text-[#1F1D1A] dark:text-[#F2EFE9]',
          size === 'sm' && 'text-[15px]',
          size === 'md' && 'text-[16.5px]',
          size === 'lg' && 'text-[19px]',
          size === 'xl' && 'text-[22px]',
          textClassName
        )}
      >
        {BRAND_NAME}
      </span>
    </span>
  );
};
