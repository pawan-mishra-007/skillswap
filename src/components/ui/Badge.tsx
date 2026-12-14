import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type BadgeVariant =
  | 'default'
  | 'indigo'
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral'
  | 'blue'
  | 'yellow'
  | 'coral';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-[#F1EDFF] text-[#5B32D6] border-[#DDD6FA]',
  indigo: 'bg-[#F1EDFF] text-[#5B32D6] border-[#DDD6FA]',
  blue: 'bg-[#E6F7FF] text-[#0B6794] border-[#B4E6FD]',
  success: 'bg-[#E6F7FF] text-[#0B6794] border-[#B4E6FD]',
  yellow: 'bg-[#FFF6D6] text-[#7A5400] border-[#FFE18A]',
  warning: 'bg-[#FFF6D6] text-[#7A5400] border-[#FFE18A]',
  coral: 'bg-[#FFEFF2] text-[#B82843] border-[#FFCCD6]',
  danger: 'bg-[#FFEFF2] text-[#B82843] border-[#FFCCD6]',
  neutral: 'bg-[#F7F5FF] text-[#4E496D] border-[#E6E0FA]',
};

export function Badge({ variant = 'default', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight',
        BADGE_CLASSES[variant],
        className,
      )}
      {...props}
    />
  );
}
