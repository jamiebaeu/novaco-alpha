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

  if (!profile) notFound();

  const [{ data: links }, { data: accounts }] = await Promise.all([
    supabase.from("affiliate_links")
      .select("id, title, description, price_note, image_url, affiliate_url")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase.from("connected_accounts")
      .select("id, provider, handle, display_name")
      .eq("user_id", profile.id),
  ]);

  const items = links ?? [];
  const connected = accounts ?? [];
  const creatorName = profile.display_name?.trim() || profile.username;

  return (
    <main style={{ minHeight: "100vh", background: "#f7f6f2", color: "#181a20", fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif", padding: "24px 18px 72px" }}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
          <Link href="/" style={{ textDecoration: "none", color: "#20232b", fontWeight: 900, fontSize: 12, letterSpacing: "0.22em" }}>NOVACO</Link>
          <Link href="/login?mode=signup" style={{ textDecoration: "none", color: "#252832", background: "#fff", border: "1px solid #e5e5df", borderRadius: 999, padding: "9px 15px", fontSize: 12, fontWeight: 700 }}>Create your page ↗</Link>
        </header>

        <section style={{ textAlign: "center", padding: "36px 22px 34px", background: "#fff", border: "1px solid #e9e8e2", borderRadius: 28, boxShadow: "0 12px 40px rgba(20,24,32,0.04)", marginBottom: 34 }}>
          <h1 style={{ margin: 0, fontSize: "clamp(26px,5vw,36px)", fontWeight: 850, letterSpacing: "-0.045em", lineHeight: 1.15 }}>{creatorName}</h1>
          <p style={{ margin: "9px 0 0", color: "#858891", fontSize: 14, fontWeight: 500 }}>@{profile.username}</p>
          {profile.bio ? <p style={{ maxWidth: 540, margin: "18px auto 0", color: "#555a64", fontSize: 15, lineHeight: 1.75, whiteSpace: "pre-line" }}>{profile.bio}</p> : <p style={{ maxWidth: 540, margin: "16px auto 0", color: "#a0a2a8", fontSize: 14, lineHeight: 1.6 }}>Curated favorites, recommendations and finds.</p>}
          {connected.length > 0 && <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 8, marginTop: 20 }}>{connected.map((acc) => <span key={acc.id} style={{ fontSize: 11, fontWeight: 650, padding: "7px 11px", borderRadius: 999, background: "#f5f5f2", border: "1px solid #ecece7", color: "#545862", textTransform: "capitalize" }}>{acc.provider} · @{acc.handle || acc.display_name || profile.username}</span>)}</div>}
        </section>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 12, margin: "0 2px 18px" }}>
          <div><p style={{ margin: "0 0 5px", color: "#999ba2", fontSize: 11, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase" }}>The collection</p><h2 style={{ margin: 0, fontSize: 23, letterSpacing: "-0.035em", fontWeight: 800 }}>My favorite finds</h2></div>
          <span style={{ color: "#8a8d95", fontSize: 12, fontWeight: 600 }}>{items.length} {items.length === 1 ? "item" : "items"}</span>
        </div>

        {items.length === 0 ? (
          <div style={{ background: "#fff", border: "1px solid #e9e8e2", borderRadius: 22, padding: "52px 24px", textAlign: "center" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>✦</div><h3 style={{ margin: 0, color: "#262a33", fontSize: 18 }}>Coming soon</h3><p style={{ margin: "9px auto 0", maxWidth: 360, color: "#777b84", fontSize: 14, lineHeight: 1.65 }}>This creator hasn’t added any recommendations yet. Check back soon.</p>
          </div>
        ) : (
          <section style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {items.map((item) => (
              <a key={item.id} href={`/api/out/${item.id}`} target="_blank" rel="noopener noreferrer" style={{ display: "flex", flexDirection: "row", alignItems: "stretch", overflow: "hidden", background: "#fff", border: "1px solid #e9e8e2", borderRadius: 20, textDecoration: "none", color: "#181a20", boxShadow: "0 5px 22px rgba(20,24,32,0.035)" }}>
                <div style={{ width: "min(32%,190px)", minWidth: 110, background: "#f0f0ec", flexShrink: 0, minHeight: 140, display: "grid", placeItems: "center", overflow: "hidden" }}>{item.image_url ? <img src={item.image_url} alt={item.title} style={{ width: "100%", height: "100%", minHeight: 140, objectFit: "cover", display: "block" }} /> : <span style={{ color: "#a2a5ac", fontSize: 30 }}>✦</span>}</div>
                <div style={{ padding: "18px 20px", display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}><h3 style={{ margin: 0, fontSize: 17, lineHeight: 1.4, fontWeight: 800, letterSpacing: "-0.02em" }}>{item.title}</h3>{item.price_note ? <span style={{ flexShrink: 0, background: "#f4f4f1", border: "1px solid #eaeae5", color: "#4d525c", padding: "5px 9px", borderRadius: 8, fontSize: 11, fontWeight: 750 }}>{item.price_note}</span> : null}</div>
                  {item.description ? <p style={{ margin: "9px 0 18px", color: "#686d76", fontSize: 13, lineHeight: 1.65 }}>{item.description}</p> : null}
                  <div style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, borderTop: "1px solid #f0f0ec", paddingTop: 14, flexWrap: "wrap" }}><span style={{ fontSize: 12, color: "#8a8d95", fontWeight: 600 }}>Creator recommendation</span><span style={{ background: "#181a20", color: "#fff", padding: "10px 14px", borderRadius: 11, fontSize: 12, fontWeight: 750, whiteSpace: "nowrap" }}>Shop item ↗</span></div>
                </div>
              </a>
            ))}
          </section>
        )}
        <footer style={{ textAlign: "center", paddingTop: 48, color: "#a0a2a8", fontSize: 11, letterSpacing: "0.12em", fontWeight: 750 }}>POWERED BY NOVACO</footer>
      </div>
    </main>
  );
}
