"use client";
import Link from "next/link";
import { currentSeasonByDate, SEASON_ORDER } from "../../../../lib/game";
import { PlayerBanner, LeagueMenu, AppHeader } from "../../../../lib/ui";

export default function SeasonPage({ params }) {
  const liveSeason = currentSeasonByDate();

  return (
    <main className="page">
      <PlayerBanner />
      <LeagueMenu id={params.leagueId} />

      <AppHeader eyebrow="Live season calendar" title="Big 4 Cycle">
        The app now calculates the fantasy season automatically based on when the user is playing.
      </AppHeader>

      <section className="card" style={{marginTop:16}}>
        <strong>Current Live Season</strong>
        <div className="money">{liveSeason}</div>
        <p className="small">
          No manual default is used. The season follows the Big 4 rhythm live by calendar window:
          SummerSlam → Survivor Series → Royal Rumble → WrestleMania.
        </p>
      </section>

      <section className="list">
        {SEASON_ORDER.map((season, index) => (
          <div className="row" key={season}>
            <strong>{index + 1}. {season}</strong>
            <div className="small">
              {season === "SummerSlam Season" && "After WrestleMania, building toward SummerSlam."}
              {season === "Survivor Series Season" && "After SummerSlam, building toward Survivor Series."}
              {season === "Royal Rumble Season" && "After Survivor Series, building toward Royal Rumble."}
              {season === "WrestleMania Season" && "After Royal Rumble, building toward WrestleMania."}
            </div>
            {liveSeason === season && <span className="badge">Live Now</span>}
          </div>
        ))}
      </section>

      <section className="card" style={{marginTop:16}}>
        <strong>Future upgrade</strong>
        <p className="small">
          For exact yearly cutover dates, we can add a commissioner-editable PLE calendar table.
          That would let the app switch seasons immediately after the real SummerSlam, Survivor Series,
          Royal Rumble, and WrestleMania dates each year.
        </p>
      </section>

      <section className="grid">
        <Link className="button-card" href={`/leagues/${params.leagueId}`}>Back to League</Link>
      </section>
    </main>
  );
}