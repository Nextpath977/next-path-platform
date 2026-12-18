'use client';

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { supabase } from "@/lib/supabase";

function AuthForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState(params.get("mode") === "signup" ? "signup" : "login");
  const [accountType, setAccountType] = useState(params.get("type") === "provider" ? "provider" : "customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    if (!supabase) { setMessage("Supabase is not configured. Check the two NEXT_PUBLIC_SUPABASE environment variables in Vercel."); return; }
    if (password.length < 8) { setMessage("Use a password with at least 8 characters."); return; }
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name.trim(), account_type: accountType },
            emailRedirectTo: `${window.location.origin}/account`
          }
        });
        if (error) throw error;
        if (data.session) router.push("/account");
        else setMessage("Your account request was received. Check your email for a confirmation link, then return here to sign in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/account");
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  }

  return <main className="authPage">
    <div className="authTop"><Link className="brand" href="/"><span className="brandmark">N</span> NEXT-PATH</Link><Link href="/">← Back to website</Link></div>
    <section className="authCard">
      <span className="sectionTag">YOUR NEXT-PATH ACCOUNT</span>
      <h1>{mode === "signup" ? "Create your account" : "Welcome back"}</h1>
      <p className="authIntro">{mode === "signup" ? "Join as a customer or register your service business." : "Sign in to manage your Next-Path account."}</p>
      <div className="authTabs"><button type="button" className={mode === "login" ? "active" : ""} onClick={() => {setMode("login");setMessage("");}}>Sign in</button><button type="button" className={mode === "signup" ? "active" : ""} onClick={() => {setMode("signup");setMessage("");}}>Create account</button></div>
      <form onSubmit={submit} className="authForm">
        {mode === "signup" && <>
          <label>Full name<input required value={name} onChange={e=>setName(e.target.value)} autoComplete="name" placeholder="Your full name"/></label>
          <label>Account type<select value={accountType} onChange={e=>setAccountType(e.target.value)}><option value="customer">Customer — I need services</option><option value="provider">Provider — I offer services</option></select></label>
        </>}
        <label>Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com"/></label>
        <label>Password<input required type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} placeholder="At least 8 characters"/></label>
        <button className="authSubmit" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}</button>
      </form>
      {message && <p className="authMessage" role="status">{message}</p>}
      <p className="authFine">Use an email address you can access. Never share your password or confirmation link.</p>
    </section>
  </main>;
}

export default function AuthPage() {
  return <Suspense fallback={<main className="authPage"><p>Loading account form…</p></main>}><AuthForm /></Suspense>;
}
