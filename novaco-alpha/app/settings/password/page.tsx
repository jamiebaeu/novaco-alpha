"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createSupabaseBrowserClient } from "../../../lib/supabase/client";

export const PENDING_PASSWORD_KEY = "novaco_pending_new_password";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [supabase] = useState(() => createSupabaseBrowserClient());

  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string>("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        if (active) router.replace("/login?mode=login");
        return;
      }

      if (!active) return;
      setUserEmail(session.user.email ?? "");
      setLoading(false);
    }

    checkSession();
    return () => {
      active = false;
    };
  }, [router, supabase]);

  async function handleCreateNewPassword(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (newPassword.length < 8) {
      setErrorMsg("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg("New password and confirmation do not match.");
      return;
    }

    if (!userEmail) {
      setErrorMsg("No email address is linked to this account.");
      return;
    }

    setSubmitting(true);

    try {
      sessionStorage.setItem(PENDING_PASSWORD_KEY, newPassword);
    } catch {
      // Ignore storage errors if blocked
    }

    const { error } = await supabase.auth.resetPasswordForEmail(userEmail, {
      redirectTo: `${window.location.origin}/auth/callback?next=/settings/password/complete`,
    });

    setSubmitting(false);

    if (error) {
      setErrorMsg(`Could not send verification email: ${error.message}`);
      return;
    }

    router.push(`/settings/password/verify?email=${encodeURIComponent(userEmail)}`);
  }

  if (loading) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f6f6f2",
          color: "#4b5563",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        Loading…
      </main>
    );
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
      <form
        onSubmit={handleCreateNewPassword}
        style={{
          width: "100%",
          maxWidth: 440,
          background: "#ffffff",
          border: "1px solid #e6e6e0",
          borderRadius: 20,
          padding: 32,
          boxShadow: "0 16px 50px rgba(23, 23, 23, 0.05)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "0.18em",
              color: "#6b7280",
            }}
          >
            NOVACO SECURITY
          </span>
          <Link href="/settings" style={{ fontSize: 13, color: "#6b7280", textDecoration: "none" }}>
            Cancel
          </Link>
        </div>

        <h1 style={{ margin: "0 0 8px", fontSize: 26, fontWeight: 800, color: "#111827" }}>
          Set a new password
        </h1>
        <p style={{ margin: "0 0 22px", fontSize: 14, lineHeight: 1.5, color: "#6b7280" }}>
          After you click <strong>Create New Password</strong>, we will send a verification link to{" "}
          <strong style={{ color: "#111827" }}>{userEmail}</strong>.
        </p>

        <label style={labelStyle}>New Password *</label>
        <input
          required
          minLength={8}
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="At least 8 characters"
          style={inputStyle}
        />

        <label style={{ ...labelStyle, marginTop: 16 }}>Confirm New Password *</label>
        <input
          required
          minLength={8}
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your new password"
          style={inputStyle}
        />

        {errorMsg ? (
          <p role="alert" style={{ margin: "14px 0 0", fontSize: 13, lineHeight: 1.5, color: "#b91c1c" }}>
            {errorMsg}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          style={{
            width: "100%",
            marginTop: 22,
            border: 0,
            borderRadius: 10,
            padding: 14,
            background: "#111827",
            color: "#ffffff",
            fontWeight: 650,
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          {submitting ? "Sending verification email…" : "Create New Password"}
        </button>
      </form>
    </main>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  color: "#374151",
  marginBottom: 7,
};

const inputStyle: React.CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  border: "1px solid #d1d5db",
  borderRadius: 10,
  padding: "12px 13px",
  fontSize: 14,
  color: "#111827",
  background: "#ffffff",
};
