"use client";
import { useEffect, useState } from "react";

export default function LiveNewsPanel({ compact = false }) {
  const [articles,setArticles] = useState([]);
  const [loading,setLoading] = useState(true);
  const [filter,setFilter] = useState("All");

  async function load() {
    setLoading(true);
    const data = await fetch("/api/news", { cache: "no-store" }).then(r=>r.json()).catch(()=>({articles:[]}));
    setArticles(data.articles || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const categories = ["All", ...Array.from(new Set(articles.map(a=>a.category)))];
  const shown = filter === "All" ? articles : articles.filter(a=>a.category === filter);

  return (
    <section className="live-panel">
      <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap"}}>
        <div>
          <strong><span className="status-dot"></span>Live WWE News</strong>
          <div className="small">Scroll through rumors, updates, previews, injuries, returns, and results.</div>
        </div>
        <button style={{maxWidth:180}} onClick={load}>{loading ? "Loading..." : "Refresh"}</button>
      </div>

      {!compact && (
        <select style={{marginTop:10}} value={filter} onChange={e=>setFilter(e.target.value)}>
          {categories.map(c=><option key={c}>{c}</option>)}
        </select>
      )}

      <div className="live-scroll">
        {shown.length === 0 && <div className="live-scroll-card"><strong>No news loaded yet</strong><p className="small">Tap refresh or check your deployment/API route.</p></div>}
        {shown.slice(0, compact ? 10 : 30).map((a, idx) => (
          <div className="live-scroll-card" key={idx}>
            <div className="kicker">{a.category} · {a.source || "News"}</div>
            <strong>{a.title}</strong>
            <p className="small">{a.quick_read}</p>
            {a.pubDate && <div className="tiny">{a.pubDate}</div>}
            {a.link && <a className="small" href={a.link} target="_blank">Read full article</a>}
          </div>
        ))}
      </div>
    </section>
  );
}