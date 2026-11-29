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

  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [profileStatus, setProfileStatus] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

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

        {/* Public Profile & Handle */}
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

        {/* Password Card with Change Password Button */}
        <section style={cardStyle}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <div>
              <h2 style={sectionTitleStyle}>Password</h2>
              <p style={{ margin: 0, fontSize: 13, color: "#6b7280" }}>
                Linked account: <strong>{userEmail}</strong>. You will verify via email link after choosing a new password.
              </p>
            </div>

            <Link
              href="/settings/password"
              style={{
                padding: "11px 18px",
                borderRadius: 10,
                background: "#111827",
                color: "#ffffff",
                textDecoration: "none",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              Change Password
            </Link>
          </div>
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
