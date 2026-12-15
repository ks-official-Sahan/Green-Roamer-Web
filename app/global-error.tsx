"use client"

// Replaces the root layout when it fails, so it carries its own html/body and inline styles.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#f4f0e6", color: "#1b1d19", fontFamily: "Georgia, serif" }}>
        <main style={{ maxWidth: 420, padding: 24 }}>
          <h1 style={{ fontSize: 32, margin: 0 }}>The site failed to load</h1>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: "#4f5249" }}>Try again. The films are always on YouTube at youtube.com/@GreenRoamer.</p>
          <button onClick={reset} style={{ minHeight: 48, padding: "0 24px", borderRadius: 999, border: 0, background: "#1d6a3a", color: "#fff", fontSize: 17, fontWeight: 600 }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  )
}
