"use client";
import { useEffect, useState } from "react";
import { GlobalMenu, PlayerBanner, AppHeader } from "../../lib/ui";

export default function SourcesPage() {
  const [sources,setSources] = useState([]);
  useEffect(() => { refresh(); }, []);
  async function refresh() {
    const data = await fetch("/api/roster-sources").then(r=>r.json()).catch(()=>({results:[]}));
    setSources(data.results || []);
  }
  return (
    <main className="page">
      <PlayerBanner />
      <GlobalMenu />
      <AppHeader eyebrow="Research board" title="Sources">
        Resource board for roster updates, news, recaps, champions, ratings, rumors, and fantasy scoring review.
      </AppHeader>
      <section className="card" style={{marginTop:16}}>
        <strong>Best practice</strong>
        <p className="small">Use WWE.com for official confirmation. Use CBS Sports and Wrestling Inc for recaps. Use SmackDown Hotel and ratings pages for roster/value support. Use rumors only for planning.</p>
        <button onClick={refresh}>Refresh Source Check</button>
      </section>
      <section className="source-grid">
        {sources.map(s => (
          <a className="row" href={s.url} target="_blank" key={s.name}>
            <strong>{s.name}</strong>
            <div className="small">{s.use}</div>
            <div className="tiny">{s.ok ? "Reachable" : "Issue"} · {s.title}</div>
          </a>
        ))}
      </section>
    </main>
  );
}