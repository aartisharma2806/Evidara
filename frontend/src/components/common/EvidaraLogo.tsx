import { Link } from 'react-router-dom';

export interface EvidaraLogoProps {
  to?: string;
  compact?: boolean;
}

export function EvidaraLogo({ to = '/', compact = false }: EvidaraLogoProps) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#347F76]"
    >
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="7"
          fill="#FFFFFF"
          stroke="#E6EBE8"
          strokeWidth="1.5"
        />
        <path
          d="M9 11.5H23M9 16H18.5M9 20.5H23"
          stroke="#202C35"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="22.5" cy="16" r="3" fill="#347F76" />
      </svg>
      <div className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold tracking-[0.04em] text-[#202C35]">
          EVIDARA
        </span>
        {!compact ? (
          <span className="mt-0.5 text-[10px] font-medium tracking-wide text-[#718096]">
            Evidence Intelligence
          </span>
        ) : null}
      </div>
    </Link>
  );
}
