'use client';

import { useState } from "react";
import { supabase } from "@/lib/supabase";

const demoServices = [
  { title: "Vehicle repair & maintenance", category: "Automotive", detail: "Find mechanics and request a quote near you." },
  { title: "Architecture & construction planning", category: "Build & Imagine", detail: "Plan a project and connect with professionals remotely." },
  { title: "Home and business services", category: "Local services", detail: "Discover service providers for everyday needs." },
  { title: "Technology support", category: "Technology", detail: "Connect with skilled technicians and consultants." }
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const matches = demoServices.filter(s => (s.title + s.category + s.detail).toLowerCase().includes(search.toLowerCase()));

  async function joinWaitlist(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) {
      setNotice("Website preview mode: connect Supabase to securely save registrations.");
      return;
    }
    const { error } = await supabase.from("waitlist").insert({ email });
    setNotice(error ? "Could not submit. Please check your email or try again." : "Thanks! Your interest has been submitted.");
    if (!error) setEmail("");
  }

  return <main>
    <nav className="nav"><a className="brand" href="#"><span className="brandmark">N</span> NEXT-PATH</a><div className="navlinks"><a href="#services">Services</a><a href="#branches">Our branches</a><a href="#plans">Plans</a><a className="navbutton" href="#join">Get started</a></div></nav>
    <section className="hero">
      <div className="eyebrow"><span className="dot"/> CONNECTIONS THAT MOVE YOU FORWARD</div>
      <h1>Whatever you need.<br/><em>Find your next path.</em></h1>
      <p className="heroText">Connect with service providers, discover skilled professionals, and bring your ideas to life—locally or across the world.</p>
      <div className="heroActions"><a className="primary" href="#services">Explore services <span>↗</span></a><a className="secondary" href="#join">Join Next-Path</a></div>
      <div className="heroNote">A connected world. A brighter future.</div>
      <div className="orb orb1"/><div className="orb orb2"/>
    </section>
    <section className="searchSection" id="services">
      <div><span className="sectionTag">DISCOVER SERVICES</span><h2>What can we help you with?</h2><p>Search by service, skill, or the kind of project you have in mind.</p></div>
      <div className="searchbox"><span>⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Try “mechanic”, “architect”, or “technology”"/><button onClick={() => document.getElementById("results")?.scrollIntoView({behavior:"smooth"})}>Search</button></div>
      <div className="cards" id="results">{matches.map((s, i) => <article className="serviceCard" key={s.title}><div className={"serviceIcon icon"+i}>{["⚙","⌂","✦","⌘"][i%4]}</div><span className="cardCategory">{s.category}</span><h3>{s.title}</h3><p>{s.detail}</p><a href="#join">Get connected <span>→</span></a></article>)}</div>
      {matches.length === 0 && <p>No matching service in this starter catalogue. Try another term.</p>}
    </section>
    <section className="branches" id="branches"><span className="sectionTag">THE NEXT-PATH NETWORK</span><h2>One vision. Many ways forward.</h2><div className="branchGrid">
      <div className="branch blue"><img className="branchLogo" src="/logos/social.png" alt="Next-Path Social Services logo"/><small>01 / SERVICES</small><h3>Next-Path Social</h3><p>Better Connections, Brighter Future</p><span className="branchFoot">Connect people with services worldwide</span></div>
      <div className="branch coral"><img className="branchLogo" src="/logos/products.png" alt="Next-Path Other Products logo"/><small>02 / PRODUCTS</small><h3>Next-Path Other Products</h3><p>Better Designs, Brighter Future</p><span className="branchFoot">Discover useful products and solutions</span></div>
      <div className="branch green"><img className="branchLogo" src="/logos/robotics.png" alt="Next-Path Robotics logo"/><small>03 / INNOVATION</small><h3>Next-Path Robotics</h3><p>Innovating Today… For a Cleaner, Greener Tomorrow</p><span className="branchFoot">Technology for a greener future</span></div>
      <div className="branch purple"><img className="branchLogo buildLogo" src="/logos/nextpath-main.png" alt="Next-Path logo for Build and Imagine"/><small>04 / PROJECTS</small><h3>Build & Imagine</h3><p>Turn your vision into a project plan</p><span className="branchFoot">Plan and connect with professionals</span></div>
    </div></section>
    <section className="plans" id="plans"><span className="sectionTag">SIMPLE PLAN IDEAS</span><h2>Built to grow with you.</h2><div className="planGrid"><article><small>INDIVIDUAL</small><h3>Everyday access</h3><div className="price">UGX 30 <span>/ month</span></div><p>Proposed individual subscription for the Next-Path service network.</p><a href="#join">Register interest →</a></article><article className="featured"><small>BUSINESS</small><h3>Enterprise network</h3><div className="price">UGX 3,000,000 <span>/ month</span></div><p>Proposed large-company plan, subject to final features and service agreement.</p><a href="#join">Talk to Next-Path →</a></article></div><p className="fineprint">These are proposed prices for discussion only. No payment is collected on this website.</p></section>
    <section className="join" id="join"><div><span className="sectionTag">BE PART OF WHAT'S NEXT</span><h2>Let's build better connections.</h2><p>Register your interest as we prepare the first live release.</p></div><form onSubmit={joinWaitlist}><label htmlFor="email">Email address</label><div className="formrow"><input id="email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/><button type="submit">Register interest</button></div><p className="notice">{notice}</p><small>Registration works only after the Supabase database is configured.</small></form></section>
    <footer><a className="brand" href="#"><span className="brandmark">N</span> NEXT-PATH</a><span>Better Connections, Brighter Future</span><span>© 2026 Next-Path concept platform</span></footer>
  </main>;
}
