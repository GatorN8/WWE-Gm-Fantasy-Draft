"use client";
import { useEffect, useState } from "react";
import { GlobalMenu, PlayerBanner, AppHeader } from "../../lib/ui";

export default function CardsPage() {
  const [data,setData] = useState({ schedule: [], headlines: [] });
  const [loading,setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/cards").then(r=>r.json()).catch(()=>({ schedule: [], headlines: [] }));
    setData(res);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  return (
    <main className="page">
      <PlayerBanner />
      <GlobalMenu />
      <AppHeader eyebrow="Planning board" title="Upcoming Cards">
        Use this before weekly setup to decide who you expect to appear on Raw, SmackDown, or upcoming WWE events.
      </AppHeader>

      <section className="grid-3">
        {data.schedule.map(s => (
          <div className="card" key={s.brand}>
            <div className="kicker">{s.brand}</div>
            <strong>{s.label}</strong>
            <div className="money" style={{fontSize:22}}>{s.date}</div>
            <p className="small">{s.setup_note}</p>
          </div>
        ))}
      </section>

      <section className="card" style={{marginTop:16}}>
        <strong>Live Preview Headlines</strong>
        <p className="small">Pulls preview/card-related headlines for planning. Official scoring should still be commissioner-reviewed.</p>
        <button onClick={load}>{loading ? "Loading..." : "Refresh Cards"}</button>
      </section>

      <section className="article-grid">
        {data.headlines.map((h, idx) => (
          <div className="article-card" key={idx}>
            <div className="kicker">{h.kind} · {h.source || "News"}</div>
            <strong>{h.title}</strong>
            <p className="small">Review this for advertised matches, expected appearances, and possible fantasy lineup decisions.</p>
            {h.link && <a className="small" href={h.link} target="_blank">Open source</a>}
          </div>
        ))}
      </section>
    </main>
  );
}