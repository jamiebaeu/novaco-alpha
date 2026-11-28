"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "../../lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const supabase = createSupabaseBrowserClient();

    const result =
      mode === "signup"
        ? await supabase.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
          })
        : await supabase.auth.signInWithPassword({ email, password });

    setBusy(false);
    if (result.error) {
      setMessage(result.error.message);
      return;
    }
    if (mode === "signup" && !result.data.session) {
      setMessage("Check your email to confirm your account, then sign in.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f7f7f4", padding: 24 }}>
      <form
        onSubmit={submit}
        style={{
          width: "100%",
          maxWidth: 420,
          background: "white",
          border: "1px solid #e8e8e3",
          borderRadius: 20,
          padding: 32,
          boxShadow: "0 16px 50px #1717170d",
        }}
      >
        <div style={{ fontSize: 12, letterSpacing: 3, fontWeight: 800, marginBottom: 28 }}>NOVACO</div>
        <h1 style={{ fontSize: 28, margin: "0 0 8px", color: "#171717" }}>
          {mode === "signup" ? "Create your account" : "Welcome back"}
        </h1>
        <p style={{ color: "#737373", margin: "0 0 26px" }}>Your creator business, in one place.</p>
        <label style={{ display: "block", fontSize: 13, marginBottom: 7 }}>Email</label>
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={field}
          placeholder="you@example.com"
        />
        <label style={{ display: "block", fontSize: 13, margin: "16px 0 7px" }}>Password</label>
        <input
          required
          minLength={8}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={field}
          placeholder="At least 8 characters"
        />
        {message && (
          <p role="status" style={{ color: "#8a4b17", fontSize: 13, lineHeight: 1.5 }}>
            {message}
          </p>
        )}
        <button
          disabled={busy}
          style={{
            width: "100%",
            marginTop: 20,
            border: 0,
            borderRadius: 10,
            padding: 14,
            background: "#20231f",
            color: "white",
            fontWeight: 650,
            cursor: "pointer",
          }}
        >
          {busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
        </button>
        <p style={{ fontSize: 13, color: "#737373", textAlign: "center", marginTop: 20 }}>
          {mode === "signup" ? "Already have an account?" : "New to NOVACO?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "signup" ? "login" : "signup");
              setMessage("");
            }}
            style={{ border: 0, background: "none", color: "#20231f", textDecoration: "underline", cursor: "pointer" }}
          >
            {mode === "signup" ? "Sign in" : "Create account"}
          </button>
        </p>
      </form>
    </main>
  );
}

const field: React.CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  border: "1px solid #deded8",
  borderRadius: 9,
  padding: "12px 13px",
  fontSize: 14,
  outlineColor: "#777",
};
