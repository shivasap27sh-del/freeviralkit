'use client';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  showTagline?: boolean;
  className?: string;
}

/**
 * FreeViralKit Broadcast Studio wordmark and geometric crimson play-frame mark.
 */
export default function Logo({
  size = 'md',
  showText = true,
  showTagline = true,
  className = '',
}: LogoProps) {
  const iconSizes = {
    sm: 18,
    md: 20,
    lg: 26,
  };

  const containerSizes = {
    sm: 'w-8 h-8 rounded-lg',
    md: 'w-9 h-9 rounded-xl',
    lg: 'w-12 h-12 rounded-2xl',
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  const taglineSizes = {
    sm: 'text-[9px]',
    md: 'text-[10px]',
    lg: 'text-xs',
  };

  return (
    <div className={`flex items-center gap-2.5 group ${className}`}>
      <div
        className={`${containerSizes[size]} bg-red-600 text-white border border-red-500/40 shadow-sm shadow-red-600/20 flex items-center justify-center transition-transform duration-200 group-hover:scale-[1.03] shrink-0`}
        aria-hidden="true"
      >
        <svg
          width={iconSizes[size]}
          height={iconSizes[size]}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M8.5 6.75L17.5 12L8.5 17.25V6.75Z"
            fill="currentColor"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col select-none text-left">
          <span className={`font-display ${textSizes[size]} tracking-tight leading-none`}>
            <span className="font-black text-slate-950 dark:text-white">FREEVIRAL</span>
            <span className="font-semibold text-red-600 dark:text-red-400">KIT</span>
          </span>
          {showTagline && (
            <span
              className={`font-mono ${taglineSizes[size]} tracking-[0.14em] uppercase leading-none mt-1 text-slate-600 dark:text-zinc-400 font-medium`}
            >
              Studio Suite
            </span>
          )}
        </div>
      )}
    </div>
  );
}
