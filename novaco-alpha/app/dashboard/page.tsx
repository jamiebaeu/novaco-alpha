"use client";

import { useEffect, useState, FormEvent, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "../../lib/supabase/client";

interface ProfileRow {
  id: string;
  username: string;
  display_name: string | null;
  bio: string | null;
}

interface AffiliateLinkRow {
  id: string;
  title: string;
  description: string | null;
  price_note: string | null;
  image_url: string | null;
  affiliate_url: string;
  clicks: number;
}

interface ConnectedAccountRow {
  id: string;
  provider: string;
  handle: string | null;
  display_name: string | null;
}

export default function DashboardPage() {
  const router = useRouter();
  const [supabase] = useState(() => createSupabaseBrowserClient());

  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [profileStatus, setProfileStatus] = useState<string | null>(null);

  const [links, setLinks] = useState<AffiliateLinkRow[]>([]);
  const [title, setTitle] = useState("");
  const [affiliateUrl, setAffiliateUrl] = useState("");
  const [priceNote, setPriceNote] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [linkStatus, setLinkStatus] = useState<string | null>(null);

  const [accounts, setAccounts] = useState<ConnectedAccountRow[]>([]);

  const refreshLinks = useCallback(
    async (uid: string) => {
      const { data } = await supabase
        .from("affiliate_links")
        .select("id, title, description, price_note, image_url, affiliate_url, clicks")
        .eq("user_id", uid)
        .order("created_at", { ascending: false });
      setLinks((data as AffiliateLinkRow[]) ?? []);
    },
    [supabase]
  );

  const refreshAccounts = useCallback(
    async (uid: string) => {
      const { data } = await supabase
        .from("connected_accounts")
        .select("id, provider, handle, display_name")
        .eq("user_id", uid);
      setAccounts((data as ConnectedAccountRow[]) ?? []);
    },
    [supabase]
  );

  useEffect(() => {
    let active = true;

    async function init() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const currentUser = session?.user ?? null;
      if (!currentUser) {
        if (active) router.replace("/login");
        return;
      }

      if (!active) return;
      setUserId(currentUser.id);
      setUserEmail(currentUser.email ?? null);

      const { data: profileData } = await supabase
        .from("profiles")
        .select("id, username, display_name, bio")
        .eq("id", currentUser.id)
        .maybeSingle<ProfileRow>();

      if (!active) return;

      if (profileData) {
        setUsername(profileData.username ?? "");
        setDisplayName(profileData.display_name ?? "");
        setBio(profileData.bio ?? "");
      } else {
        const fallbackHandle = (currentUser.email?.split("@")[0] || "creator")
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, "");
        setUsername(fallbackHandle);
      }

      await Promise.all([refreshLinks(currentUser.id), refreshAccounts(currentUser.id)]);
      if (active) setLoading(false);
    }

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user && active) {
        router.replace("/login");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router, supabase, refreshLinks, refreshAccounts]);

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setProfileStatus("Saving...");

    const cleanedUsername = username.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!cleanedUsername) {
      setProfileStatus("Please enter a valid username.");
      return;
    }

    const { error } = await supabase.from("profiles").upsert(
      {
        id: userId,
        username: cleanedUsername,
        display_name: displayName.trim() || null,
        bio: bio.trim() || null,
      },
      { onConflict: "id" }
    );

    if (error) {
      setProfileStatus(`Error: ${error.message}`);
    } else {
      setUsername(cleanedUsername);
      setProfileStatus("Profile saved.");
    }
  }

  async function handleAddLink(e: FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setLinkStatus("Adding...");

    const { error } = await supabase.from("affiliate_links").insert({
      user_id: userId,
      title: title.trim(),
      affiliate_url: affiliateUrl.trim(),
      price_note: priceNote.trim() || null,
      description: description.trim() || null,
      image_url: imageUrl.trim() || null,
      clicks: 0,
    });

    if (error) {
      setLinkStatus(`Error: ${error.message}`);
    } else {
      setTitle("");
      setAffiliateUrl("");
      setPriceNote("");
      setDescription("");
      setImageUrl("");
      setLinkStatus("Link added.");
      await refreshLinks(userId);
    }
  }

  async function handleDeleteLink(linkId: string) {
    if (!userId) return;
    await supabase.from("affiliate_links").delete().eq("id", linkId).eq("user_id", userId);
    await refreshLinks(userId);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (loading) {
    return (
      <main style={{ padding: 40, fontFamily: "system-ui" }}>
        Loading dashboard...
      </main>
    );
  }

  const totalClicks = links.reduce((sum, item) => sum + (item.clicks ?? 0), 0);
  const publicUrl = `https://novaco-alpha.vercel.app/${username}`;

  return (
    <main
      style={{
        maxWidth: 820,
        margin: "0 auto",
        padding: "36px 20px",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 28,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 28 }}>Creator Dashboard</h1>
          <p style={{ margin: "4px 0 0", color: "#555", fontSize: 14 }}>
            Signed in as {userEmail} · Total clicks: <strong>{totalClicks}</strong>
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {username ? (
            <a
              href={`/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: "8px 14px",
                borderRadius: 8,
                border: "1px solid #d1d5db",
                textDecoration: "none",
                color: "#111",
              }}
            >
              View Public Page
            </a>
          ) : null}
          <button
            type="button"
            onClick={handleSignOut}
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              border: "1px solid #d1d5db",
              background: "#fff",
              cursor: "pointer",
            }}
          >
            Sign Out
          </button>
        </div>
      </div>

      <section
        style={{
          border: "1px solid #e5e7eb",
          borderRadius: 12,
          padding: 20,
          marginBottom: 28,
        }}
      >
        <h2 style={{ marginTop: 0, fontSize: 18 }}>Public Profile</h2>
        <p style={{ fontSize: 13, color: "#555" }}>
          Public URL: <a href={publicUrl}>{publicUrl}</a>
        </p>
        <form onSubmit={handleSaveProfile} style={{ display: "grid", gap: 12 }}>
          <input
            placeholder="Username (e.g. jamiebaeu)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
          />
          <input
            placeholder="Display Name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
          />
          <textarea
            placeholder="Short creator bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={2}
            style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="submit"
              style={{
                padding: "10px 16px",
                borderRadius: 8,
                border: "none",
                background: "#111",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              Save Profile
            </button>
            {profileStatus ? <span style={{ fontSize: 14 }}>{profileStatus}</span> : null}
          </div>
        </form>
      </section>

      <section
        style={{
          border: "1px solid #e5e7eb",
          borderRadius: 12,
          padding: 20,
          marginBottom: 28,
        }}
      >
        <h2 style={{ marginTop: 0, fontSize: 18 }}>Connected Accounts</h2>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
          <a
            href="/api/oauth/twitch/start"
            style={{
              padding: "9px 14px",
              borderRadius: 8,
              background: "#6441a5",
              color: "#fff",
              textDecoration: "none",
              fontSize: 14,
            }}
          >
            Connect Twitch
          </a>
        </div>
        {accounts.length === 0 ? (
          <p style={{ color: "#666", fontSize: 14, margin: 0 }}>
            No social accounts connected yet.
          </p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {accounts.map((acc) => (
              <li key={acc.id} style={{ marginBottom: 6 }}>
                <strong>{acc.provider}</strong>: {acc.display_name || acc.handle || "Connected"}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        style={{
          border: "1px solid #e5e7eb",
          borderRadius: 12,
          padding: 20,
          marginBottom: 28,
        }}
      >
        <h2 style={{ marginTop: 0, fontSize: 18 }}>Add Affiliate Link</h2>
        <form onSubmit={handleAddLink} style={{ display: "grid", gap: 12 }}>
          <input
            placeholder="Product Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
          />
          <input
            placeholder="Affiliate URL (https://...) *"
            value={affiliateUrl}
            onChange={(e) => setAffiliateUrl(e.target.value)}
            required
            style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <input
              placeholder="Price Note (e.g. $49)"
              value={priceNote}
              onChange={(e) => setPriceNote(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
            />
            <input
              placeholder="Image URL (optional)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
            />
          </div>
          <input
            placeholder="Short description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="submit"
              style={{
                padding: "10px 16px",
                borderRadius: 8,
                border: "none",
                background: "#111",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              Add Link
            </button>
            {linkStatus ? <span style={{ fontSize: 14 }}>{linkStatus}</span> : null}
          </div>
        </form>
      </section>

      <section
        style={{
          border: "1px solid #e5e7eb",
          borderRadius: 12,
          padding: 20,
        }}
      >
        <h2 style={{ marginTop: 0, fontSize: 18 }}>Your Saved Links ({links.length})</h2>
        {links.length === 0 ? (
          <p style={{ color: "#666", fontSize: 14 }}>No affiliate links added yet.</p>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {links.map((item) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  padding: 12,
                  border: "1px solid #eee",
                  borderRadius: 8,
                }}
              >
                <div>
                  <strong>{item.title}</strong>
                  <div style={{ fontSize: 13, color: "#555" }}>
                    Clicks: <strong>{item.clicks ?? 0}</strong> ·{" "}
                    <a href={item.affiliate_url} target="_blank" rel="noopener noreferrer">
                      {item.affiliate_url}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteLink(item.id)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 6,
                    border: "1px solid #fca5a5",
                    background: "#fef2f2",
                    color: "#b91c1c",
                    cursor: "pointer",
                  }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
