const SHOWS = [
  {
    brand: "Raw",
    label: "Monday Night Raw",
    weekday: 1,
    hourET: 20,
    query: "WWE Raw preview card matches tonight"
  },
  {
    brand: "SmackDown",
    label: "Friday Night SmackDown",
    weekday: 5,
    hourET: 20,
    query: "WWE SmackDown preview card matches tonight"
  }
];

function decodeHtml(value = "") {
  return value
    .replaceAll("<![CDATA[", "")
    .replaceAll("]]>", "")
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function getTag(block = "", tagName = "") {
  const open = "<" + tagName;
  const close = "</" + tagName + ">";
  const lower = block.toLowerCase();
  const start = lower.indexOf(open.toLowerCase());
  if (start === -1) return "";
  const openEnd = block.indexOf(">", start);
  if (openEnd === -1) return "";
  const end = lower.indexOf(close.toLowerCase(), openEnd);
  if (end === -1) return "";
  return decodeHtml(block.slice(openEnd + 1, end).trim());
}

function getItems(xml = "") {
  const items = [];
  const lower = xml.toLowerCase();
  let searchFrom = 0;
  while (items.length < 20) {
    const start = lower.indexOf("<item>", searchFrom);
    if (start === -1) break;
    const end = lower.indexOf("</item>", start);
    if (end === -1) break;
    items.push(xml.slice(start, end + 7));
    searchFrom = end + 7;
  }
  return items;
}

function etParts() {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  const parts = Object.fromEntries(fmt.formatToParts(new Date()).map(p => [p.type, p.value]));
  const dowMap = { Sun:0, Mon:1, Tue:2, Wed:3, Thu:4, Fri:5, Sat:6 };
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    dow: dowMap[parts.weekday]
  };
}

function showWindow(show) {
  const now = etParts();
  const nowMs = Date.UTC(now.year, now.month - 1, now.day, now.hour, now.minute);
  let daysUntil = (show.weekday - now.dow + 7) % 7;
  const todayShowMs = Date.UTC(now.year, now.month - 1, now.day, show.hourET, 0);
  if (daysUntil === 0 && nowMs > todayShowMs + 4 * 60 * 60 * 1000) daysUntil = 7;
  const showMs = Date.UTC(now.year, now.month - 1, now.day + daysUntil, show.hourET, 0);
  const previewStartMs = showMs - 3 * 60 * 60 * 1000;
  const withinThreeHours = nowMs >= previewStartMs && nowMs <= showMs;
  const date = new Date(showMs).toISOString().slice(0, 10);
  const hoursUntil = Math.round((showMs - nowMs) / 3600000);
  return { date, withinThreeHours, hoursUntil, showTimeET: "8:00 PM ET", previewWindow: "3 hours before showtime" };
}

async function fetchHeadlines(show) {
  const url = "https://news.google.com/rss/search?q=" + encodeURIComponent(show.query + " when:7d") + "&hl=en-US&gl=US&ceid=US:en";
  try {
    const res = await fetch(url, { next: { revalidate: 900 } });
    const xml = await res.text();
    return getItems(xml).slice(0, 8).map(item => ({
      title: getTag(item, "title"),
      link: getTag(item, "link"),
      source: getTag(item, "source"),
      pubDate: getTag(item, "pubDate")
    })).filter(x => x.title);
  } catch {
    return [];
  }
}

export async function GET() {
  const shows = [];
  for (const show of SHOWS) {
    const window = showWindow(show);
    shows.push({
      ...show,
      ...window,
      headlines: await fetchHeadlines(show)
    });
  }

  const pleUrl = "https://news.google.com/rss/search?q=" + encodeURIComponent("WWE upcoming PLE card matches premium live event when:30d") + "&hl=en-US&gl=US&ceid=US:en";
  let pleHeadlines = [];
  try {
    const res = await fetch(pleUrl, { next: { revalidate: 1800 } });
    const xml = await res.text();
    pleHeadlines = getItems(xml).slice(0, 8).map(item => ({
      title: getTag(item, "title"),
      link: getTag(item, "link"),
      source: getTag(item, "source"),
      pubDate: getTag(item, "pubDate")
    })).filter(x => x.title);
  } catch {}

  return Response.json({
    updated_at: new Date().toISOString(),
    note: "Preview headlines update from current news feeds. Official cards should be commissioner-reviewed.",
    shows,
    ple: {
      brand: "PLE",
      label: "Upcoming WWE Premium Live Event",
      headlines: pleHeadlines
    }
  });
}