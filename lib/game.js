export const STARTING_BANK = 1000000;
export const TKO_FALLBACK_PRICE = 186.79;

export function money(n) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n || 0);
}

export function stock(n) {
  return Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
}

export function makeJoinCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export function salaryFromRating(row) {
  const r = row?.rating || 70;
  const role = row?.role || "Wrestler";
  const status = row?.risk_status || "Active";

  const legendCost = legendContract(row);
  if (legendCost) return legendCost;

  if (role === "Producer" || status === "Producer") return r >= 85 ? 90000 : 45000;
  if (["Commentator","Executive","Authority Figure"].includes(role)) return r >= 94 ? 180000 : r >= 88 ? 115000 : r >= 82 ? 75000 : 35000;
  if (role === "Manager") return r >= 94 ? 160000 : r >= 85 ? 90000 : 40000;
  if (["Ring Announcer","Interviewer"].includes(role)) return r >= 82 ? 35000 : 18000;
  if (role === "Placeholder") return 35000;

  if (r >= 96) return 600000;
  if (r >= 93) return 450000;
  if (r >= 90) return 320000;
  if (r >= 86) return 190000;
  if (r >= 82) return 110000;
  if (r >= 78) return 65000;
  if (r >= 72) return 35000;
  return 15000;
}

export function weeklyValue(row) {
  const r = row.rating || 70;
  if (row.is_champion) return Math.floor((r >= 95 ? 5000000 : r >= 90 ? 3500000 : 2200000) * 1.25);
  if (row.role === "Legend") return r >= 97 ? 8500000 : r >= 94 ? 6000000 : r >= 90 ? 3500000 : 1800000;
  if (row.role === "Commentator") return Math.floor(salaryFromRating(row) * .24);
  if (["Executive","Authority Figure"].includes(row.role)) return Math.floor(salaryFromRating(row) * .22);
  if (row.role === "Manager") return Math.floor(salaryFromRating(row) * .20);
  if (["Ring Announcer","Interviewer"].includes(row.role)) return Math.floor(salaryFromRating(row) * .18);
  if (r >= 96) return 4500000;
  if (r >= 93) return 3500000;
  if (r >= 90) return 2600000;
  if (r >= 86) return 1900000;
  if (r >= 82) return 1250000;
  if (r >= 78) return 800000;
  if (r >= 72) return 450000;
  return 200000;
}

export function etShowInfo(brand) {
  const meta = brand === "Raw"
    ? { day: 1, hour: 20, label: "Monday Night Raw" }
    : { day: 5, hour: 20, label: "Friday Night SmackDown" };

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
  const nowMs = Date.UTC(Number(parts.year), Number(parts.month)-1, Number(parts.day), Number(parts.hour), Number(parts.minute));
  let daysUntil = (meta.day - dowMap[parts.weekday] + 7) % 7;
  if (daysUntil === 0 && Number(parts.hour) >= meta.hour) daysUntil = 7;

  const showMs = Date.UTC(Number(parts.year), Number(parts.month)-1, Number(parts.day)+daysUntil, meta.hour, 0);
  const deadlineMs = showMs - (4*60*60*1000);
  const key = new Date(showMs).toISOString().slice(0,10);

  return {
    brand,
    label: meta.label,
    show_key: key,
    show_day: key,
    allowed: nowMs < deadlineMs,
    deadline_label: new Date(deadlineMs).toISOString().slice(0,10) + " 4:00 PM ET"
  };
}

export function leagueMenu(id) {
  return [
    ["League", `/leagues/${id}`],
    ["Draft", `/leagues/${id}/draft`],
    ["Roster", `/leagues/${id}/roster`],
    ["Weekly", `/leagues/${id}/weekly`],
    ["Scoreboard", `/leagues/${id}/scoreboard`],
    ["Income", `/leagues/${id}/income`],
    ["TKO", `/leagues/${id}/stock`],
    ["Trades", `/leagues/${id}/trades`],
    ["Waivers", `/leagues/${id}/waivers`],
    ["Champions", `/leagues/${id}/champions`],
    ["News", `/leagues/${id}/news`],
    ["Cards", `/cards`],
    ["Bets", `/leagues/${id}/bets`],
    ["Season", `/leagues/${id}/season`]
  ];
}


export const SEASON_ORDER = [
  "SummerSlam Season",
  "Survivor Series Season",
  "Royal Rumble Season",
  "WrestleMania Season"
];

export function currentSeasonByDate(now = new Date()) {
  // Date-based live fantasy cycle.
  // This follows the WWE Big 4 rhythm:
  // After WrestleMania -> SummerSlam Season
  // After SummerSlam -> Survivor Series Season
  // After Survivor Series -> Royal Rumble Season
  // After Royal Rumble -> WrestleMania Season
  //
  // Exact PLE dates move each year, so this uses live calendar windows.
  // Later, this can be upgraded to pull exact PLE dates from a schedule table/API.
  const month = now.getMonth() + 1;

  if (month >= 4 && month <= 8) return "SummerSlam Season";
  if (month >= 9 && month <= 11) return "Survivor Series Season";
  if (month === 12 || month === 1) return "Royal Rumble Season";
  return "WrestleMania Season";
}

export function nextSeason(current) {
  const index = SEASON_ORDER.indexOf(current || currentSeasonByDate());
  if (index === -1) return currentSeasonByDate();
  return SEASON_ORDER[(index + 1) % SEASON_ORDER.length];
}


export function riskBonus(row) {
  if (!row) return 0;
  if (legendTier(row) === "Mythic Legend") return row.appearance_bonus ? Number(row.appearance_bonus) : 20000000;
  if (legendTier(row) === "Legendary") return row.appearance_bonus ? Number(row.appearance_bonus) : 12000000;
  if (row.appearance_bonus) return Number(row.appearance_bonus) || 0;
  const status = row.risk_status || "Active";
  const rating = row.rating || 70;
  if (status === "Rumor") return rating >= 90 ? 12000000 : 7000000;
  if (status === "Alumni") return rating >= 90 ? 10000000 : 5000000;
  if (status === "Inactive") return rating >= 90 ? 8000000 : 4000000;
  if (status === "Producer") return rating >= 85 ? 5000000 : 2500000;
  if (status === "Placeholder") return 6000000;
  return 0;
}

export function riskDiscount(row) {
  const status = row?.risk_status || "Active";
  if (status === "Rumor") return 0.45;
  if (status === "Inactive") return 0.65;
  if (status === "Alumni") return 0.75;
  if (status === "Producer") return 0.55;
  if (status === "Placeholder") return 0.35;
  return 1;
}


export function adjustedSalary(row) {
  const base = salaryFromRating(row || {});
  return Math.max(5000, Math.floor(base * riskDiscount(row || {})));
}


export function etNowParts() {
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
    dow: dowMap[parts.weekday],
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    label: `${parts.weekday} ${parts.month}/${parts.day}/${parts.year} ${parts.hour}:${parts.minute} ET`
  };
}

export function weeklyDraftWindow(now = etNowParts()) {
  const minutes = now.hour * 60 + now.minute;
  const start = 12 * 60;
  const end = 16 * 60;
  const isOpen = now.dow === 3 && minutes >= start && minutes < end;
  return {
    isOpen,
    label: isOpen ? "Open now" : "Closed",
    description: "Weekly add/drop draft window: Wednesdays from 12:00 PM to 4:00 PM Eastern Time",
    currentET: now.label
  };
}

export function canDraftNow(league) {
  if (!league) return false;
  if (league.draft_status === "not_started" || league.draft_status === "in_progress") return true;
  return weeklyDraftWindow().isOpen;
}


export function rarityLabel(row) {
  const r = row?.rating || 70;
  const status = row?.risk_status || "Active";

  const lt = legendTier(row);
  if (lt) return lt;
  if (status === "Rumor" || status === "Placeholder") return "Chase Risk";
  if (r >= 95) return "Franchise";
  if (r >= 90) return "Main Event";
  if (r >= 86) return "Featured";
  if (r >= 82) return "Breakout";
  return "Depth";
}



export function legendTier(row) {
  const name = (row?.name || "").toLowerCase();
  const role = row?.role || "";
  const r = row?.rating || 70;

  const mythicNames = [
    "undertaker",
    "the rock",
    "stone cold",
    "steve austin",
    "john cena",
    "hulk hogan",
    "ric flair",
    
    "triple h",
    "shawn michaels",
    "batista",
    "brock lesnar"
  ];

  const legendaryNames = [
    "mick foley",
    "kane",
    "kurt angle",
    
    "bret hart",
    "edge",
    "trish stratus",
    "lita",
    
    "goldberg",
    "beth phoenix",
    "aj lee",
    "the hardy boyz",
    "jeff hardy",
    "matt hardy",
    "diamond dallas page",
    "ddp"
  ];

  if (mythicNames.some(x => name.includes(x))) return "Mythic Legend";
  if (legendaryNames.some(x => name.includes(x))) return "Legendary";
  if (role === "Legend" && r >= 96) return "Mythic Legend";
  if (role === "Legend" && r >= 92) return "Legendary";
  if (role === "Legend") return "Classic Legend";
  return null;
}

export function legendContract(row) {
  const tier = legendTier(row);
  const r = row?.rating || 70;

  if (tier === "Mythic Legend") {
    if (r >= 98) return 1200000;
    if (r >= 96) return 1000000;
    return 850000;
  }

  if (tier === "Legendary") {
    if (r >= 94) return 750000;
    if (r >= 90) return 600000;
    return 450000;
  }

  if (tier === "Classic Legend") {
    return r >= 90 ? 400000 : 300000;
  }

  return null;
}
