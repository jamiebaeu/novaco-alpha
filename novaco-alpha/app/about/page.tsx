import Link from "next/link";

const card = {
  background: "#fff",
  border: "1px solid #e6e6e0",
  borderRadius: 20,
  padding: 24,
};

export default function AboutPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#f6f6f2", color: "#111827", fontFamily: "system-ui, -apple-system, sans-serif", padding: "28px 24px 80px" }}>
      <div style={{ maxWidth: 1080, margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 72 }}>
          <Link href="/" style={{ fontSize: 15, fontWeight: 850, letterSpacing: "0.2em", color: "#111827", textDecoration: "none" }}>NOVACO</Link>
          <div style={{ display: "flex", gap: 10 }}>
            <Link href="/login?mode=login" style={{ padding: "10px 16px", borderRadius: 12, background: "#fff", border: "1px solid #d1d5db", color: "#111827", fontSize: 13, fontWeight: 650, textDecoration: "none" }}>Log In</Link>
            <Link href="/login?mode=signup" style={{ padding: "10px 16px", borderRadius: 12, background: "#111827", color: "#fff", fontSize: 13, fontWeight: 650, textDecoration: "none" }}>Sign Up Free</Link>
          </div>
        </header>

        <section style={{ maxWidth: 940, marginBottom: 64 }}>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#737987", marginBottom: 16 }}>Creator product intelligence</div>
          <h1 style={{ fontSize: "clamp(38px, 6vw, 68px)", fontWeight: 850, lineHeight: 1.04, letterSpacing: "-0.055em", margin: "0 0 24px" }}>Turn audience insight into products worth recommending.</h1>
          <p style={{ fontSize: "clamp(17px, 2.2vw, 22px)", lineHeight: 1.65, color: "#505968", maxWidth: 820, margin: 0 }}>NOVACO helps creators understand what their audience cares about, spot emerging interests and trends, and discover products that make sense to recommend — all in one place.</p>
        </section>

        <section style={{ ...card, padding: "clamp(24px,4vw,38px)", marginBottom: 64 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))", gap: 30 }}>
            <div><div style={{ color: "#818692", fontSize: 11, letterSpacing: "0.14em", fontWeight: 800, textTransform: "uppercase", marginBottom: 10 }}>01 / Understand</div><h2 style={{ fontSize: 23, letterSpacing: "-0.035em", margin: "0 0 10px" }}>Know your audience</h2><p style={{ margin: 0, color: "#555d6a", lineHeight: 1.7, fontSize: 15 }}>Bring together available audience insights, content signals and engagement context to build a clearer picture of the interests, needs and niches your community cares about.</p></div>
            <div><div style={{ color: "#818692", fontSize: 11, letterSpacing: "0.14em", fontWeight: 800, textTransform: "uppercase", marginBottom: 10 }}>02 / Discover</div><h2 style={{ fontSize: 23, letterSpacing: "-0.035em", margin: "0 0 10px" }}>Spot what’s gaining momentum</h2><p style={{ margin: 0, color: "#555d6a", lineHeight: 1.7, fontSize: 15 }}>AI helps surface relevant topics, audience interests, changing demand and trends — so you can look beyond what’s popular in general and find what may resonate with your own followers.</p></div>
            <div><div style={{ color: "#818692", fontSize: 11, letterSpacing: "0.14em", fontWeight: 800, textTransform: "uppercase", marginBottom: 10 }}>03 / Recommend</div><h2 style={{ fontSize: 23, letterSpacing: "-0.035em", margin: "0 0 10px" }}>Find products with a fit</h2><p style={{ margin: 0, color: "#555d6a", lineHeight: 1.7, fontSize: 15 }}>Discover products informed by audience relevance, trend signals and practical factors like price and affiliate opportunities — with recommendations tailored to your creator niche.</p></div>
          </div>
        </section>

        <section style={{ marginBottom: 64 }}>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#737987", marginBottom: 12 }}>How NOVACO works</div>
          <h2 style={{ fontSize: "clamp(28px,4vw,40px)", letterSpacing: "-0.04em", margin: "0 0 24px", maxWidth: 720 }}>From audience signals to a storefront that works.</h2>
          <div style={{ display: "grid", gap: 14 }}>
            <div style={card}><h3 style={{ fontSize: 19, margin: "0 0 8px" }}>1. Connect your platforms</h3><p style={{ margin: 0, color: "#555d6a", fontSize: 15, lineHeight: 1.7 }}>Connect supported creator accounts to bring eligible insights into your workspace. NOVACO works with the data and permissions platforms make available — not private identities or personal histories of individual viewers.</p></div>
            <div style={card}><h3 style={{ fontSize: 19, margin: "0 0 8px" }}>2. Explore audience and trend insights</h3><p style={{ margin: 0, color: "#555d6a", fontSize: 15, lineHeight: 1.7 }}>Explore audience characteristics, interests, content signals and trend context to help understand what your community may want next.</p></div>
            <div style={card}><h3 style={{ fontSize: 19, margin: "0 0 8px" }}>3. Discover and curate products</h3><p style={{ margin: 0, color: "#555d6a", fontSize: 15, lineHeight: 1.7 }}>Review AI-assisted product suggestions, add the products you choose, and organize your recommendations in your own public collection.</p></div>
            <div style={card}><h3 style={{ fontSize: 19, margin: "0 0 8px" }}>4. Share, measure and refine</h3><p style={{ margin: 0, color: "#555d6a", fontSize: 15, lineHeight: 1.7 }}>Share one storefront link with your followers, track product-link clicks and — as outcome data becomes available — improve the recommendations over time.</p></div>
          </div>
        </section>

        <section style={{ background: "#111827", color: "#fff", borderRadius: 24, padding: "clamp(28px,5vw,48px)", marginBottom: 36 }}>
          <div style={{ color: "#aeb7c7", fontSize: 12, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", marginBottom: 14 }}>More than a link in bio</div>
          <h2 style={{ fontSize: "clamp(30px,4.5vw,48px)", letterSpacing: "-0.045em", lineHeight: 1.1, margin: "0 0 18px", maxWidth: 750 }}>Less guesswork. More meaningful recommendations.</h2>
          <p style={{ color: "#d0d5de", fontSize: 17, lineHeight: 1.7, maxWidth: 740, margin: "0 0 28px" }}>Your public page makes it easy to shop your picks. NOVACO’s intelligence layer is designed to help you decide what belongs there in the first place.</p>
          <Link href="/login?mode=signup" style={{ display: "inline-block", padding: "14px 22px", borderRadius: 12, background: "#fff", color: "#111827", textDecoration: "none", fontWeight: 750, fontSize: 15 }}>Get started with NOVACO ↗</Link>
        </section>
      </div>
    </main>
  );
}
