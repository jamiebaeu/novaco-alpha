import Link from "next/link";

export default function HomePage() {
  return (
    <main
      style={{
        maxWidth: 720,
        margin: "0 auto",
        padding: "72px 20px",
        fontFamily: "system-ui, sans-serif",
        textAlign: "center",
      }}
    >
      <h1 style={{ fontSize: 38, fontWeight: 800, marginBottom: 12 }}>NOVACO</h1>
      <p style={{ fontSize: 17, color: "#4b5563", maxWidth: 520, margin: "0 auto 28px" }}>
        Creator storefront and tracked affiliate link hub. Manage your products in the dashboard and share your public profile link.
      </p>
      <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
        <Link
          href="/dashboard"
          style={{
            padding: "12px 20px",
            borderRadius: 10,
            background: "#111827",
            color: "#fff",
            textDecoration: "none",
            fontWeight: 600,
          }}
        >
          Open Creator Dashboard
        </Link>
        <Link
          href="/login"
          style={{
            padding: "12px 20px",
            borderRadius: 10,
            border: "1px solid #d1d5db",
            color: "#111827",
            textDecoration: "none",
            fontWeight: 600,
          }}
        >
          Log In / Sign Up
        </Link>
        <Link
          href="/jamiebaeu"
          style={{
            padding: "12px 20px",
            borderRadius: 10,
            border: "1px solid #d1d5db",
            color: "#374151",
            textDecoration: "none",
          }}
        >
          Sample Profile (/jamiebaeu)
        </Link>
      </div>
    </main>
  );
}
