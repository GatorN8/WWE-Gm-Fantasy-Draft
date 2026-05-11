const SOURCES = [
  ["WWE Superstars", "https://www.wwe.com/superstars", "Official WWE roster/champion snapshot"],
  ["SmackDown Hotel WWE Roster", "https://www.thesmackdownhotel.com/roster/wwe/", "Full roster reference with brands, divisions, staff, champions"],
  ["WWE 2K Ratings", "https://www.thesmackdownhotel.com/news/wwe2k26/wwe-2k26-overall-ratings-list-all-superstars-ranked-by-best-rating", "Rating/value reference"],
  ["CBS Sports WWE", "https://www.cbssports.com/wwe/", "Mainstream news and recaps"],
  ["Wrestling Inc", "https://www.wrestlinginc.com/", "Detailed show coverage"],
  ["Ringside News", "https://www.ringsidenews.com/wwe-news/", "Rumor/context source"],
  ["Cageside Seats", "https://www.cagesideseats.com", "News, rumors, recaps, and fan discussion"],
  ["Smark Out Moment Roster", "https://www.smarkoutmoment.com/2026/01/wwe-roster-2026-superstars-list.html", "Independent roster checklist"]
];

function getTitle(html = "") {
  const start = html.toLowerCase().indexOf("<title");
  if (start === -1) return "No title found";
  const openEnd = html.indexOf(">", start);
  if (openEnd === -1) return "No title found";
  const close = html.toLowerCase().indexOf("</title>", openEnd);
  if (close === -1) return "No title found";
  return html.slice(openEnd + 1, close).replace(/\s+/g, " ").trim().slice(0, 160);
}

export async function GET() {
  const results = await Promise.all(SOURCES.map(async ([name, url, use]) => {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0 WWEFantasyRosterCheck/1.0" },
        next: { revalidate: 3600 }
      });
      const text = await res.text();
      return { name, url, use, ok: res.ok, status: res.status, title: getTitle(text) };
    } catch (e) {
      return { name, url, use, ok: false, status: "fetch_failed", title: e.message };
    }
  }));

  return Response.json({ updated_at: new Date().toISOString(), results });
}