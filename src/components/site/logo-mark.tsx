import { useId } from "react";

/** 3ʙɪ brand mark: teal ring tile with glowing core. */
export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={`r${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#17B8D0" />
          <stop offset="50%" stopColor="#44D1E5" />
          <stop offset="100%" stopColor="#0E7490" />
        </linearGradient>
        <radialGradient id={`g${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#17B8D0" stopOpacity="0.6" />
          <stop offset="70%" stopColor="#17B8D0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#050A10" stroke={`url(#r${id})`} strokeWidth="5" />
      <rect x="7" y="7" width="50" height="50" rx="12" fill={`url(#g${id})`} />
      <circle cx="32" cy="32" r="6" fill="#17B8D0" />
    </svg>
  );
}
