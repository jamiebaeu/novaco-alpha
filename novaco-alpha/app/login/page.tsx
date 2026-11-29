"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createSupabaseBrowserClient } from "../../lib/supabase/client";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "login";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const paramMode = searchParams.get("mode");
    if (paramMode === "signup" || paramMode === "login") {
      setMode(paramMode);
      setMessage("");
    }
  }, [searchParams]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const supabase = createSupabaseBrowserClient();

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
        },
      });

      setBusy(false);
      if (error) {
        setMessage(error.message);
        return;
      }

      if (!data.session) {
        setMessage("Check your email to confirm your account, then sign in to set your @username.");
        return;
      }

      router.replace("/onboarding");
      router.refresh();
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    const userId = data.user?.id;
    if (userId) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", userId)
        .maybeSingle();

      if (!profile?.username) {
        router.replace("/onboarding");
        router.refresh();
        return;
      }
    }

    router.replace("/dashboard");
    router.refresh();
  }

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
        onSubmit={submit}
        style={{
          width: "100%",
          maxWidth: 420,
          background: "#ffffff",
          border: "1px solid #e6e6e0",
          borderRadius: 20,
          padding: 32,
          boxShadow: "0 16px 50px rgba(23, 23, 23, 0.05)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <Link
            href="/"
            style={{
              fontSize: 12,
              letterSpacing: 3,
              fontWeight: 800,
              color: "#111827",
              textDecoration: "none",
            }}
          >
            NOVACO
          </Link>
          <Link href="/about" style={{ fontSize: 12, color: "#6b7280", textDecoration: "none" }}>
            What is NOVACO?
          </Link>
        </div>

        <h1 style={{ fontSize: 28, margin: "0 0 8px", color: "#111827" }}>
          {mode === "signup" ? "Create your account" : "Welcome back"}
        </h1>
        <p style={{ color: "#6b7280", margin: "0 0 24px", fontSize: 14 }}>
          {mode === "signup"
            ? "Next step: choose your @username handle and optional bio."
            : "Sign in to manage your storefront and affiliate links."}
        </p>

        <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 7, color: "#374151" }}>
          Email
        </label>
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={field}
          placeholder="you@example.com"
        />

        <label style={{ display: "block", fontSize: 13, fontWeight: 600, margin: "16px 0 7px", color: "#374151" }}>
          Password
        </label>
        <input
          required
          minLength={8}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={field}
          placeholder="At least 8 characters"
        />

        {message ? (
          <p role="status" style={{ color: "#9a3412", fontSize: 13, lineHeight: 1.5, margin: "14px 0 0" }}>
            {message}
          </p>
        ) : null}

        <button
          disabled={busy}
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
          {busy
            ? "Please wait…"
            : mode === "signup"
            ? "Continue to @username"
            : "Log in"}
        </button>

        <p style={{ fontSize: 13, color: "#6b7280", textAlign: "center", marginTop: 20, marginBottom: 0 }}>
          {mode === "signup" ? "Already have an account?" : "New to NOVACO?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "signup" ? "login" : "signup");
              setMessage("");
            }}
            style={{
              border: 0,
              background: "none",
              color: "#111827",
              fontWeight: 600,
              textDecoration: "underline",
              cursor: "pointer",
            }}
          >
            {mode === "signup" ? "Log in" : "Sign up"}
          </button>
        </p>
      </form>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f6f6f2" }}>
          Loading…
        </main>
      }
    >
      <LoginFormContent />
    </Suspense>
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
