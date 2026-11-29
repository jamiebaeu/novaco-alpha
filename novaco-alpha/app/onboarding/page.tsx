"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "../../lib/supabase/client";

export default function OnboardingPage() {
  const router = useRouter();
  const [supabase] = useState(() => createSupabaseBrowserClient());

  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        if (active) router.replace("/login?mode=login");
        return;
      }

      if (!active) return;
      setUserId(session.user.id);

      const { data: existing } = await supabase
        .from("profiles")
        .select("username, display_name, bio")
        .eq("id", session.user.id)
        .maybeSingle();

      if (!active) return;

      if (existing) {
        setUsername(existing.username ?? "");
        setDisplayName(existing.display_name ?? "");
        setBio(existing.bio ?? "");
      } else {
        const suggested = (session.user.email?.split("@")[0] || "")
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, "");
        setUsername(suggested);
      }

      setLoading(false);
    }

    loadUser();
    return () => {
      active = false;
    };
  }, [router, supabase]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!userId) return;

    const cleanedHandle = username
      .trim()
      .toLowerCase()
      .replace(/^@/, "")
      .replace(/[^a-z0-9_-]/g, "");

    if (cleanedHandle.length < 2) {
      setStatus("Choose a handle with at least 2 characters (letters, numbers, _ or -).");
      return;
    }

    setSaving(true);
    setStatus(null);

    // Check if another user already owns this username
    const { data: conflict } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", cleanedHandle)
      .neq("id", userId)
      .maybeSingle();

    if (conflict) {
      setSaving(false);
      setStatus(`@${cleanedHandle} is already taken. Try another handle.`);
      return;
    }

    const { error } = await supabase.from("profiles").upsert(
      {
        id: userId,
        username: cleanedHandle,
        display_name: displayName.trim() || cleanedHandle,
        bio: bio.trim() || null,
      },
      { onConflict: "id" }
    );

    setSaving(false);

    if (error) {
      setStatus(`Could not save profile: ${error.message}`);
      return;
    }

    router.replace("/dashboard");
    router.refresh();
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
        Setting up your profile…
      </main>
    );
  }

  const previewHandle =
    username.trim().toLowerCase().replace(/^@/, "").replace(/[^a-z0-9_-]/g, "") || "your-handle";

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
        onSubmit={handleSubmit}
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
            fontSize: 12,
            letterSpacing: 3,
            fontWeight: 800,
            color: "#6b7280",
            marginBottom: 18,
          }}
        >
          NOVACO · STEP 2 OF 2
        </div>

        <h1 style={{ fontSize: 28, margin: "0 0 8px", color: "#111827" }}>
          Claim your @username
        </h1>
        <p style={{ color: "#6b7280", margin: "0 0 24px", fontSize: 14, lineHeight: 1.5 }}>
          Your storefront will live at{" "}
          <strong style={{ color: "#111827" }}>novaco-alpha.vercel.app/{previewHandle}</strong>.
        </p>

        <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 7, color: "#374151" }}>
          @Username / Handle *
        </label>
        <input
          required
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="yourhandle"
          style={field}
        />

        <label style={{ display: "block", fontSize: 13, fontWeight: 600, margin: "16px 0 7px", color: "#374151" }}>
          Display Name (optional)
        </label>
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="How your name appears on your page"
          style={field}
        />

        <label style={{ display: "block", fontSize: 13, fontWeight: 600, margin: "16px 0 7px", color: "#374151" }}>
          Short Bio (optional)
        </label>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell visitors what you create or recommend..."
          style={{ ...field, resize: "vertical" }}
        />

        {status ? (
          <p role="status" style={{ color: "#9a3412", fontSize: 13, lineHeight: 1.5, margin: "14px 0 0" }}>
            {status}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={saving}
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
          {saving ? "Saving handle…" : "Finish & Go to Dashboard"}
        </button>
      </form>
    </main>
  );
}

const field: React.CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  border: "1px solid #d1d5db",
  borderRadius: 10,
  padding: "12px 13px",
  fontSize: 14,
  color: "#111827",
  background: "#ffffff",
};
