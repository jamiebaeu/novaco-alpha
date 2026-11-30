"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function HomePage() {
  const router = useRouter();
  const [handle, setHandle] = useState("");

  function handleFindCreator(e: FormEvent) {
    e.preventDefault();
    const cleaned = handle
      .trim()
      .toLowerCase()
      .replace(/^@/, "")
      .replace(/[^a-z0-9_-]/g, "");
    if (!cleaned) return;
    router.push(`/${cleaned}`);
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f6f6f2",
        color: "#111827",
        fontFamily: "system-ui, -apple-system, sans-serif",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Top Bar: Brand + What is NOVACO? + Log In */}
      <header
        style={{
          maxWidth: 1040,
          width: "100%",
          margin: "0 auto",
          padding: "24px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxSizing: "border-box",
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

        <nav style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <Link
            href="/about"
            style={{
              padding: "9px 14px",
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 600,
              color: "#374151",
              textDecoration: "none",
            }}
          >
            What is NOVACO?
          </Link>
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
        </nav>
      </header>

      {/* Hero Section */}
      <section
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          padding: "40px 20px 80px",
          maxWidth: 680,
          margin: "0 auto",
        }}
      >
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "#6b7280",
            background: "#ecece6",
            padding: "6px 14px",
            borderRadius: 999,
            marginBottom: 20,
          }}
        >
          AI-Powered Creator Product Intelligence
        </div>

        <h1
          style={{
            fontSize: "clamp(34px, 5vw, 52px)",
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: "-0.03em",
            margin: "0 0 16px",
          }}
        >
          Know your audience. Find what they’ll buy.
        </h1>

        <p
          style={{
            fontSize: 17,
            lineHeight: 1.6,
            color: "#4b5563",
            maxWidth: 520,
            margin: "0 0 32px",
          }}
        >
          Novaco analyzes your audience and emerging trends to uncover products they’re most likely to want — helping you choose what to promote and turn recommendations into revenue.
        </p>

        {/* Distinct Primary & Secondary Actions */}
        <div
          style={{
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
            justifyContent: "center",
            marginBottom: 44,
          }}
        >
          <Link
            href="/login?mode=signup"
            style={{
              padding: "14px 24px",
              borderRadius: 12,
              background: "#111827",
              color: "#ffffff",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: 15,
            }}
          >
            Sign Up Free
          </Link>
          <Link
            href="/dashboard"
            style={{
              padding: "14px 24px",
              borderRadius: 12,
              border: "1px solid #d1d5db",
              background: "#ffffff",
              color: "#111827",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: 15,
            }}
          >
            Go to Dashboard
          </Link>
        </div>

        {/* Open Visitor Lookup (No Login Needed) */}
        <form
          onSubmit={handleFindCreator}
          style={{
            width: "100%",
            maxWidth: 440,
            background: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: 14,
            padding: 8,
            display: "flex",
            gap: 8,
            boxShadow: "0 6px 24px rgba(17, 24, 39, 0.04)",
          }}
        >
          <input
            type="text"
            placeholder="Looking for a creator? Enter @handle"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            style={{
              flex: 1,
              border: "none",
              outline: "none",
              padding: "10px 12px",
              fontSize: 14,
              background: "transparent",
              color: "#111827",
            }}
          />
          <button
            type="submit"
            style={{
              padding: "10px 16px",
              borderRadius: 10,
              border: "none",
              background: "#20231f",
              color: "#ffffff",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Visit Page
          </button>
        </form>
      </section>
    </main>
  );
}
