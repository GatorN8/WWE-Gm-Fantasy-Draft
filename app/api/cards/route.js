function nextWeekday(targetDay) {
  const now = new Date();
  const copy = new Date(now);
  const day = copy.getDay();
  let add = (targetDay - day + 7) % 7;
  if (add === 0) add = 7;
  copy.setDate(copy.getDate() + add);
  return copy.toISOString().slice(0, 10);
}

const SEARCHES = [
  ["Raw", "https://news.google.com/rss/search?q=WWE%20Raw%20preview%20matches%20card%20when%3A7d&hl=en-US&gl=US&ceid=US:en"],
  ["SmackDown", "https://news.google.com/rss/search?q=WWE%20SmackDown%20preview%20matches%20card%20when%3A7d&hl=en-US&gl=US&ceid=US:en"],
  ["PLE", "https://news.google.com/rss/search?q=WWE%20PLE%20match%20card%20upcoming%20when%3A30d&hl=en-US&gl=US&ceid=US:en"]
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

async function headlines(kind, url) {
  try {
    const res = await fetch(url, { next: { revalidate: 900 } });
    const xml = await res.text();
    return getItems(xml).slice(0, 6).map((item) => ({
      kind,
      title: getTag(item, "title"),
      link: getTag(item, "link"),
      source: getTag(item, "source"),
      pubDate: getTag(item, "pubDate")
    })).filter((item) => item.title);
  } catch {
    return [];
  }
}

export async function GET() {
  const rawDate = nextWeekday(1);
  const sdDate = nextWeekday(5);
  const results = [];

  for (const [kind, url] of SEARCHES) {
    results.push(...await headlines(kind, url));
  }

  return Response.json({
    updated_at: new Date().toISOString(),
    schedule: [
      { brand: "Raw", label: "Next Monday Night Raw", date: rawDate, setup_note: "Set expected appearances before the 4-hour deadline." },
      { brand: "SmackDown", label: "Next Friday Night SmackDown", date: sdDate, setup_note: "Set expected appearances before the 4-hour deadline." },
      { brand: "PLE", label: "Upcoming WWE PLE / Special Event", date: "Check source panel", setup_note: "Use official card/news sources before locking expectations." }
    ],
    headlines: results
  });
}