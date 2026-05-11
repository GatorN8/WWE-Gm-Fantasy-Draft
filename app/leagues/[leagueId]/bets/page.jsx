"use client";
import { useEffect, useState } from "react";
import { getPlayer, supabase } from "../../../../lib/supabaseClient";
import { AppShell, PlayerBanner, AppHeader, StatTile } from "../../../../lib/ui";
import { stock } from "../../../../lib/game";

export default function BetsPage({ params }) {
  const [member,setMember] = useState(null);
  const [members,setMembers] = useState({});
  const [bets,setBets] = useState([]);
  const [msg,setMsg] = useState("");
  const [form,setForm] = useState({ bet_type:"Match Result", event_label:"", creator_pick:"", line_text:"", stake_tko:1 });

  useEffect(() => { load(); }, []);

  async function load() {
    const player = getPlayer();
    const mem = await supabase.from("league_members").select("*").eq("league_id", params.leagueId).eq("player_key", player.id).single();
    setMember(mem.data || null);
    const allMembers = await supabase.from("league_members").select("*").eq("league_id", params.leagueId);
    const map = {};
    (allMembers.data || []).forEach(m => map[m.player_key] = m.display_name);
    setMembers(map);
    const b = await supabase.from("prediction_bets").select("*").eq("league_id", params.leagueId).order("created_at", { ascending:false });
    setBets(b.data || []);
  }

  async function createBet() {
    const player = getPlayer();
    const stake = Number(form.stake_tko) || 0;
    if (!member) return setMsg("Join the league first.");
    if (!form.event_label.trim() || !form.creator_pick.trim()) return setMsg("Event and pick are required.");
    if (stake <= 0) return setMsg("Stake must be at least 1 TKO share.");
    if ((Number(member.tko_shares) || 0) < stake) return setMsg("Not enough TKO shares.");
    const { error } = await supabase.from("prediction_bets").insert({
      league_id: params.leagueId,
      creator_player_key: player.id,
      bet_type: form.bet_type,
      event_label: form.event_label.trim(),
      creator_pick: form.creator_pick.trim(),
      line_text: form.line_text.trim(),
      stake_tko: stake,
      status: "open"
    });
    if (error) return setMsg(error.message);
    await supabase.from("league_members").update({ tko_shares: Number(member.tko_shares || 0) - stake }).eq("id", member.id);
    setForm({ bet_type:"Match Result", event_label:"", creator_pick:"", line_text:"", stake_tko:1 });
    setMsg("Prediction posted. Stake is locked.");
    await load();
  }

  async function acceptBet(bet) {
    const player = getPlayer();
    if (!member) return setMsg("Join the league first.");
    if (bet.creator_player_key === player.id) return setMsg("You cannot accept your own bet.");
    if (bet.status !== "open") return setMsg("This bet is not open.");
    const opponentPick = prompt("Your pick / prediction?");
    if (!opponentPick) return;
    const stake = Number(bet.stake_tko) || 0;
    if ((Number(member.tko_shares) || 0) < stake) return setMsg("Not enough TKO shares.");
    const { error } = await supabase.from("prediction_bets").update({
      opponent_player_key: player.id,
      opponent_pick: opponentPick,
      status: "accepted",
      accepted_at: new Date().toISOString()
    }).eq("id", bet.id);
    if (error) return setMsg(error.message);
    await supabase.from("league_members").update({ tko_shares: Number(member.tko_shares || 0) - stake }).eq("id", member.id);
    setMsg("Bet accepted. Stakes are locked.");
    await load();
  }

  async function cancelBet(bet) {
    const player = getPlayer();
    if (bet.creator_player_key !== player.id) return setMsg("Only the creator can cancel this open bet.");
    if (bet.status !== "open") return setMsg("Only open bets can be cancelled.");
    const creator = await supabase.from("league_members").select("*").eq("league_id", params.leagueId).eq("player_key", bet.creator_player_key).single();
    if (creator.data) await supabase.from("league_members").update({ tko_shares: Number(creator.data.tko_shares || 0) + Number(bet.stake_tko || 0) }).eq("id", creator.data.id);
    await supabase.from("prediction_bets").update({ status:"cancelled", result_note:"Cancelled and refunded." }).eq("id", bet.id);
    setMsg("Bet cancelled and refunded.");
    await load();
  }

  async function resolveBet(bet, result) {
    const player = getPlayer();
    if (bet.creator_player_key !== player.id) return setMsg("For now, only the bet creator can resolve it.");
    if (bet.status !== "accepted") return setMsg("Only accepted bets can be resolved.");
    const stake = Number(bet.stake_tko || 0);
    let winnerKey = null;
    let note = "";
    if (result === "creator") { winnerKey = bet.creator_player_key; note = "Creator prediction won."; }
    else if (result === "opponent") { winnerKey = bet.opponent_player_key; note = "Opponent prediction won."; }
    else { note = "Push/no contest. Both stakes refunded."; }
    if (winnerKey) {
      const winner = await supabase.from("league_members").select("*").eq("league_id", params.leagueId).eq("player_key", winnerKey).single();
      if (winner.data) await supabase.from("league_members").update({ tko_shares: Number(winner.data.tko_shares || 0) + (stake * 2) }).eq("id", winner.data.id);
    } else {
      for (const key of [bet.creator_player_key, bet.opponent_player_key]) {
        const m = await supabase.from("league_members").select("*").eq("league_id", params.leagueId).eq("player_key", key).single();
        if (m.data) await supabase.from("league_members").update({ tko_shares: Number(m.data.tko_shares || 0) + stake }).eq("id", m.data.id);
      }
    }
    await supabase.from("prediction_bets").update({ status:"resolved", winner_player_key:winnerKey, result_note:note, resolved_at:new Date().toISOString() }).eq("id", bet.id);
    setMsg("Bet resolved.");
    await load();
  }

  function name(key) { return members[key] || "Player"; }
  const open = bets.filter(b=>b.status==="open").length;
  const active = bets.filter(b=>b.status==="accepted").length;
  const resolved = bets.filter(b=>b.status==="resolved").length;

  return (
    <main className="page">
      <AppShell leagueId={params.leagueId}>
        <PlayerBanner />
        <AppHeader eyebrow="In-game TKO only" title="Live Prediction Markets">
          Create prop-style fantasy markets for match winners, match length, title changes, returns, and show moments. No real money.
        </AppHeader>

        <section className="grid-4">
          <StatTile label="Your TKO" value={stock(member?.tko_shares || 0)} detail="Betting power" />
          <StatTile label="Open Markets" value={open} detail="Waiting for action" live={open>0} />
          <StatTile label="Active Bets" value={active} detail="Stakes locked" />
          <StatTile label="Resolved" value={resolved} detail="Completed markets" />
        </section>

        <section className="grid-2">
          <div>
            <div className="section-title"><h2>Markets</h2><span className="badge">{bets.length}</span></div>
            <section className="list">
              {bets.map(bet => (
                <div className="market" key={bet.id}>
                  <div className="market-grid">
                    <div>
                      <div className="kicker">{bet.bet_type} · {bet.status}</div>
                      <strong>{bet.event_label}</strong>
                      <div className="small">{name(bet.creator_player_key)}: {bet.creator_pick}</div>
                      {bet.opponent_player_key && <div className="small">{name(bet.opponent_player_key)}: {bet.opponent_pick}</div>}
                      {bet.line_text && <div className="tiny">Line: {bet.line_text}</div>}
                    </div>
                    <div><span className="badge">{stock(bet.stake_tko)} TKO</span></div>
                  </div>
                  {bet.result_note && <p className="small">{bet.result_note}</p>}
                  {bet.status === "open" && <div className="two" style={{marginTop:10}}><button onClick={() => acceptBet(bet)}>Accept</button><button className="danger" onClick={() => cancelBet(bet)}>Cancel</button></div>}
                  {bet.status === "accepted" && <div className="grid-3" style={{marginTop:10}}><button onClick={() => resolveBet(bet, "creator")}>Creator Won</button><button onClick={() => resolveBet(bet, "opponent")}>Opponent Won</button><button onClick={() => resolveBet(bet, "push")}>Push</button></div>}
                </div>
              ))}
            </section>
          </div>

          <div className="slip">
            <div className="kicker">Bet Slip</div>
            <h2>Create Market</h2>
            <p className="small">Post a fantasy prediction for someone else to accept.</p>
            <select value={form.bet_type} onChange={e=>setForm({...form,bet_type:e.target.value})}>
              <option>Match Result</option>
              <option>Match Length</option>
              <option>Title Change</option>
              <option>Surprise Return</option>
              <option>Promo / Segment</option>
              <option>Show Opener / Main Event</option>
              <option>Custom Prop</option>
            </select>
            <input style={{marginTop:10}} placeholder="Event / match" value={form.event_label} onChange={e=>setForm({...form,event_label:e.target.value})}/>
            <input style={{marginTop:10}} placeholder="Your pick" value={form.creator_pick} onChange={e=>setForm({...form,creator_pick:e.target.value})}/>
            <input style={{marginTop:10}} placeholder="Line/details" value={form.line_text} onChange={e=>setForm({...form,line_text:e.target.value})}/>
            <input style={{marginTop:10}} type="number" placeholder="TKO stake" value={form.stake_tko} onChange={e=>setForm({...form,stake_tko:e.target.value})}/>
            <button style={{marginTop:10}} onClick={createBet}>Post Market</button>
            {msg && <p className="small">{msg}</p>}
          </div>
        </section>
      </AppShell>
    </main>
  );
}