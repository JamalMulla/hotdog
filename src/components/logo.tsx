export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="7" className="fill-primary" />
      <rect x="6" y="13" width="20" height="9" rx="4.5" className="fill-primary-foreground/50" />
      <rect x="4" y="11.5" width="24" height="6" rx="3" className="fill-primary-foreground" />
    </svg>
  );
}
