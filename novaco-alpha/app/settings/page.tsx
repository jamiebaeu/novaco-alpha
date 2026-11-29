"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createSupabaseBrowserClient } from "../../lib/supabase/client";

export default function SettingsPage() {
  const router = useRouter();
  const [supabase] = useState(() => createSupabaseBrowserClient());

  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");

  // Profile fields
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [profileStatus, setProfileStatus] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Password & verification fields
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);
  const [verifyStatus, setVerifyStatus] = useState<string | null>(null);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [sendingVerify, setSendingVerify] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        if (active) router.replace("/login?mode=login");
        return;
      }

      if (!active) return;
      setUserId(session.user.id);
      setUserEmail(session.user.email ?? "");

      const { data: profile } = await supabase
        .from("profiles")
        .select("username, bio")
        .eq("id", session.user.id)
        .maybeSingle();

      if (!active) return;

      if (profile) {
        setUsername(profile.username ?? "");
        setBio(profile.bio ?? "");
      }

      setLoading(false);
    }

    loadSettings();
    return () => {
      active = false;
    };
  }, [router, supabase]);

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (!userId) return;

    const cleanedHandle = username
      .trim()
      .toLowerCase()
      .replace(/^@/, "")
      .replace(/[^a-z0-9_-]/g, "");

    if (cleanedHandle.length < 2) {
      setProfileStatus("Username must be at least 2 characters (letters, numbers, _ or -).");
      return;
    }

    setSavingProfile(true);
    setProfileStatus(null);

    const { data: conflict } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", cleanedHandle)
      .neq("id", userId)
      .maybeSingle();

    if (conflict) {
      setSavingProfile(false);
      setProfileStatus(`@${cleanedHandle} is already taken. Try another username.`);
      return;
    }

    const { error } = await supabase.from("profiles").upsert(
      {
        id: userId,
        username: cleanedHandle,
        display_name: cleanedHandle,
        bio: bio.trim() || null,
      },
      { onConflict: "id" }
    );

    setSavingProfile(false);

    if (error) {
      setProfileStatus(`Error: ${error.message}`);
    } else {
      setUsername(cleanedHandle);
      setProfileStatus("Username and bio updated.");
    }
  }

  async function handleSendVerificationEmail() {
    if (!userEmail) return;
    setSendingVerify(true);
    setVerifyStatus(null);

    // Sends a verification/reset link to the creator's email pointing back to /settings
    const { error } = await supabase.auth.resetPasswordForEmail(userEmail, {
      redirectTo: `${window.location.origin}/auth/callback?next=/settings`,
    });

    setSendingVerify(false);

    if (error) {
      setVerifyStatus(`Error: ${error.message}`);
    } else {
      setVerifyStatus(`Verification link sent to ${userEmail}. Check your inbox.`);
    }
  }

  async function handleUpdatePassword(e: FormEvent) {
    e.preventDefault();
    setPasswordStatus(null);

    if (newPassword.length < 8) {
      setPasswordStatus("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordStatus("New password and confirmation do not match.");
      return;
    }

    setUpdatingPassword(true);

    const payload: { password: string; nonce?: string } = {
      password: newPassword,
    };
    if (verificationCode.trim()) {
      payload.nonce = verificationCode.trim();
    }

    const { error } = await supabase.auth.updateUser(payload);

    setUpdatingPassword(false);

    if (error) {
      setPasswordStatus(
        `${error.message} (Tip: click "Send Verification Email" first if your session needs re-verification.)`
      );
      return;
    }

    setNewPassword("");
    setConfirmPassword("");
    setVerificationCode("");
    setPasswordStatus("Password updated successfully.");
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
        Loading settings…
      </main>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f6f6f2",
        color: "#111827",
        fontFamily: "system-ui, -apple-system, sans-serif",
        padding: "32px 20px 80px",
      }}
    >
      <div style={{ maxWidth: 680, margin: "0 auto" }}>
        {/* Header */}
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginBottom: 28,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "#6b7280",
                marginBottom: 4,
              }}
            >
              NOVACO SETTINGS
            </div>
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Account Settings</h1>
          </div>

          <Link
            href="/dashboard"
            style={{
              padding: "10px 16px",
              borderRadius: 10,
              border: "1px solid #d1d5db",
              background: "#ffffff",
              color: "#111827",
              textDecoration: "none",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Back to Dashboard
          </Link>
        </header>

        {/* Section 1: Username & Bio */}
        <section style={{ ...cardStyle, marginBottom: 24 }}>
          <h2 style={sectionTitleStyle}>Public Profile &amp; Handle</h2>
          <p style={sectionHintStyle}>
            Your storefront is live at{" "}
            <strong>novaco-alpha.vercel.app/{username || "your-username"}</strong>
          </p>

          <form onSubmit={handleSaveProfile} style={{ display: "grid", gap: 14 }}>
            <div>
              <label style={labelStyle}>@Username *</label>
              <input
                required
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="yourhandle"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Bio (visible on your storefront)</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell visitors what you create or recommend..."
                style={{ ...inputStyle, resize: "vertical" }}
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button type="submit" disabled={savingProfile} style={primaryButtonStyle}>
                {savingProfile ? "Saving…" : "Save Profile Changes"}
              </button>
              {profileStatus ? (
                <span style={{ fontSize: 13, color: "#374151" }}>{profileStatus}</span>
              ) : null}
            </div>
          </form>
        </section>

        {/* Section 2: Security & Password Change */}
        <section style={cardStyle}>
          <h2 style={sectionTitleStyle}>Password &amp; Email Verification</h2>
          <p style={sectionHintStyle}>
            Signed in as <strong>{userEmail}</strong>. Send a verification email link first or confirm your new password below.
          </p>

          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: "#fafaf8",
              border: "1px solid #e5e7eb",
              marginBottom: 18,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            <div style={{ fontSize: 13, color: "#4b5563" }}>
              Verify ownership via email before updating your password:
            </div>
            <button
              type="button"
              onClick={handleSendVerificationEmail}
              disabled={sendingVerify}
              style={{
                padding: "8px 14px",
                borderRadius: 9,
                border: "1px solid #d1d5db",
                background: "#ffffff",
                color: "#111827",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {sendingVerify ? "Sending…" : "Send Verification Link"}
            </button>
          </div>

          {verifyStatus ? (
            <p style={{ fontSize: 13, color: "#166534", margin: "0 0 16px" }}>{verifyStatus}</p>
          ) : null}

          <form onSubmit={handleUpdatePassword} style={{ display: "grid", gap: 14 }}>
            <div>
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
            </div>

            <div>
              <label style={labelStyle}>Confirm New Password *</label>
              <input
                required
                minLength={8}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Verification Code (optional, if emailed a 6-digit code)</label>
              <input
                type="text"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                placeholder="Enter code if required"
                style={inputStyle}
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button type="submit" disabled={updatingPassword} style={primaryButtonStyle}>
                {updatingPassword ? "Updating…" : "Update Password"}
              </button>
              {passwordStatus ? (
                <span style={{ fontSize: 13, color: "#374151" }}>{passwordStatus}</span>
              ) : null}
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

const cardStyle: React.CSSProperties = {
  background: "#ffffff",
  border: "1px solid #e6e6e0",
  borderRadius: 16,
  padding: 24,
  boxShadow: "0 4px 20px rgba(17, 24, 39, 0.03)",
};

const sectionTitleStyle: React.CSSProperties = {
  margin: "0 0 4px",
  fontSize: 18,
  fontWeight: 700,
  color: "#111827",
};

const sectionHintStyle: React.CSSProperties = {
  margin: "0 0 18px",
  fontSize: 13,
  color: "#6b7280",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: "#374151",
  marginBottom: 6,
};

const inputStyle: React.CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  padding: "11px 12px",
  borderRadius: 9,
  border: "1px solid #d1d5db",
  fontSize: 14,
  background: "#ffffff",
  color: "#111827",
};

const primaryButtonStyle: React.CSSProperties = {
  padding: "10px 16px",
  borderRadius: 9,
  border: "none",
  background: "#111827",
  color: "#ffffff",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
};
