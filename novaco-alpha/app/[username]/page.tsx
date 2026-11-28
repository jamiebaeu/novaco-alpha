import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabase/server";

type Product = {
  id: string;
  name: string;
  brand: string | null;
  description: string | null;
  image_url: string | null;
  affiliate_url: string;
  category: string | null;
};

export default async function CreatorStorefront({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: creator } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, avatar_url")
    .eq("username", username.toLowerCase())
    .maybeSingle();

  if (!creator) notFound();

  const { data: products } = await supabase
    .from("products")
    .select("id, name, brand, description, image_url, affiliate_url, category")
    .eq("creator_id", creator.id)
    .eq("status", "published")
    .order("sort_order", { ascending: true })
    .returns<Product[]>();

  return (
    <main style={{ minHeight: "100vh", background: "#f8f7f3", color: "#20211e", padding: "52px 20px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <header style={{ textAlign: "center", marginBottom: 42 }}>
          <div style={{ fontSize: 12, letterSpacing: 3, fontWeight: 800, marginBottom: 22 }}>NOVACO</div>
          {creator.avatar_url && <img src={creator.avatar_url} alt="" style={{ width: 88, height: 88, borderRadius: "50%", objectFit: "cover", margin: "0 auto 16px" }} />}
          <h1 style={{ fontSize: 34, margin: 0 }}>{creator.display_name || creator.username}</h1>
          {creator.bio && <p style={{ maxWidth: 520, margin: "12px auto 0", color: "#777" }}>{creator.bio}</p>}
          <p style={{ fontSize: 12, color: "#999", marginTop: 18 }}>CURATED PICKS</p>
        </header>

        {products?.length ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 20 }}>
            {products.map(product => (
              <article key={product.id} style={{ background: "white", border: "1px solid #ecebe5", borderRadius: 16, overflow: "hidden" }}>
                {product.image_url ? <img src={product.image_url} alt={product.name} style={{ width: "100%", aspectRatio: "1 / 1", objectFit: "cover", display: "block" }} /> : <div style={{ aspectRatio: "1 / 1", background: "#eeeee8", display: "grid", placeItems: "center", color: "#999" }}>Product image</div>}
                <div style={{ padding: 17 }}>
                  {product.brand && <div style={{ fontSize: 11, color: "#8a8a80", textTransform: "uppercase", letterSpacing: 1 }}>{product.brand}</div>}
                  <h2 style={{ fontSize: 16, margin: "7px 0" }}>{product.name}</h2>
                  {product.description && <p style={{ color: "#777", fontSize: 13, lineHeight: 1.5 }}>{product.description}</p>}
                  <a href={`/api/out/${product.id}`} target="_blank" rel="noopener noreferrer" style={{ display: "block", textAlign: "center", background: "#20231f", color: "white", borderRadius: 9, padding: 12, marginTop: 15, textDecoration: "none", fontSize: 13, fontWeight: 650 }}>View product ↗</a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: 55, border: "1px dashed #d7d6cf", borderRadius: 16, color: "#777" }}>This creator hasn’t published any products yet.</div>
        )}
        <footer style={{ textAlign: "center", color: "#aaa", fontSize: 11, marginTop: 60 }}>Powered by NOVACO</footer>
      </div>
    </main>
  );
}
