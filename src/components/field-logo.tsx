export function FieldLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      className={className}
    >
      <rect width="32" height="32" rx="6" fill="#15803d" />
      <rect x="2" y="2" width="28" height="4" fill="#16a34a" opacity="0.5" />
      <rect x="2" y="10" width="28" height="4" fill="#16a34a" opacity="0.5" />
      <rect x="2" y="18" width="28" height="4" fill="#16a34a" opacity="0.5" />
      <rect x="2" y="26" width="28" height="4" fill="#16a34a" opacity="0.5" />
      <line x1="0" y1="4" x2="4" y2="0" stroke="#22c55e" strokeWidth="0.4" opacity="0.4" />
      <line x1="0" y1="10" x2="10" y2="0" stroke="#22c55e" strokeWidth="0.4" opacity="0.4" />
      <line x1="0" y1="16" x2="16" y2="0" stroke="#22c55e" strokeWidth="0.4" opacity="0.4" />
      <line x1="0" y1="22" x2="22" y2="0" stroke="#22c55e" strokeWidth="0.4" opacity="0.4" />
      <line x1="0" y1="28" x2="28" y2="0" stroke="#22c55e" strokeWidth="0.4" opacity="0.4" />
      <line x1="4" y1="32" x2="32" y2="4" stroke="#22c55e" strokeWidth="0.4" opacity="0.4" />
      <line x1="10" y1="32" x2="32" y2="10" stroke="#22c55e" strokeWidth="0.4" opacity="0.4" />
      <line x1="16" y1="32" x2="32" y2="16" stroke="#22c55e" strokeWidth="0.4" opacity="0.4" />
      <line x1="22" y1="32" x2="32" y2="22" stroke="#22c55e" strokeWidth="0.4" opacity="0.4" />
      <rect x="4" y="4" width="24" height="24" rx="1.5" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="1.2" />
      <line x1="4" y1="16" x2="28" y2="16" stroke="rgba(255,255,255,0.7)" strokeWidth="0.8" />
      <circle cx="16" cy="16" r="3.5" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="0.8" />
    </svg>
  );
}
