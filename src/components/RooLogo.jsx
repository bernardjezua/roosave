export default function RooLogo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="RooSave rooster logo">
      <rect width="64" height="64" rx="16" fill="#2a1250" />
      <circle cx="26" cy="15" r="6" fill="#ff4d4d" />
      <circle cx="34" cy="12" r="6.5" fill="#ff4d4d" />
      <circle cx="42" cy="15" r="6" fill="#ff4d4d" />
      <circle cx="34" cy="36" r="19" fill="#ffb938" />
      <path d="M15 34 L4 38 L15 43 Z" fill="#ff8a1f" />
      <path d="M30 50 q4 8 10 0 q-2 3 -5 3 q-3 0 -5 -3z" fill="#ff4d4d" />
      <circle cx="30" cy="31" r="3" fill="#2a1250" />
      <circle cx="31" cy="30" r="1" fill="#fff" />
    </svg>
  );
}
