export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M16 2 28 9v14l-12 7-12-7V9z" fill="var(--honey)" />
      <path d="M16 9.5 22 13v6.5L16 23l-6-3.5V13z" fill="var(--sidebar)" />
      <path d="M13 16.5l2 2 4-4.5" stroke="var(--honey)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
