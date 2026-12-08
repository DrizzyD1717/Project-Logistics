export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <rect width="28" height="28" rx="7" fill="#F4B400" />
      <path d="M8 19.5c0-4 4-3 6-6s-2-5 2-5.5" fill="none" stroke="#0C2F34" strokeWidth="2" strokeLinecap="round" />
      <circle cx="8" cy="19.5" r="2.2" fill="#0C2F34" />
      <circle cx="19" cy="8" r="2.2" fill="#0C2F34" />
    </svg>
  );
}
