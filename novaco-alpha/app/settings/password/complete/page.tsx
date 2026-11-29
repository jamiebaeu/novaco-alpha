"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "../../../../lib/supabase/client";
import { PENDING_PASSWORD_KEY } from "../page";

export default function CompletePasswordChangePage() {
  const [supabase] = useState(() => createSupabaseBrowserClient());

  const [status, setStatus] = useState<"verifying" | "done" | "needs_input" | "error">("verifying");
  const [message, setMessage] = useState("Verifying your email link and updating your password…");
  const [manualPassword, setManualPassword] = useState("");
  const [manualConfirm, setManualConfirm] = useState("");

  useEffect(() => {
    let active = true;

    async function applyPendingPassword() {
      let pending = "";
      try {
        pending = sessionStorage.getItem(PENDING_PASSWORD_KEY) || "";
      } catch {
        pending = "";
      }

      if (!pending) {
        if (active) {
          setStatus("needs_input");
          setMessage("Your email link is verified. Enter your new password below to finish.");
        }
        return;
      }

      const { error } = await supabase.auth.updateUser({ password: pending });

      try {
        sessionStorage.removeItem(PENDING_PASSWORD_KEY);
      } catch {
        // Ignore storage errors
      }

      if (!active) return;

      if (error) {
        setStatus("error");
        setMessage(`Could not update password: ${error.message}`);
        return;
      }

      setStatus("done");
      setMessage("Your email link was verified and your password has been changed.");
    }

    applyPendingPassword();
    return () => {
      active = false;
    };
  }, [supabase]);

  async function handleManualFinish(e: FormEvent) {
    e.preventDefault();
    if (manualPassword.length < 8) {
      setMessage("Password must be at least 8 characters.");
      return;
    }
    if (manualPassword !== manualConfirm) {
      setMessage("Passwords do not match.");
      return;
    }

    setStatus("verifying");
    setMessage("Saving your new password…");

    const { error } = await supabase.auth.updateUser({ password: manualPassword });
    if (error) {
      setStatus("error");
      setMessage(`Could not update password: ${error.message}`);
      return;
    }

    setStatus("done");
    setMessage("Your email link was verified and your password has been changed.");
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
          maxWidth: 440,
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
            marginBottom: 14,
          }}
        >
          PASSWORD VERIFICATION
        </div>

        <h1 style={{ margin: "0 0 10px", fontSize: 26, fontWeight: 800, color: "#111827" }}>
          {status === "done"
            ? "Password changed"
            : status === "needs_input"
            ? "Confirm new password"
            : status === "error"
            ? "Verification issue"
            : "Verifying…"}
        </h1>

        <p style={{ margin: "0 0 22px", fontSize: 14, lineHeight: 1.6, color: "#4b5563" }}>
          {message}
        </p>

        {status === "needs_input" ? (
          <form onSubmit={handleManualFinish} style={{ display: "grid", gap: 12, marginBottom: 20 }}>
            <input
              required
              minLength={8}
              type="password"
              value={manualPassword}
              onChange={(e) => setManualPassword(e.target.value)}
              placeholder="New password (at least 8 characters)"
              style={inputStyle}
            />
            <input
              required
              minLength={8}
              type="password"
              value={manualConfirm}
              onChange={(e) => setManualConfirm(e.target.value)}
              placeholder="Confirm new password"
              style={inputStyle}
            />
            <button
              type="submit"
              style={{
                border: 0,
                borderRadius: 10,
                padding: 13,
                background: "#111827",
                color: "#ffffff",
                fontWeight: 650,
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Finish Password Change
            </button>
          </form>
        ) : null}

        <Link
          href="/settings"
          style={{
            display: "inline-block",
            padding: "11px 18px",
            borderRadius: 10,
            border: "1px solid #d1d5db",
            background: status === "done" ? "#111827" : "#ffffff",
            color: status === "done" ? "#ffffff" : "#111827",
            textDecoration: "none",
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          Back to Settings
        </Link>
      </div>
    </main>
  );
}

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
