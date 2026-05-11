import Link from "next/link";
import LiveNewsPanel from "../lib/LiveNewsPanel";
import { AppShell, AppHeader } from "../lib/ui";

export default function Home() {
  return (
    <main className="page">
      <AppShell>
        <AppHeader eyebrow="Fantasy sportsbook + wrestling GM mode" title="WWE Fantasy League">
          Draft stars, take chase-legends risks, make TKO prediction bets, and run optional GM Booker Mode around real WWE TV.
        </AppHeader>

        <section className="grid-4">
          <Link className="card score-tile" href="/leagues">
            <div className="kicker">Start</div>
            <div className="money" style={{fontSize:24}}>Leagues</div>
            <div className="small">Create, join, or manage drafts.</div>
          </Link>
          <Link className="card score-tile" href="/news">
            <div className="kicker">Live</div>
            <div className="money" style={{fontSize:24}}>News</div>
            <div className="small">Rumors, returns, previews, results.</div>
          </Link>
          <Link className="card score-tile" href="/weekly-preview">
            <div className="kicker">Tonight</div>
            <div className="money" style={{fontSize:24}}>Preview</div>
            <div className="small">Expected Raw/SmackDown cards.</div>
          </Link>
          <Link className="card score-tile" href="/roster-manager">
            <div className="kicker">Commissioner</div>
            <div className="money" style={{fontSize:24}}>Roster</div>
            <div className="small">Add risk picks and missing names.</div>
          </Link>
        </section>

        <section className="grid-3">
          <div className="card"><strong>Main Fantasy</strong><p className="small">Draft, lock, wait for real TV/PLE results, and climb the standings.</p></div>
          <div className="card"><strong>Prediction Bets</strong><p className="small">Use fantasy TKO shares on match results, length, title changes, and props.</p></div>
          <div className="card"><strong>GM Booker Mode</strong><p className="small">Plan weekly shows, expected appearances, production strategy, and bonuses.</p></div>
        </section>

        <LiveNewsPanel compact={true} />
      </AppShell>
    </main>
  );
}