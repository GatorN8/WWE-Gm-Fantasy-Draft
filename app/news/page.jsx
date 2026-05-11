"use client";
import { GlobalMenu, PlayerBanner, AppHeader } from "../../lib/ui";
import LiveNewsPanel from "../../lib/LiveNewsPanel";

export default function GlobalNewsPage() {
  return (
    <main className="page">
      <PlayerBanner />
      <GlobalMenu />
      <AppHeader eyebrow="Global hub" title="Live News & Rumors">
        Scroll through current WWE news, rumors, previews, injuries, returns, title updates, and results. Tap any article to open the source.
      </AppHeader>

      <section className="grid-3">
        <div className="news-item"><strong>Scoring Use</strong><p className="small">Use official results for points. Use recaps for context and momentum.</p></div>
        <div className="news-item"><strong>Rumor Use</strong><p className="small">Use rumors for planning only. Do not finalize scoring from rumors.</p></div>
        <div className="news-item"><strong>Weekly Setup</strong><p className="small">Check previews before locking who you expect on Raw or SmackDown.</p></div>
      </section>

      <LiveNewsPanel />
    </main>
  );
}