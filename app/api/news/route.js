const FEEDS = [
  ["WWE Top News", "https://news.google.com/rss/search?q=WWE%20when%3A3d&hl=en-US&gl=US&ceid=US:en"],
  ["Cageside Seats", "https://news.google.com/rss/search?q=site%3Acagesideseats.com%20WWE%20when%3A7d&hl=en-US&gl=US&ceid=US:en"],
  ["Raw News", "https://news.google.com/rss/search?q=WWE%20Raw%20preview%20results%20when%3A7d&hl=en-US&gl=US&ceid=US:en"],
  ["SmackDown News", "https://news.google.com/rss/search?q=WWE%20SmackDown%20preview%20results%20when%3A7d&hl=en-US&gl=US&ceid=US:en"],
  ["NXT News", "https://news.google.com/rss/search?q=WWE%20NXT%20preview%20results%20when%3A7d&hl=en-US&gl=US&ceid=US:en"],
  ["PLE / Premium Live Event", "https://news.google.com/rss/search?q=WWE%20PLE%20card%20matches%20premium%20live%20event%20when%3A14d&hl=en-US&gl=US&ceid=US:en"],
  ["Champions / Titles", "https://news.google.com/rss/search?q=WWE%20champion%20title%20change%20when%3A14d&hl=en-US&gl=US&ceid=US:en"],
  ["Injury / Return Watch", "https://news.google.com/rss/search?q=WWE%20injury%20return%20debut%20when%3A14d&hl=en-US&gl=US&ceid=US:en"]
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

function summarize(title = "") {
  const clean = title.replace(/ - [^-]+$/, "").trim();
  if (/preview|card|match|advertised|set for/i.test(clean)) return "Preview/card item: useful for expected appearances and weekly show setup.";
  if (/results|winner|defeat|retains|champion|title/i.test(clean)) return "Results/champion item: useful for scoring, title changes, cash boosts, and momentum.";
  if (/injury|return|debut|released|signed/i.test(clean)) return "Roster status item: check waivers, inactive risk, or possible bonus value.";
  if (/rumor|report|expected|plans|spoiler/i.test(clean)) return "Rumor/context item: useful for planning, but not final scoring proof.";
  return "News item: review for roster momentum, storyline value, or fantasy impact.";
}

export async function GET() {
  const all = [];

  for (const [category, url] of FEEDS) {
    try {
      const res = await fetch(url, { next: { revalidate: 600 } });
      const xml = await res.text();
      const items = getItems(xml);

      for (const item of items.slice(0, 10)) {
        const title = getTag(item, "title");
        const link = getTag(item, "link");
        const pubDate = getTag(item, "pubDate");
        const source = getTag(item, "source");
        if (title && link) {
          all.push({ category, title, link, pubDate, source, quick_read: summarize(title) });
        }
      }
    } catch (e) {
      all.push({
        category,
        title: "Could not load feed",
        link: "",
        pubDate: "",
        source: "System",
        quick_read: e.message
      });
    }
  }

  const seen = new Set();
  const deduped = all.filter((item) => {
    const key = item.title.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 36);

  return Response.json({ updated_at: new Date().toISOString(), articles: deduped });
}