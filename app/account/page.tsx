'use client';

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type UserProfile = { id: string; full_name: string; account_type: string };
type Listing = { id: string; business_name: string; description: string; location: string; verification_status: string };
type Service = { id: string; title: string; category: string; description: string; price_amount: number | null; currency: string; provider_id: string; providers?: { business_name: string; location: string } | null };
type RequestRow = { id: string; message: string; status: string; created_at: string; services?: { title: string; provider_id: string } | null };

export default function AccountPage() {
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [provider, setProvider] = useState<Listing | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Automotive");
  const [serviceDescription, setServiceDescription] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("UGX");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!supabase) { setNotice("Supabase is not configured. Check your Vercel environment variables."); setLoading(false); return; }
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    const user = sessionData.session?.user;
    if (sessionError || !user) { setLoading(false); setNotice("Please sign in to access your account."); return; }
    setUserId(user.id); setEmail(user.email ?? "");
    const db = supabase as any;
    const [{ data: p }, { data: listing }, { data: serviceRows }, { data: requestRows }] = await Promise.all([
      db.from("profiles").select("id,full_name,account_type").eq("id", user.id).maybeSingle(),
      db.from("providers").select("id,business_name,description,location,verification_status").eq("id", user.id).maybeSingle(),
      db.from("services").select("id,title,category,description,price_amount,currency,provider_id,providers(business_name,location)").eq("active", true).limit(50),
      db.from("service_requests").select("id,message,status,created_at,services(title,provider_id)").order("created_at", { ascending: false }).limit(50)
    ]);
    if (p) setProfile(p as UserProfile);
    if (listing) { setProvider(listing as Listing); setBusinessName(listing.business_name); setDescription(listing.description); setLocation(listing.location); }
    if (serviceRows) setServices(serviceRows as Service[]);
    if (requestRows) setRequests(requestRows as RequestRow[]);
    setLoading(false);
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  async function saveProvider(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (!supabase || !userId) return;
    setBusy(true); setNotice("");
    const { error } = await (supabase as any).from("providers").upsert({ id: userId, business_name: businessName.trim(), description: description.trim(), location: location.trim(), verification_status: "pending" });
    setBusy(false);
    if (error) setNotice(error.message); else { setNotice("Provider profile saved. It is pending review before your services become publicly searchable."); await loadData(); }
  }

  async function addService(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (!supabase || !provider) return;
    setBusy(true); setNotice("");
    const amount = price.trim() ? Number(price) : null;
    if (amount !== null && (!Number.isFinite(amount) || amount < 0)) { setBusy(false); setNotice("Enter a valid non-negative price, or leave it blank."); return; }
    const { error } = await (supabase as any).from("services").insert({ provider_id: userId, title: title.trim(), category, description: serviceDescription.trim(), price_amount: amount, currency, active: true });
    setBusy(false);
    if (error) setNotice(error.message); else { setNotice("Service saved. It will appear publicly after your provider profile is approved."); setTitle(""); setServiceDescription(""); setPrice(""); await loadData(); }
  }

  async function requestService(serviceId: string) {
    if (!supabase) return;
    const message = window.prompt("Briefly describe what you need from this provider:");
    if (message === null) return;
    setBusy(true); setNotice("");
    const { error } = await (supabase as any).from("service_requests").insert({ customer_id: userId, service_id: serviceId, message: message.trim() });
    setBusy(false);
    setNotice(error ? error.message : "Your request has been sent to the provider.");
    if (!error) await loadData();
  }

  const visibleServices = services.filter(s => `${s.title} ${s.category} ${s.description} ${s.providers?.business_name ?? ""} ${s.providers?.location ?? ""}`.toLowerCase().includes(search.toLowerCase()));
  const isProvider = profile?.account_type === "provider" || profile?.account_type === "both";

  if (loading) return <main className="accountPage"><p>Loading your account…</p></main>;
  if (!userId) return <main className="accountPage"><section className="accountPanel"><h1>Sign in required</h1><p>{notice || "Please sign in to continue."}</p><Link className="primary" href="/auth">Go to sign in</Link><p><Link href="/">Return to Next-Path</Link></p></section></main>;

  return <main className="accountPage">
    <header className="accountHeader"><Link className="brand" href="/"><span className="brandmark">N</span> NEXT-PATH</Link><div><span>{email}</span><button className="smallButton" onClick={signOut}>Sign out</button></div></header>
    <section className="accountWelcome"><span className="sectionTag">YOUR WORKSPACE</span><h1>Welcome{profile?.full_name ? `, ${profile.full_name}` : " to Next-Path"}.</h1><p>Manage your profile, discover providers, and keep track of service requests.</p></section>
    {notice && <p className="accountNotice" role="status">{notice}</p>}
    <div className="accountGrid">
      {isProvider && <section className="accountPanel">
        <h2>Provider business profile</h2>
        <p className="muted">Complete your business details. New provider listings start as pending review.</p>
        <form className="stackForm" onSubmit={saveProvider}>
          <label>Business or provider name<input required value={businessName} onChange={e=>setBusinessName(e.target.value)} placeholder="Your business name"/></label>
          <label>Location<input required value={location} onChange={e=>setLocation(e.target.value)} placeholder="Town, city, country"/></label>
          <label>About your services<textarea value={description} onChange={e=>setDescription(e.target.value)} rows={3} placeholder="Describe your skills and experience"/></label>
          <button className="authSubmit" disabled={busy}>Save provider profile</button>
        </form>
        {provider && <p className="statusLine">Verification status: <strong>{provider.verification_status}</strong></p>}
      </section>}
      {isProvider && provider && <section className="accountPanel">
        <h2>Add a service</h2>
        <form className="stackForm" onSubmit={addService}>
          <label>Service title<input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Vehicle diagnostics"/></label>
          <label>Category<select value={category} onChange={e=>setCategory(e.target.value)}><option>Automotive</option><option>Construction</option><option>Architecture</option><option>Home services</option><option>Technology</option><option>Education</option><option>Other</option></select></label>
          <label>Description<textarea value={serviceDescription} onChange={e=>setServiceDescription(e.target.value)} rows={3} placeholder="What does this service include?"/></label>
          <div className="twoFields"><label>Price (optional)<input inputMode="decimal" value={price} onChange={e=>setPrice(e.target.value)} placeholder="e.g. 50000"/></label><label>Currency<select value={currency} onChange={e=>setCurrency(e.target.value)}><option>UGX</option><option>USD</option><option>KES</option><option>EUR</option><option>GBP</option></select></label></div>
          <button className="authSubmit" disabled={busy}>Save service</button>
        </form>
      </section>}
      <section className="accountPanel widePanel">
        <h2>Find a service</h2><p className="muted">Search services published by approved providers.</p>
        <input className="accountSearch" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by service, category, business, or location"/>
        <div className="listingGrid">{visibleServices.map(s=><article className="listingCard" key={s.id}><span className="cardCategory">{s.category}</span><h3>{s.title}</h3><p>{s.description}</p><p className="muted">{s.providers?.business_name ?? "Service provider"} · {s.providers?.location ?? "Location not listed"}</p><strong>{s.price_amount === null ? "Ask for price" : `${s.currency} ${Number(s.price_amount).toLocaleString()}`}</strong>{s.provider_id !== userId && <button className="smallPrimary" disabled={busy} onClick={()=>void requestService(s.id)}>Request this service</button>}</article>)}</div>
        {visibleServices.length === 0 && <p className="muted">No approved services match your search yet. Provider listings appear here after review.</p>}
      </section>
      <section className="accountPanel widePanel">
        <h2>{isProvider ? "Service requests" : "My service requests"}</h2>
        <p className="muted">Requests sent by you or received for your services.</p>
        {requests.length === 0 ? <p className="muted">No requests yet.</p> : <div className="requestList">{requests.map(r=><article key={r.id}><div><strong>{r.services?.title ?? "Service request"}</strong><p>{r.message || "No additional message."}</p><small>{new Date(r.created_at).toLocaleString()}</small></div><span className="requestStatus">{r.status}</span></article>)}</div>}
      </section>
    </div>
    <footer className="accountFooter"><Link href="/">← Back to Next-Path homepage</Link><span>Keep your account details secure.</span></footer>
  </main>;
}
