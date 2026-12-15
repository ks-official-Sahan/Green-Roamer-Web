// Brand marks drawn with as few shapes as possible: one rounded rectangle and one triangle.
export function YouTubeMark({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="currentColor" />
      <path d="M10 8.75v6.5L15.5 12z" className="fill-primary [.pill-quiet_&]:fill-background" />
    </svg>
  )
}

export function WhatsAppMark({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M3.5 20.5l1.3-4.1A8.5 8.5 0 1 1 8 19.4z" />
      <path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2.2-1-1 1a5 5 0 0 1-2.7-2.7l1-1-1-2.2z" fill="currentColor" stroke="none" />
    </svg>
  )
}
