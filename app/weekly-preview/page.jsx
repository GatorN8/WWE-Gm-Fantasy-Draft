"use client";
import { useEffect, useState } from "react";
import { GlobalMenu, PlayerBanner, AppHeader } from "../../lib/ui";

export default function WeeklyPreviewPage() {
  const [data,setData] = useState({ shows: [], ple: { headlines: [] } });
  const [loading,setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/weekly-preview", { cache: "no-store" }).then(r=>r.json()).catch(()=>({ shows: [], ple: { headlines: [] } }));
    setData(res);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  return (
    <main className="page">
      <PlayerBanner />
      <GlobalMenu />
      <AppHeader eyebrow="3-hour show board" title="Weekly Live Preview">
        This tab checks current preview/card headlines for Raw, SmackDown, and upcoming PLEs. Use it before locking expected appearances.
      </AppHeader>

      <section className="card" style={{marginTop:16}}>
        <strong>How it works</strong>
        <p className="small">
          Raw and SmackDown each highlight when they are inside the 3-hour pre-show window. The card is pulled from preview headlines and should be commissioner-reviewed before scoring.
        </p>
        <button onClick={load}>{loading ? "Loading..." : "Refresh Preview"}</button>
      </section>

      <section className="grid-2">
        {data.shows.map(show => (
          <div className="card" key={show.brand}>
            <div className="kicker">{show.brand}</div>
            <h2>{show.label}</h2>
            <div className="money" style={{fontSize:22}}>{show.date}</div>
            <div className="statline">
              <span className="badge">{show.showTimeET}</span>
              <span className={show.withinThreeHours ? "badge" : "badge-dark"}>{show.withinThreeHours ? "3-hour preview window active" : `${show.hoursUntil} hours away`}</span>
            </div>
            {show.withinThreeHours && <div className="preview-alert"><strong>Set your expectations now.</strong><div className="small">This is the final 3-hour planning window before showtime.</div></div>}
            <div className="article-grid">
              {show.headlines?.length ? show.headlines.map((h, idx) => (
                <div className="article-card" key={idx}>
                  <div className="kicker">{h.source || "Preview"}</div>
                  <strong>{h.title}</strong>
                  <p className="small">Review for expected matches, advertised appearances, and fantasy planning.</p>
                  {h.link && <a className="small" href={h.link} target="_blank">Open preview</a>}
                </div>
              )) : <div className="article-card"><strong>No preview headlines found yet</strong><p className="small">Check closer to showtime or use the News tab.</p></div>}
            </div>
          </div>
        ))}
      </section>

      <section className="card" style={{marginTop:16}}>
        <div className="kicker">PLE</div>
        <h2>Upcoming PLE Card Watch</h2>
        <p className="small">Use this for Big 4 and premium live event planning.</p>
      </section>

      <section className="article-grid">
        {data.ple?.headlines?.map((h, idx) => (
          <div className="article-card" key={idx}>
            <div className="kicker">{h.source || "PLE"}</div>
            <strong>{h.title}</strong>
            <p className="small">Review for match card, returns, title matches, and bonus opportunities.</p>
            {h.link && <a className="small" href={h.link} target="_blank">Open source</a>}
          </div>
        ))}
      </section>
    </main>
  );
}