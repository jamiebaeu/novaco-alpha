"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { createSupabaseBrowserClient } from "../../../../lib/supabase/client";

function VerifyPasswordContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "your linked email address";

  const [supabase] = useState(() => createSupabaseBrowserClient());
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  async function handleResendLink() {
    if (!email || email.includes(" ")) return;
    setResending(true);
    setResendMessage(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/settings/password/complete`,
    });

    setResending(false);

    if (error) {
      setResendMessage(`Could not resend: ${error.message}`);
    } else {
      setResendMessage(`Verification link sent again to ${email}.`);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#f6f6f2",
        padding: 24,
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 460,
          background: "#ffffff",
          border: "1px solid #e6e6e0",
          borderRadius: 20,
          padding: 32,
          boxShadow: "0 16px 50px rgba(23, 23, 23, 0.05)",
        }}
      >
        <div
          style={{
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: "0.18em",
            color: "#6b7280",
            marginBottom: 16,
          }}
        >
          VERIFY PASSWORD CHANGE
        </div>

        <h1 style={{ margin: "0 0 10px", fontSize: 26, fontWeight: 800, color: "#111827" }}>
          Check your email
        </h1>

        <p style={{ margin: "0 0 20px", fontSize: 14, lineHeight: 1.6, color: "#4b5563" }}>
          We sent a verification link to <strong>{email}</strong>. Open that email and press the
          verification link to complete your password change.
        </p>

        <div
          style={{
            padding: 14,
            borderRadius: 12,
            background: "#fafaf8",
            border: "1px solid #e5e7eb",
            fontSize: 13,
            color: "#4b5563",
            lineHeight: 1.5,
            marginBottom: 20,
          }}
        >
          Your new password will only take effect after you click the verification link in your inbox.
        </div>

        {resendMessage ? (
          <p role="status" style={{ margin: "0 0 16px", fontSize: 13, color: "#166534" }}>
            {resendMessage}
          </p>
        ) : null}

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={handleResendLink}
            disabled={resending}
            style={{
              padding: "11px 16px",
              borderRadius: 10,
              border: 0,
              background: "#111827",
              color: "#ffffff",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {resending ? "Resending…" : "Resend Verification Link"}
          </button>

          <Link
            href="/settings/password"
            style={{
              padding: "11px 16px",
              borderRadius: 10,
              border: "1px solid #d1d5db",
              background: "#ffffff",
              color: "#111827",
              textDecoration: "none",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Edit Password
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function VerifyPasswordPage() {
  return (
    <Suspense
      fallback={
        <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f6f6f2" }}>
          Loading…
        </main>
      }
    >
      <VerifyPasswordContent />
    </Suspense>
  );
}
