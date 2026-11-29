"use client";

import { useEffect, useState, FormEvent, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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

const SOCIAL_PLATFORMS = [
  {
    id: "twitch",
    name: "Twitch",
    description: "Channel handle & stream identity",
    connectHref: "/api/oauth/twitch/start",
    ready: true,
    accent: "#6441a5",
  },
  {
    id: "youtube",
    name: "YouTube",
    description: "Channel stats & creator profile",
    connectHref: null,
    ready: false,
    accent: "#dc2626",
  },
  {
    id: "tiktok",
    name: "TikTok",
    description: "Creator handle & profile sync",
    connectHref: null,
    ready: false,
    accent: "#111827",
  },
  {
    id: "instagram",
    name: "Instagram",
    description: "Creator account & social badge",
    connectHref: null,
    ready: false,
    accent: "#be185d",
  },
] as const;

export default function DashboardPage() {
  const router = useRouter();
  const [supabase] = useState(() => createSupabaseBrowserClient());

  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Profile state
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [profileStatus, setProfileStatus] = useState<string | null>(null);

  // Links state
  const [links, setLinks] = useState<AffiliateLinkRow[]>([]);
  const [title, setTitle] = useState("");
  const [affiliateUrl, setAffiliateUrl] = useState("");
  const [priceNote, setPriceNote] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [linkStatus, setLinkStatus] = useState<string | null>(null);

  // Connected accounts state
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
        if (active) router.replace("/login?mode=login");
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
        router.replace("/login?mode=login");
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
    setProfileStatus("Saving changes...");

    const cleanedUsername = username.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!cleanedUsername) {
      setProfileStatus("Enter a valid username using letters or numbers.");
      return;
    }

    const { error } = await supabase.from("profiles").upsert(
      {
        id: userId,
        username: cleanedUsername,
        display_name: displayName.trim() || cleanedUsername,
        bio: bio.trim() || null,
      },
      { onConflict: "id" }
    );

    if (error) {
      setProfileStatus(`Error: ${error.message}`);
    } else {
      setUsername(cleanedUsername);
      setProfileStatus("Profile updated.");
    }
  }

  async function handleAddLink(e: FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setLinkStatus("Saving link...");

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
      setLinkStatus("Affiliate link published.");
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
    router.replace("/login?mode=login");
  }

  function handleCopyPublicUrl() {
    if (!username || typeof navigator === "undefined") return;
    navigator.clipboard.writeText(`https://novaco-alpha.vercel.app/${username}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }

  if (loading) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f7f7f5",
          fontFamily: "system-ui, -apple-system, sans-serif",
          color: "#4b5563",
        }}
      >
        Loading your creator workspace...
      </main>
    );
  }

  const totalClicks = links.reduce((sum, item) => sum + (item.clicks ?? 0), 0);
  const publicUrl = `https://novaco-alpha.vercel.app/${username || "creator"}`;

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f6f6f2",
        color: "#111827",
        fontFamily: "system-ui, -apple-system, sans-serif",
        padding: "32px 24px 64px",
      }}
    >
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        {/* Top Header */}
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "#6b7280",
                marginBottom: 6,
              }}
            >
              NOVACO STUDIO
            </div>
            <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, letterSpacing: "-0.02em" }}>
              @{username || "creator"}
            </h1>
            <p style={{ margin: "6px 0 0", fontSize: 14, color: "#6b7280" }}>
              {userEmail}
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={handleCopyPublicUrl}
              style={{
                padding: "10px 14px",
                borderRadius: 10,
                border: "1px solid #d1d5db",
                background: "#ffffff",
                color: "#111827",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {copiedLink ? "Link Copied" : "Copy Public URL"}
            </button>
            {username ? (
              <a
                href={`/${username}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: "10px 16px",
                  borderRadius: 10,
                  background: "#111827",
                  color: "#ffffff",
                  textDecoration: "none",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                Open Public Page
              </a>
            ) : null}
            <Link
              href="/settings"
              style={{
                padding: "10px 14px",
                borderRadius: 10,
                border: "1px solid #d1d5db",
                background: "#ffffff",
                color: "#111827",
                textDecoration: "none",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              Settings
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              style={{
                padding: "10px 14px",
                borderRadius: 10,
                border: "1px solid #e5e7eb",
                background: "#ffffff",
                color: "#4b5563",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Sign Out
            </button>
          </div>
        </header>

        {!accounts.length ? (
          <section style={{...cardStyle,marginBottom:20,border:"1px solid #dce6f2",background:"#f1f6fc"}}>
            <div style={{fontWeight:700,fontSize:16,color:"#172b4d",marginBottom:5}}>Connect your social accounts</div>
            <p style={{margin:"0 0 12px",fontSize:13,color:"#64748b"}}>Social audience and performance analytics will appear here once you connect an account. We won't display placeholder metrics.</p>
            <Link href="/settings" style={{display:"inline-block",padding:"10px 14px",borderRadius:9,background:"#397fdb",color:"#fff",textDecoration:"none",fontWeight:650,fontSize:13}}>Link accounts in Settings</Link>
          </section>
        ) : null}

        {/* Live Metrics Row */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 14,
            marginBottom: 24,
          }}
        >
          <div style={cardStyle}>
            <div style={metricLabelStyle}>TOTAL CLICKS</div>
            <div style={metricValueStyle}>{totalClicks.toLocaleString()}</div>
            <div style={metricSubStyle}>Tracked via /api/out/[id]</div>
          </div>
          <div style={cardStyle}>
            <div style={metricLabelStyle}>ACTIVE LINKS</div>
            <div style={metricValueStyle}>{links.length}</div>
            <div style={metricSubStyle}>Shown on /{username || "username"}</div>
          </div>
          <div style={cardStyle}>
            <div style={metricLabelStyle}>CONNECTED CHANNELS</div>
            <div style={metricValueStyle}>{accounts.length} / 4</div>
            <div style={metricSubStyle}>Twitch, YouTube, TikTok, IG</div>
          </div>
        </section>

        {/* Main 2-Column Workspace */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: 20,
            marginBottom: 24,
          }}
        >
          {/* Creator profile summary — edits live in Settings */}
          <section style={{ ...cardStyle, background: "linear-gradient(135deg,#172b4d,#264a76)", color: "#fff" }}>
            <h2 style={{ ...sectionTitleStyle, color: "#fff" }}>Your creator page</h2>
            <p style={{ ...sectionHintStyle, color: "rgba(255,255,255,.72)" }}>Your public Novaco storefront is ready to share.</p>
            <div style={{fontSize:24,fontWeight:750,marginBottom:8}}>@{username || "creator"}</div>
            <div style={{fontSize:13,color:"rgba(255,255,255,.75)",marginBottom:18}}>{displayName || "Creator"}{bio ? " · "+bio : ""}</div>
            <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
              <a href={publicUrl} target="_blank" rel="noopener noreferrer" style={{padding:"10px 14px",borderRadius:10,background:"#fff",color:"#172b4d",fontWeight:650,fontSize:13,textDecoration:"none"}}>View storefront ↗</a>
              <Link href="/settings" style={{padding:"10px 14px",borderRadius:10,border:"1px solid rgba(255,255,255,.3)",color:"#fff",fontWeight:600,fontSize:13,textDecoration:"none"}}>Edit profile in Settings</Link>
            </div>
          </section>

          {/* Add Affiliate Link Card */}
          <section style={cardStyle}>
            <h2 style={sectionTitleStyle}>Add Affiliate Link</h2>
            <p style={sectionHintStyle}>
              Add products or gear to your public storefront with click tracking.
            </p>
            <form onSubmit={handleAddLink} style={{ display: "grid", gap: 12 }}>
              <div>
                <label style={labelStyle}>Item Title *</label>
                <input
                  placeholder="e.g. Sony WH-1000XM5 Headphones"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Affiliate URL *</label>
                <input
                  placeholder="https://..."
                  value={affiliateUrl}
                  onChange={(e) => setAffiliateUrl(e.target.value)}
                  required
                  style={inputStyle}
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label style={labelStyle}>Price / Tag</label>
                  <input
                    placeholder="$299 or 15% off"
                    value={priceNote}
                    onChange={(e) => setPriceNote(e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Image URL</label>
                  <input
                    placeholder="https://..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Description</label>
                <input
                  placeholder="Why you use or recommend it"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4 }}>
                <button type="submit" style={primaryButtonStyle}>
                  Add to Storefront
                </button>
                {linkStatus ? (
                  <span style={{ fontSize: 13, color: "#374151" }}>{linkStatus}</span>
                ) : null}
              </div>
            </form>
          </section>
        </div>

        {/* Social Integrations Grid (All 4 Platforms) */}
        <section style={{ ...cardStyle, marginBottom: 24 }}>
          <h2 style={sectionTitleStyle}>Connected Social Platforms</h2>
          <p style={sectionHintStyle}>
            Link your creator accounts to sync handles and profile metadata.
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 14,
            }}
          >
            {SOCIAL_PLATFORMS.map((platform) => {
              const linked = accounts.find(
                (a) => a.provider.toLowerCase() === platform.id
              );

              return (
                <div
                  key={platform.id}
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: 14,
                    padding: 16,
                    background: "#fafaf8",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        marginBottom: 8,
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: 15 }}>{platform.name}</span>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: "3px 8px",
                          borderRadius: 999,
                          background: linked ? "#dcfce7" : "#f3f4f6",
                          color: linked ? "#166534" : "#4b5563",
                        }}
                      >
                        {linked ? "Connected" : platform.ready ? "Ready" : "Setup Pending"}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: 13, color: "#6b7280" }}>
                      {linked
                        ? `@${linked.handle || linked.display_name || platform.name}`
                        : platform.description}
                    </p>
                  </div>

                  {platform.ready && platform.connectHref ? (
                    <a
                      href={platform.connectHref}
                      style={{
                        display: "inline-block",
                        textAlign: "center",
                        padding: "9px 12px",
                        borderRadius: 9,
                        background: platform.accent,
                        color: "#ffffff",
                        textDecoration: "none",
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    >
                      {linked ? `Reconnect ${platform.name}` : `Connect ${platform.name}`}
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      style={{
                        padding: "9px 12px",
                        borderRadius: 9,
                        border: "1px solid #e5e7eb",
                        background: "#f3f4f6",
                        color: "#9ca3af",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "not-allowed",
                      }}
                    >
                      OAuth Route Next
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Published Affiliate Links List */}
        <section style={cardStyle}>
          <h2 style={sectionTitleStyle}>Published Affiliate Links ({links.length})</h2>
          {links.length === 0 ? (
            <p style={{ color: "#6b7280", fontSize: 14, margin: 0 }}>
              No links added yet. Use the form above to publish your first item.
            </p>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {links.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 16,
                    flexWrap: "wrap",
                    padding: 14,
                    borderRadius: 12,
                    border: "1px solid #e5e7eb",
                    background: "#ffffff",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 8,
                          objectFit: "cover",
                          flexShrink: 0,
                        }}
                      />
                    ) : null}
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <strong style={{ fontSize: 15 }}>{item.title}</strong>
                        {item.price_note ? (
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              padding: "2px 8px",
                              borderRadius: 6,
                              background: "#f3f4f6",
                              color: "#111827",
                            }}
                          >
                            {item.price_note}
                          </span>
                        ) : null}
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            padding: "2px 8px",
                            borderRadius: 6,
                            background: "#eef2ff",
                            color: "#3730a3",
                          }}
                        >
                          {item.clicks ?? 0} clicks
                        </span>
                      </div>
                      {item.description ? (
                        <div style={{ fontSize: 13, color: "#4b5563", marginTop: 3 }}>
                          {item.description}
                        </div>
                      ) : null}
                      <div style={{ fontSize: 12, color: "#6b7280", marginTop: 3 }}>
                        <a
                          href={item.affiliate_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: "#4b5563" }}
                        >
                          {item.affiliate_url}
                        </a>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteLink(item.id)}
                    style={{
                      padding: "7px 12px",
                      borderRadius: 8,
                      border: "1px solid #fecaca",
                      background: "#fef2f2",
                      color: "#b91c1c",
                      fontSize: 13,
                      fontWeight: 600,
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
      </div>
    </main>
  );
}

const cardStyle: React.CSSProperties = {
  background: "#ffffff",
  border: "1px solid #e6e6e0",
  borderRadius: 16,
  padding: 22,
  boxShadow: "0 4px 20px rgba(17, 24, 39, 0.03)",
};

const sectionTitleStyle: React.CSSProperties = {
  margin: "0 0 4px",
  fontSize: 18,
  fontWeight: 700,
  color: "#111827",
};

const sectionHintStyle: React.CSSProperties = {
  margin: "0 0 16px",
  fontSize: 13,
  color: "#6b7280",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: "#374151",
  marginBottom: 5,
};

const inputStyle: React.CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  padding: "10px 12px",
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

const metricLabelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: "0.08em",
  color: "#6b7280",
};

const metricValueStyle: React.CSSProperties = {
  fontSize: 26,
  fontWeight: 800,
  marginTop: 6,
  color: "#111827",
};

const metricSubStyle: React.CSSProperties = {
  fontSize: 12,
  color: "#6b7280",
  marginTop: 4,
};
