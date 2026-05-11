"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { GlobalMenu, PlayerBanner, AppHeader } from "../../lib/ui";
import { adjustedSalary, salaryFromRating, riskBonus, money } from "../../lib/game";

export default function RosterManagerPage() {
  const [talent,setTalent] = useState([]);
  const [sources,setSources] = useState([]);
  const [msg,setMsg] = useState("");
  const [q,setQ] = useState("");
  const [brand,setBrand] = useState("All");
  const [role,setRole] = useState("All");
  const [status,setStatus] = useState("All");
  const [form,setForm] = useState({
    name:"",
    brand:"Raw",
    role:"Wrestler",
    tier:"Custom Add",
    rating:75,
    title:"",
    is_champion:false,
    risk_status:"Active",
    risk_level:"Normal",
    appearance_bonus:0,
    commissioner_note:""
  });

  useEffect(() => { load(); checkSources(); }, []);

  async function load() {
    if (!supabase) return setMsg("Supabase is not connected.");
    const { data, error } = await supabase.from("talent").select("*").order("rating", { ascending:false });
    if (error) return setMsg(error.message);
    setTalent(data || []);
  }

  async function checkSources() {
    const data = await fetch("/api/roster-sources").then(r=>r.json()).catch(()=>({results:[]}));
    setSources(data.results || []);
  }

  function idFromName(name) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60);
  }

  async function addTalent() {
    if (!form.name.trim()) return setMsg("Name is required.");
    const base = { rating:Number(form.rating)||75, role:form.role, risk_status:form.risk_status };
    const row = {
      id: idFromName(form.name),
      name: form.name.trim(),
      brand: form.brand,
      role: form.role,
      tier: form.tier || "Custom Add",
      rating: Number(form.rating) || 75,
      salary: salaryFromRating(base),
      is_champion: !!form.is_champion,
      title: form.is_champion ? form.title : null,
      active: form.risk_status === "Active",
      risk_status: form.risk_status,
      risk_level: form.risk_level,
      appearance_bonus: Number(form.appearance_bonus) || 0,
      commissioner_note: form.commissioner_note || null
    };
    const { error } = await supabase.from("talent").upsert(row);
    if (error) return setMsg(error.message);
    setMsg(`${row.name} added/updated as ${row.risk_status}.`);
    setForm({ name:"", brand:"Raw", role:"Wrestler", tier:"Custom Add", rating:75, title:"", is_champion:false, risk_status:"Active", risk_level:"Normal", appearance_bonus:0, commissioner_note:"" });
    await load();
  }

  async function updateRisk(row, newStatus) {
    const bonus = newStatus === "Active" ? 0 : riskBonus({ ...row, risk_status:newStatus });
    const { error } = await supabase.from("talent").update({
      risk_status:newStatus,
      active:newStatus === "Active",
      appearance_bonus:bonus
    }).eq("id", row.id);
    if (error) return setMsg(error.message);
    await load();
  }

  async function toggleChampion(row) {
    const newStatus = !row.is_champion;
    const title = newStatus ? prompt("Championship title?", row.title || "") : null;
    const { error } = await supabase.from("talent").update({ is_champion:newStatus, title }).eq("id", row.id);
    if (error) return setMsg(error.message);
    await load();
  }

  const brands = ["All","Raw","SmackDown","NXT","WWE","Legend","Free Agent","Evolve","ID","Alumni","Rumor"];
  const roles = ["All","Wrestler","Legend","Manager","Authority Figure","Commentator","Interviewer","Ring Announcer","Faction/Team","Producer","Placeholder"];
  const statuses = ["All","Active","Inactive","Alumni","Producer","Rumor","Placeholder"];
  const riskLevels = ["Normal","Low Risk","Medium Risk","High Risk","Boom/Bust","Longshot"];

  const filtered = talent.filter(t =>
    (brand==="All" || t.brand===brand) &&
    (role==="All" || t.role===role) &&
    (status==="All" || (t.risk_status || "Active")===status) &&
    (!q || t.name.toLowerCase().includes(q.toLowerCase()) || (t.tier||"").toLowerCase().includes(q.toLowerCase()) || (t.commissioner_note||"").toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <main className="page">
      <PlayerBanner />
      <GlobalMenu />
      <AppHeader eyebrow="Commissioner tools" title="Roster Manager">
        Add active talent, inactive names, alumni, producers, rumors, and placeholders. Risk picks are cheaper but only pay big if they actually appear.
      </AppHeader>

      <section className="grid-2">
        <div className="card">
          <strong>Add / Update Talent</strong>
          <p className="small">Use this when WWE changes brands, a legend is rumored, a producer appears on-screen, or someone is missing from the draft pool.</p>

          <input placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>

          <div className="two" style={{marginTop:10}}>
            <select value={form.brand} onChange={e=>setForm({...form,brand:e.target.value})}>{brands.filter(x=>x!=="All").map(x=><option key={x}>{x}</option>)}</select>
            <select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>{roles.filter(x=>x!=="All").map(x=><option key={x}>{x}</option>)}</select>
          </div>

          <div className="two" style={{marginTop:10}}>
            <select value={form.risk_status} onChange={e=>setForm({...form,risk_status:e.target.value})}>{statuses.filter(x=>x!=="All").map(x=><option key={x}>{x}</option>)}</select>
            <select value={form.risk_level} onChange={e=>setForm({...form,risk_level:e.target.value})}>{riskLevels.map(x=><option key={x}>{x}</option>)}</select>
          </div>

          <div className="two" style={{marginTop:10}}>
            <input placeholder="Tier" value={form.tier} onChange={e=>setForm({...form,tier:e.target.value})}/>
            <input type="number" placeholder="Rating" value={form.rating} onChange={e=>setForm({...form,rating:e.target.value})}/>
          </div>

          <input style={{marginTop:10}} type="number" placeholder="Appearance bonus if they show up" value={form.appearance_bonus} onChange={e=>setForm({...form,appearance_bonus:e.target.value})}/>

          <textarea style={{marginTop:10}} placeholder="Commissioner note / rumor source / why this is a risk pick" value={form.commissioner_note} onChange={e=>setForm({...form,commissioner_note:e.target.value})}/>

          <label style={{display:"block",marginTop:10}}><input style={{width:"auto"}} type="checkbox" checked={form.is_champion} onChange={e=>setForm({...form,is_champion:e.target.checked})}/> Champion</label>
          {form.is_champion && <input style={{marginTop:10}} placeholder="Title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>}

          <button style={{marginTop:10}} onClick={addTalent}>Save Talent</button>
        </div>

        <div className="card">
          <strong>Risk Pick Rules</strong>
          <p className="small">Inactive, alumni, producer, rumor, and placeholder names can be drafted. They are discounted, but may earn a large appearance bonus if they actually appear on WWE programming.</p>
          <div className="list">
            <div className="row"><strong>Rumor</strong><div className="small">Cheap, high-risk, big upside if they show up.</div></div>
            <div className="row"><strong>Alumni / Legend</strong><div className="small">Special appearance value. Great for PLEs and surprise returns.</div></div>
            <div className="row"><strong>Producer</strong><div className="small">Usually low weekly value, but bonus if they appear in segments or authority angles.</div></div>
            <div className="row"><strong>Placeholder</strong><div className="small">Use for mystery partner, mystery opponent, or teased debut.</div></div>
          </div>
        </div>
      </section>

      <section className="card" style={{marginTop:16}}>
        <strong>Roster Sources</strong>
        <p className="small">Use these to check missing names and current brands. The commissioner decides whether risky names are eligible.</p>
        <button onClick={checkSources}>Refresh Source Check</button>
        <section className="list">
          {sources.map(s => <a className="row" key={s.name} href={s.url} target="_blank"><strong>{s.name}</strong><div className="small">{s.use}</div><div className="tiny">{s.ok ? "Reachable" : "Issue"} · {s.title}</div></a>)}
        </section>
      </section>

      {msg && <p className="small">{msg}</p>}

      <section className="searchbar">
        <input placeholder="Search roster" value={q} onChange={e=>setQ(e.target.value)} />
        <select value={brand} onChange={e=>setBrand(e.target.value)}>{brands.map(x=><option key={x}>{x}</option>)}</select>
        <select value={role} onChange={e=>setRole(e.target.value)}>{roles.map(x=><option key={x}>{x}</option>)}</select>
        <select value={status} onChange={e=>setStatus(e.target.value)}>{statuses.map(x=><option key={x}>{x}</option>)}</select>
      </section>

      <div className="section-title"><h2>Current Draft Pool</h2><span className="badge">{filtered.length} shown / {talent.length} total</span></div>
      <section className="list">
        {filtered.map(t => (
          <div className="row" key={t.id}>
            <strong>{t.name}</strong>
            <div className="small">{t.role} · {t.brand} · {t.tier} · Rating {t.rating}</div>
            <div className="small">Status: {t.risk_status || "Active"} · Risk: {t.risk_level || "Normal"}</div>
            <div className="small">Draft cost: {money(adjustedSalary(t))} · Appearance bonus: {money(riskBonus(t))} {t.is_champion ? `· 🏆 ${t.title}` : ""}</div>
            {t.commissioner_note && <div className="tiny">Note: {t.commissioner_note}</div>}
            <div className="two" style={{marginTop:10}}>
              <button onClick={() => toggleChampion(t)}>{t.is_champion ? "Remove Champion" : "Mark Champion"}</button>
              <select defaultValue={t.risk_status || "Active"} onChange={e=>updateRisk(t,e.target.value)}>{statuses.filter(x=>x!=="All").map(x=><option key={x}>{x}</option>)}</select>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}