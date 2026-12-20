interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = '' }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="#0B5CAD" />
        <path
          d="M16 6.5C11.86 6.5 8.5 9.86 8.5 14C8.5 19.35 16 25.5 16 25.5C16 25.5 23.5 19.35 23.5 14C23.5 9.86 20.14 6.5 16 6.5Z"
          fill="#FFFFFF"
        />
        <path d="M16 10.6L19.4 14L16 17.4L12.6 14L16 10.6Z" fill="#0B5CAD" />
      </svg>
      <span className="font-display text-[17px] font-bold tracking-tight text-[#0F2137]">
        Find My Store
      </span>
    </span>
  );
}
