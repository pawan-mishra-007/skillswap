import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'accent';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#7047EB] text-white hover:bg-[#5E37D6] focus-visible:ring-[#7047EB] shadow-sm',
  secondary:
    'bg-[#F1EDFF] text-[#7047EB] hover:bg-[#E4DCFF] focus-visible:ring-[#7047EB]',
  outline:
    'border border-[#DDD6FA] bg-white text-[#24213D] hover:bg-[#F7F5FF] hover:border-[#7047EB]/45 focus-visible:ring-[#7047EB]',
  ghost:
    'text-[#524E6E] hover:bg-[#F1EDFF] hover:text-[#24213D] focus-visible:ring-[#7047EB]',
  danger:
    'bg-[#FF647C] text-white hover:bg-[#E84D66] focus-visible:ring-[#FF647C] shadow-sm',
  success:
    'bg-[#35B8F4] text-[#24213D] font-semibold hover:bg-[#1FA7E6] focus-visible:ring-[#35B8F4] shadow-sm',
  accent:
    'bg-[#FFD45C] text-[#24213D] font-semibold hover:bg-[#F5C542] focus-visible:ring-[#FFD45C] shadow-sm',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3.5 text-xs rounded-[10px] gap-1.5',
  md: 'h-10 px-4 text-sm rounded-[12px] gap-2',
  lg: 'h-11 px-6 text-sm rounded-[14px] gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center font-semibold transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
}
