"use client";
import { LeagueMenu, PlayerBanner, AppHeader } from "../../../../lib/ui";
import LiveNewsPanel from "../../../../lib/LiveNewsPanel";

export default function LeagueNewsPage({ params }) {
 return (
  <main className="page">
    <PlayerBanner />
    <LeagueMenu id={params.leagueId}/>
    <AppHeader eyebrow="Commissioner hub" title="League News & Rumors">
      Scroll live WWE news before scoring weekly shows, adjusting momentum, and reviewing expected appearances.
    </AppHeader>

    <section className="grid-3">
      <div className="news-item"><strong>Official Results</strong><p className="small">Use WWE.com for final scoring confirmation.</p></div>
      <div className="news-item"><strong>Major Recap</strong><p className="small">Use CBS Sports and Wrestling Inc for recap context.</p></div>
      <div className="news-item"><strong>Weekly Preview</strong><p className="small">Use the Weekly Preview tab before showtime.</p></div>
    </section>

    <LiveNewsPanel />
  </main>
 );
}