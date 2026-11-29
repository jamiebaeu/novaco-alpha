import Link from "next/link";

export default function AboutPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f6f6f2",
        color: "#111827",
        fontFamily: "system-ui, -apple-system, sans-serif",
        padding: "28px 24px 80px",
      }}
    >
      <div style={{ maxWidth: 780, margin: "0 auto" }}>
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 48,
          }}
        >
          <Link
            href="/"
            style={{
              fontSize: 15,
              fontWeight: 800,
              letterSpacing: "0.2em",
              color: "#111827",
              textDecoration: "none",
            }}
          >
            NOVACO
          </Link>
          <div style={{ display: "flex", gap: 10 }}>
            <Link
              href="/login?mode=login"
              style={{
                padding: "9px 16px",
                borderRadius: 10,
                background: "#ffffff",
                border: "1px solid #d1d5db",
                color: "#111827",
                fontSize: 13,
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Log In
            </Link>
            <Link
              href="/login?mode=signup"
              style={{
                padding: "9px 16px",
                borderRadius: 10,
                background: "#111827",
                color: "#ffffff",
                fontSize: 13,
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Sign Up Free
            </Link>
          </div>
        </header>

        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "#6b7280",
            marginBottom: 12,
          }}
        >
          What is NOVACO?
        </div>

        <h1
          style={{
            fontSize: "clamp(32px, 4.5vw, 44px)",
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: "-0.025em",
            margin: "0 0 18px",
          }}
        >
          A calm, focused storefront for creator recommendations.
        </h1>

        <p style={{ fontSize: 17, lineHeight: 1.65, color: "#4b5563", margin: "0 0 36px" }}>
          NOVACO gives creators a clean public page at <strong>novaco-alpha.vercel.app/your-handle</strong> where followers can browse products, gear, and links without hitting a login wall—while creators manage everything and track clicks in one dashboard.
        </p>

        <div style={{ display: "grid", gap: 16, marginBottom: 40 }}>
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e6e6e0",
              borderRadius: 16,
              padding: 22,
            }}
          >
            <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>1. Claim Your @Handle</h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: "#4b5563" }}>
              Sign up, pick your public handle and optional bio, and get a clean shareable link ready for your social bios.
            </p>
          </div>

          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e6e6e0",
              borderRadius: 16,
              padding: 22,
            }}
          >
            <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>2. Add Links &amp; Track Clicks</h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: "#4b5563" }}>
              Add affiliate products with optional prices, images, and notes, and see real-time click counts right in your dashboard.
            </p>
          </div>

          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e6e6e0",
              borderRadius: 16,
              padding: 22,
            }}
          >
            <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>3. Frictionless For Visitors</h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: "#4b5563" }}>
              Viewers never need an account to open your storefront or click through to your links.
            </p>
          </div>
        </div>

        <Link
          href="/login?mode=signup"
          style={{
            display: "inline-block",
            padding: "14px 24px",
            borderRadius: 12,
            background: "#111827",
            color: "#ffffff",
            textDecoration: "none",
            fontWeight: 600,
            fontSize: 15,
          }}
        >
          Create Your Storefront
        </Link>
      </div>
    </main>
  );
}
