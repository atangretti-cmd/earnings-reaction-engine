"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ background: "#0d0d0d", color: "#fff", fontFamily: "system-ui, sans-serif" }}>
        <div style={{ display: "flex", minHeight: "100vh", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 24, textAlign: "center" }}>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.05em", color: "#d03b3b", textTransform: "uppercase" }}>
            Application Error
          </div>
          <p style={{ maxWidth: 420, fontSize: 14, color: "#c3c2b7" }}>
            Something went wrong loading Earnings Reaction Engine. Please try again shortly.
          </p>
          <button
            onClick={reset}
            style={{ marginTop: 8, borderRadius: 6, background: "#3987e5", color: "#fff", padding: "8px 16px", fontSize: 14, fontWeight: 600, border: "none", cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
