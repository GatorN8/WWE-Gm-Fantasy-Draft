"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabaseClient";
import { money, currentSeasonByDate, weeklyDraftWindow } from "../../../lib/game";
import { PlayerBanner, AppHeader, AppShell, StatTile } from "../../../lib/ui";

export default function LeaguePage({ params }) {
  const [league,setLeague] = useState(null);
  const [members,setMembers] = useState([]);
  const [rosterCount,setRosterCount] = useState(0);
  const [windowInfo,setWindowInfo] = useState(weeklyDraftWindow());

  useEffect(() => { load(); const t=setInterval(()=>setWindowInfo(weeklyDraftWindow()), 60000); return ()=>clearInterval(t); }, []);

  async function load() {
    const { data } = await supabase.from("leagues").select("*").eq("id", params.leagueId).single();
    setLeague(data);
    const m = await supabase.from("league_members").select("*").eq("league_id", params.leagueId);
    setMembers(m.data || []);
    const r = await supabase.from("rosters").select("id", { count: "exact" }).eq("league_id", params.leagueId);
    setRosterCount(r.count || 0);
  }

  async function updateDraft(status) {
    await supabase.from("leagues").update({ draft_status: status }).eq("id", params.leagueId);
    await load();
  }

  async function closeDraft() {
    if (!confirm("Close and lock the draft? After this, new roster adds are only allowed during the Wednesday 12–4 PM ET weekly draft window.")) return;
    await updateDraft("complete");
  }

  async function resetDraft() {
    if (!confirm("Reset this draft? This clears rosters, picks, weekly setups, expectations, and ledger for this league.")) return;
    await supabase.from("rosters").delete().eq("league_id", params.leagueId);
    await supabase.from("draft_picks").delete().eq("league_id", params.leagueId);
    await supabase.from("ledger").delete().eq("league_id", params.leagueId);
    await supabase.from("weekly_setups").delete().eq("league_id", params.leagueId);
    await supabase.from("show_expectations").delete().eq("league_id", params.leagueId);
    await supabase.from("leagues").update({ draft_status: "not_started" }).eq("id", params.leagueId);
    await load();
  }

  if (!league) return <main className="page"><h1>Loading...</h1></main>;

  return (
    <main className="page">
      <AppShell leagueId={params.leagueId}>
        <PlayerBanner />
        <AppHeader eyebrow={league.mode} title={league.name}>
          Draft and lock the main fantasy roster, then use news, previews, bets, and GM mode around real WWE results.
        </AppHeader>

        <section className="grid-4">
          <StatTile label="Join Code" value={league.join_code} detail="Share with friends" />
          <StatTile label="Live Season" value={currentSeasonByDate()} detail="Big 4 cycle" live />
          <StatTile label="Roster" value={rosterCount} detail="Drafted picks" />
          <StatTile label="Draft Window" value={windowInfo.label} detail={windowInfo.description} live={windowInfo.isOpen} />
        </section>

        <section className="grid-2">
          <div className="card">
            <div className="kicker">Main Fantasy Game</div>
            <h2>Draft, Lock, Score</h2>
            <p className="small">Build your roster, close the draft, then let live WWE TV and PLE results drive score, cash, momentum, standings, and prediction bets.</p>
            <div className="statline">
              <span className="badge">{rosterCount} roster picks</span>
              <span className={windowInfo.isOpen ? "badge-live" : "badge-dark"}>Weekly draft window: {windowInfo.label}</span>
            </div>

            <section className="grid">
              {league.draft_status === "not_started" && <button onClick={() => updateDraft("in_progress")}>Start Opening Draft</button>}
              {league.draft_status === "in_progress" && <>
                <Link className="button-card gold" href={`/leagues/${params.leagueId}/draft`}>Continue Opening Draft</Link>
                <button onClick={closeDraft}>Close / Lock Draft</button>
              </>}
              {league.draft_status === "complete" && <>
                <Link className="button-card gold" href={`/leagues/${params.leagueId}/draft`}>{windowInfo.isOpen ? "Weekly Draft Window Open" : "View Draft Pool"}</Link>
                <Link className="button-card" href={`/leagues/${params.leagueId}/scoreboard`}>Scoreboard</Link>
                <Link className="button-card" href={`/leagues/${params.leagueId}/bets`}>Live Prediction Bets</Link>
                <Link className="button-card" href={`/leagues/${params.leagueId}/roster`}>Roster</Link>
              </>}
            </section>
          </div>

          <div className="card">
            <div className="kicker">GM Booker Side Game</div>
            <h2>Plan the Show</h2>
            <p className="small">A separate optional mode for expected appearances, production strategy, show focus, TKO bonuses, and weekly preview scouting.</p>
            <section className="grid">
              <Link className="button-card" href={`/leagues/${params.leagueId}/weekly`}>Weekly Show Setup</Link>
              <Link className="button-card" href="/weekly-preview">Weekly Live Preview</Link>
              <Link className="button-card" href={`/leagues/${params.leagueId}/news`}>News & Rumors</Link>
              <Link className="button-card" href={`/leagues/${params.leagueId}/stock`}>TKO Stock</Link>
            </section>
          </div>
        </section>

        <div className="section-title"><h2>League Owners</h2><span className="badge">{members.length}</span></div>
        <section className="grid-3">
          {members.map(m => <div className="card" key={m.id}><strong>{m.display_name}</strong><div className="small">Cash: {money(m.cash)} · Score: {money(m.score)} · TKO: {m.tko_shares || 0}</div></div>)}
        </section>

        <section className="grid">
          <button className="danger" onClick={resetDraft}>Reset Draft</button>
        </section>
      </AppShell>
    </main>
  );
}