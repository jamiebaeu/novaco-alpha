import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export default async function PublicCreatorPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const cleanUsername = decodeURIComponent(username).toLowerCase();

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // 1. Look up the creator profile by username
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio")
    .eq("username", cleanUsername)
    .single();

if (!profile) {
  return (
    <main style={{ padding: 40, fontFamily: "system-ui" }}>
      <h1>Route works! No profile found for: {cleanUsername}</h1>
    </main>
  );
}

  // 2. Fetch all affiliate links saved by this creator
  const { data: links } = await supabase
    .from("affiliate_links")
    .select("id, title, description, price_note, image_url, affiliate_url")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false });

  return (
    <main style={{ maxWidth: 680, margin: "0 auto", padding: "48px 20px", fontFamily: "system-ui, sans-serif" }}>
      <header style={{ textAlign: "center", marginBottom: 36 }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            background: "#111",
            color: "#fff",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 24,
            fontWeight: 700,
            marginBottom: 12,
          }}
        >
          {(profile.display_name || profile.username)[0].toUpperCase()}
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 700, margin: "0 0 6px" }}>
          {profile.display_name || `@${profile.username}`}
        </h1>
        <p style={{ color: "#666", margin: "0 0 8px", fontSize: 14 }}>@{profile.username}</p>
        {profile.bio && <p style={{ color: "#333", maxWidth: 480, margin: "0 auto" }}>{profile.bio}</p>}
      </header>

      <section style={{ display: "grid", gap: 16 }}>
        {!links || links.length === 0 ? (
          <p style={{ textAlign: "center", color: "#777" }}>
            No affiliate links published yet.
          </p>
        ) : (
          links.map((item) => (
            <a
              key={item.id}
              href={`/api/out/${item.id}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: 16,
                borderRadius: 12,
                border: "1px solid #e5e7eb",
                textDecoration: "none",
                color: "inherit",
                background: "#fff",
              }}
            >
              {item.image_url && (
                <img
                  src={item.image_url}
                  alt={item.title}
                  style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 8, flexShrink: 0 }}
                />
              )}
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <strong style={{ fontSize: 16 }}>{item.title}</strong>
                  {item.price_note && (
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#111", background: "#f3f4f6", padding: "3px 8px", borderRadius: 6 }}>
                      {item.price_note}
                    </span>
                  )}
                </div>
                {item.description && (
                  <p style={{ margin: "6px 0 0", fontSize: 14, color: "#555" }}>{item.description}</p>
                )}
              </div>
            </a>
          ))
        )}
      </section>
    </main>
  );
}
