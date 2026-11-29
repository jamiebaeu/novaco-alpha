import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ username: string }>;
}

export default async function CreatorStorefrontPage({ params }: PageProps) {
  const { username } = await params;
  const cleanUsername = decodeURIComponent(username).toLowerCase();

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio")
    .eq("username", cleanUsername)
    .maybeSingle();

  if (!profile) {
    notFound();
  }

  const [{ data: links }, { data: accounts }] = await Promise.all([
    supabase
      .from("affiliate_links")
      .select("id, title, description, price_note, image_url, affiliate_url")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("connected_accounts")
      .select("id, provider, handle, display_name")
      .eq("user_id", profile.id),
  ]);

  const items = links ?? [];
  const connected = accounts ?? [];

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
        {/* Top Bar */}
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 36,
          }}
        >
          <Link
            href="/"
            style={{
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: "0.2em",
              color: "#6b7280",
              textDecoration: "none",
            }}
          >
            NOVACO
          </Link>
          <Link
            href="/login?mode=signup"
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "#374151",
              textDecoration: "none",
              padding: "6px 12px",
              borderRadius: 999,
              border: "1px solid #d1d5db",
              background: "#ffffff",
            }}
          >
            Create your page
          </Link>
        </header>

        {/* Creator Header: Username as Account Name + Visible Bio */}
        <section
          style={{
            background: "#ffffff",
            border: "1px solid #e6e6e0",
            borderRadius: 20,
            padding: 28,
            marginBottom: 24,
            boxShadow: "0 6px 24px rgba(17, 24, 39, 0.03)",
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "#111827",
              color: "#ffffff",
              display: "grid",
              placeItems: "center",
              fontSize: 22,
              fontWeight: 800,
              marginBottom: 16,
              textTransform: "uppercase",
            }}
          >
            {profile.username.slice(0, 1)}
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: "#111827",
            }}
          >
            @{profile.username}
          </h1>

          {profile.bio ? (
            <p
              style={{
                margin: "10px 0 0",
                fontSize: 15,
                lineHeight: 1.6,
                color: "#4b5563",
                whiteSpace: "pre-line",
              }}
            >
              {profile.bio}
            </p>
          ) : null}

          {connected.length > 0 ? (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
              {connected.map((acc) => (
                <span
                  key={acc.id}
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    padding: "5px 10px",
                    borderRadius: 999,
                    background: "#f3f4f6",
                    color: "#374151",
                    textTransform: "capitalize",
                  }}
                >
                  {acc.provider}: @{acc.handle || acc.display_name || profile.username}
                </span>
              ))}
            </div>
          ) : null}
        </section>

        {/* Product / Affiliate Links */}
        <section style={{ display: "grid", gap: 14 }}>
          {items.length === 0 ? (
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #e6e6e0",
                borderRadius: 16,
                padding: 28,
                textAlign: "center",
                color: "#6b7280",
                fontSize: 14,
              }}
            >
              No recommendations posted yet.
            </div>
          ) : (
            items.map((item) => (
              <a
                key={item.id}
                href={`/api/out/${item.id}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                  background: "#ffffff",
                  border: "1px solid #e6e6e0",
                  borderRadius: 16,
                  padding: 16,
                  textDecoration: "none",
                  color: "#111827",
                  boxShadow: "0 4px 16px rgba(17, 24, 39, 0.03)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: 12,
                        objectFit: "cover",
                        flexShrink: 0,
                      }}
                    />
                  ) : null}
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, fontSize: 16 }}>{item.title}</span>
                      {item.price_note ? (
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            padding: "2px 8px",
                            borderRadius: 6,
                            background: "#f3f4f6",
                            color: "#111827",
                          }}
                        >
                          {item.price_note}
                        </span>
                      ) : null}
                    </div>
                    {item.description ? (
                      <p style={{ margin: "4px 0 0", fontSize: 13, color: "#4b5563", lineHeight: 1.45 }}>
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                </div>

                <span
                  style={{
                    flexShrink: 0,
                    padding: "9px 14px",
                    borderRadius: 10,
                    background: "#111827",
                    color: "#ffffff",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  View
                </span>
              </a>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
