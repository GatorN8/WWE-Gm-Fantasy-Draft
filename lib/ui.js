"use client";
import Link from "next/link";
import { getDisplayName } from "./supabaseClient";
import { leagueMenu } from "./game";

const globalLinks = [
  ["Home","/"],
  ["Leagues","/leagues"],
  ["News","/news"],
  ["Weekly Preview","/weekly-preview"],
  ["Cards","/cards"],
  ["Roster Manager","/roster-manager"],
  ["Sources","/sources"],
  ["Profile","/login"]
];

export function PlayerBanner() {
  const name = typeof window !== "undefined" ? (getDisplayName() || "Player") : "Player";
  const initials = name.split(" ").map(x => x[0]).join("").slice(0,2).toUpperCase() || "P";
  return (
    <div className="banner">
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <div className="avatar">{initials}</div>
        <div>
          <strong>{name}</strong>
          <div className="tiny">Fantasy owner profile</div>
        </div>
      </div>
      <Link className="badge" href="/login">Edit Name</Link>
    </div>
  );
}

export function GlobalMenu({ leagueId }) {
  const leagueLinks = leagueId ? leagueMenu(leagueId) : [];
  return (
    <div className="menu mobile-top">
      <details>
        <summary style={{cursor:"pointer",fontWeight:900}}>☰ WWE Fantasy Menu</summary>
        <div className="menu-row">
          {globalLinks.map(([label,href]) => <Link key={href} href={href}>{label}</Link>)}
          {leagueLinks.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        </div>
      </details>
    </div>
  );
}

export function SideNav({ leagueId }) {
  const leagueLinks = leagueId ? leagueMenu(leagueId) : [];
  return (
    <aside className="side-nav">
      <strong>WWE Fantasy</strong>
      <div className="tiny">Fantasy sports + GM mode</div>
      {globalLinks.map(([label,href]) => <Link key={href} href={href}>{label}</Link>)}
      {leagueLinks.length > 0 && <div className="kicker" style={{marginTop:14}}>League</div>}
      {leagueLinks.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
    </aside>
  );
}

export function LeagueMenu({ id }) {
  return (
    <>
      <GlobalMenu leagueId={id} />
      <QuickNav leagueId={id} />
    </>
  );
}

export function AppShell({ leagueId, children }) {
  return (
    <>
      <div className="app-shell">
        <SideNav leagueId={leagueId} />
        <div>
          <GlobalMenu leagueId={leagueId} />
          {children}
        </div>
      </div>
      <QuickNav leagueId={leagueId} />
    </>
  );
}

export function AppHeader({ eyebrow, title, children }) {
  return (
    <section className="hero">
      <div className="small">{eyebrow}</div>
      <h1 style={{margin:"8px 0 4px",fontSize:34,lineHeight:1.03}}>{title}</h1>
      {children && <div className="small">{children}</div>}
    </section>
  );
}

export function StatTile({ label, value, detail, live=false }) {
  return (
    <div className="card score-tile">
      <div className="kicker">{label}</div>
      <div className="money">{value}</div>
      {detail && <div className="small">{detail}</div>}
      {live && <span className="badge-live">Live</span>}
    </div>
  );
}

export function QuickNav({ leagueId }) {
  const leagueLinks = leagueId ? leagueMenu(leagueId) : [];
  const links = [
    ["Home","/"],
    ["Leagues","/leagues"],
    ["News","/news"],
    ["Weekly Preview","/weekly-preview"],
    ["Cards","/cards"],
    ["Roster Manager","/roster-manager"],
    ["Sources","/sources"],
    ...leagueLinks
  ];
  return (
    <div className="quick-nav">
      <details>
        <summary>Menu</summary>
        {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
      </details>
    </div>
  );
}
