"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getPlayer, getDisplayName, setDisplayName, supabase } from "../../lib/supabaseClient";
import { STARTING_BANK, makeJoinCode, money, currentSeasonByDate } from "../../lib/game";
import { PlayerBanner, AppHeader, AppShell, StatTile } from "../../lib/ui";

export default function LeaguesPage() {
  const [leagues,setLeagues] = useState([]);
  const [name,setName] = useState("");
  const [displayName,setLocalDisplayName] = useState("");
  const [joinCode,setJoinCode] = useState("");
  const [msg,setMsg] = useState("");

  useEffect(() => { setLocalDisplayName(getDisplayName()); load(); }, []);

  function saveName() {
    const clean = displayName.trim() || "Player";
    setDisplayName(clean);
    setMsg("Display name saved.");
    load();
  }

  async function load() {
    if (!supabase) return setMsg("Supabase is not connected.");
    const player = getPlayer();
    const { data, error } = await supabase.from("league_members").select("league_id, leagues(*)").eq("player_key", player.id);
    if (error) return setMsg(error.message);
    setLeagues((data || []).map(x => x.leagues).filter(Boolean));
  }

  async function createLeague(mode) {
    if (!supabase) return setMsg("Supabase is not connected.");
    const player = getPlayer();
    const display = displayName.trim() || getDisplayName() || "Player";
    setDisplayName(display);
    const leagueName = name.trim() || (mode === "solo" ? "One Player Mode" : "Multiplayer League");
    const { data, error } = await supabase.from("leagues").insert({
      name: leagueName,
      mode,
      commissioner_key: player.id,
      join_code: makeJoinCode(),
      starting_bank: STARTING_BANK,
      draft_status: "not_started"
    }).select().single();
    if (error) return setMsg(error.message);

    await supabase.from("league_members").insert({
      league_id: data.id,
      player_key: player.id,
      display_name: display,
      cash: STARTING_BANK,
      tko_shares: 0,
      score: 0,
      trades_remaining: 4,
      waivers_remaining: 1
    });

    setName("");
    await load();
  }

  async function joinLeague() {
    if (!supabase) return setMsg("Supabase is not connected.");
    const player = getPlayer();
    const display = displayName.trim() || getDisplayName() || "Player";
    setDisplayName(display);
    const { data, error } = await supabase.from("leagues").select("*").eq("join_code", joinCode.trim().toUpperCase()).single();
    if (error || !data) return setMsg("League not found.");
    const { error: memberError } = await supabase.from("league_members").insert({
      league_id: data.id,
      player_key: player.id,
      display_name: display,
      cash: data.starting_bank || STARTING_BANK,
      tko_shares: 0,
      score: 0,
      trades_remaining: 4,
      waivers_remaining: 1
    });
    if (memberError) return setMsg(memberError.message);
    setJoinCode("");
    await load();
  }

  async function deleteLeague(id, leagueName) {
    if (!confirm(`Delete "${leagueName}"? This removes the draft, rosters, weekly setups, scoreboard, and ledger for this league.`)) return;
    const { error } = await supabase.from("leagues").delete().eq("id", id);
    if (error) return setMsg(error.message);
    setMsg("Draft deleted.");
    await load();
  }

  const solo = leagues.filter(l => l.mode === "solo");
  const multiplayer = leagues.filter(l => l.mode !== "solo");

  function LeagueCard({ l }) {
    return (
      <div className="row">
        <Link href={`/leagues/${l.id}`}>
          <div className="kicker">{l.mode === "solo" ? "Solo Draft" : "Multiplayer League"}</div>
          <strong>{l.name}</strong>
          <div className="statline">
            <span className="badge">Code: {l.join_code}</span>
            <span className="badge-dark">Draft: {l.draft_status}</span>
            <span className="badge-live">{currentSeasonByDate()}</span>
          </div>
        </Link>
        <button className="danger" style={{marginTop:10}} onClick={() => deleteLeague(l.id, l.name)}>Delete Draft</button>
      </div>
    );
  }

  return (
    <main className="page">
      <AppShell>
        <PlayerBanner />
        <AppHeader eyebrow="League lobby" title="Your Drafts">
          Create a solo run, join friends, or manage multiple leagues from one lobby.
        </AppHeader>

        <section className="grid-3">
          <StatTile label="Starting Bank" value={money(STARTING_BANK)} detail="Balanced fantasy economy" />
          <StatTile label="Live Season" value={currentSeasonByDate()} detail="Auto calculated" live />
          <StatTile label="Your Leagues" value={leagues.length} detail={`${multiplayer.length} multiplayer · ${solo.length} solo`} />
        </section>

        <section className="grid-2">
          <div className="card">
            <div className="kicker">Owner Profile</div>
            <strong>Display Name</strong>
            <p className="small">Appears in scoreboards, bets, drafts, and rosters.</p>
            <input placeholder="Your display name" value={displayName} onChange={e=>setLocalDisplayName(e.target.value)} />
            <button style={{marginTop:10}} onClick={saveName}>Save Name</button>
          </div>

          <div className="card">
            <div className="kicker">League Actions</div>
            <strong>Create or Join</strong>
            <p className="small">Solo is for testing. Multiplayer is for friends and family leagues.</p>
            <input placeholder="New league name" value={name} onChange={e=>setName(e.target.value)} />
            <div className="two" style={{marginTop:10}}>
              <button onClick={() => createLeague("solo")}>Solo</button>
              <button onClick={() => createLeague("multiplayer")}>Multiplayer</button>
            </div>
            <input style={{marginTop:10}} placeholder="Join code" value={joinCode} onChange={e=>setJoinCode(e.target.value)} />
            <button style={{marginTop:10}} onClick={joinLeague}>Join League</button>
          </div>
        </section>

        {msg && <p className="small">{msg}</p>}

        <div className="section-title"><h2>Multiplayer Leagues</h2><span className="badge">{multiplayer.length}</span></div>
        <section className="list">{multiplayer.length ? multiplayer.map(l => <LeagueCard l={l} key={l.id}/>) : <div className="card small">No multiplayer leagues yet.</div>}</section>

        <div className="section-title"><h2>One Player Drafts</h2><span className="badge">{solo.length}</span></div>
        <section className="list">{solo.length ? solo.map(l => <LeagueCard l={l} key={l.id}/>) : <div className="card small">No solo drafts yet.</div>}</section>
      </AppShell>
    </main>
  );
}