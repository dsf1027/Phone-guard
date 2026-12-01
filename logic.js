// Scoring and bookkeeping. Pure functions (unit-tested).
// state: { carrier, system, items: { [id]: { s: "done" | "skip", at: "YYYY-MM-DD" } } }

export const REVIEW_DAYS = 180; // a finished item is worth another look after half a year

export const applies = (item, state) => !item.only || item.only === state.system;

export function stepsFor(item, state) {
  const s = item.steps;
  if (Array.isArray(s)) return s;
  return s[state.carrier] || s[state.system] || Object.values(s)[0];
}

const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

// "todo" | "done" | "skip" | "review" (done long ago)
export function statusOf(item, state, today) {
  const r = state.items[item.id];
  if (!r) return "todo";
  if (r.s === "skip") return "skip";
  return today && r.at && days(r.at, today) >= REVIEW_DAYS ? "review" : "done";
}

// Score 0..100: weighted share of the items that apply to this phone and were not marked "해당 없음".
export function score(items, state) {
  let total = 0, got = 0, done = 0, left = 0;
  for (const it of items) {
    if (!applies(it, state)) continue;
    const r = state.items[it.id];
    if (r && r.s === "skip") continue;
    total += it.weight;
    if (r && r.s === "done") { got += it.weight; done++; } else left++;
  }
  return { score: total ? Math.round((got / total) * 100) : 0, done, left, total };
}

export function grade(s) {
  if (s >= 90) return { label: "튼튼", color: "#1f9d55" };
  if (s >= 60) return { label: "보통", color: "#d99a00" };
  if (s >= 30) return { label: "허술", color: "#e2662a" };
  return { label: "위험", color: "#d93a3a" };
}

// What to do next: unfinished items, most important first (keeps the list order within a weight).
export function nextUp(items, state, n = 3) {
  return items.filter((it) => applies(it, state) && !state.items[it.id]).sort((a, b) => b.weight - a.weight).slice(0, n);
}

export function setStatus(state, id, s, today) {
  const items = { ...state.items };
  if (s === "todo") delete items[id]; else items[id] = { s, at: today };
  return { ...state, items };
}

export function sanitize(raw, carriers, systems, items) {
  const st = { carrier: null, system: null, items: {} };
  if (!raw || typeof raw !== "object") return st;
  if (carriers.some((c) => c.id === raw.carrier)) st.carrier = raw.carrier;
  if (systems.some((c) => c.id === raw.system)) st.system = raw.system;
  for (const it of items) { const r = raw.items && raw.items[it.id]; if (r && (r.s === "done" || r.s === "skip")) st.items[it.id] = { s: r.s, at: /^\d{4}-\d{2}-\d{2}$/.test(r.at) ? r.at : null }; }
  return st;
}
