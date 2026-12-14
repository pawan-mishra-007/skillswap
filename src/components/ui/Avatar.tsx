import { cn } from '../../utils/cn';

interface AvatarProps {
  initials: string;
  colorClass?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
};

export function Avatar({
  initials,
  colorClass = 'bg-[#7047EB] text-white',
  size = 'md',
}: AvatarProps) {
  const hasExplicitTextColor = colorClass.includes('text-');
  return (
    <div
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-bold shadow-xs',
        !hasExplicitTextColor && 'text-white',
        colorClass,
        SIZE_MAP[size],
      )}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}
