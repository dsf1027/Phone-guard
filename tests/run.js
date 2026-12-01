// Unit tests: node tests/run.js
import assert from "node:assert/strict";
import { ITEMS, GROUPS, CARRIERS, SYSTEMS, EMERGENCY, LINK_HOSTS, CHECKED } from "../data.js";
import { applies, stepsFor, statusOf, score, grade, nextUp, setStatus, sanitize, REVIEW_DAYS } from "../logic.js";

let n = 0;
const test = (name, fn) => { fn(); n++; console.log("ok  ", name); };
const fresh = (o = {}) => ({ carrier: "skt", system: "android", items: {}, ...o });

test("data: every item is complete and belongs to a group", () => {
  const ids = new Set();
  for (const it of ITEMS) {
    assert.ok(!ids.has(it.id), "duplicate id " + it.id); ids.add(it.id);
    assert.ok(GROUPS.some((g) => g.id === it.group), it.id + " group");
    assert.ok([1, 2, 3].includes(it.weight), it.id + " weight");
    assert.ok(["official", "guide"].includes(it.basis), it.id + " basis");
    assert.ok(it.title.length > 3 && it.why.length > 10, it.id + " text");
    assert.ok(!it.only || SYSTEMS.some((s) => s.id === it.only));
  }
  for (const g of GROUPS) assert.ok(ITEMS.some((it) => it.group === g.id), "empty group " + g.id);
  assert.match(CHECKED, /^\d{4}-\d{2}-\d{2}$/);
});

test("data: steps exist for every carrier and system combination", () => {
  for (const it of ITEMS) for (const c of CARRIERS) for (const s of SYSTEMS) {
    const st = { carrier: c.id, system: s.id, items: {} };
    if (!applies(it, st)) continue;
    const steps = stepsFor(it, st);
    assert.ok(Array.isArray(steps) && steps.length >= 1 && steps.every((x) => typeof x === "string" && x.length > 5), `${it.id} ${c.id} ${s.id}`);
    if (!Array.isArray(it.steps)) {
      const keys = Object.keys(it.steps);
      const byCarrier = keys.every((k) => CARRIERS.some((x) => x.id === k)), bySystem = keys.every((k) => SYSTEMS.some((x) => x.id === k));
      assert.ok(byCarrier || bySystem, it.id + " mixes carrier and system keys");
      assert.equal(keys.length, byCarrier ? CARRIERS.length : SYSTEMS.length, it.id + " misses a variant");
    }
  }
});

test("data: links are https and only go to the allowed official hosts; phone numbers are short codes", () => {
  const urls = [...ITEMS.flatMap((it) => it.links.map((l) => l.url)), ...EMERGENCY.flatMap((e) => e.steps.filter((s) => s.url).map((s) => s.url))];
  assert.ok(urls.length >= 8);
  for (const u of urls) { const url = new URL(u); assert.equal(url.protocol, "https:"); assert.ok(LINK_HOSTS.includes(url.host), "unexpected host " + url.host); }
  const tels = EMERGENCY.flatMap((e) => e.steps.filter((s) => s.tel).map((s) => s.tel));
  for (const t of tels) assert.ok(["112", "118", "1332", "114"].includes(t), "unexpected number " + t);
  for (const e of EMERGENCY) assert.ok(e.steps.length >= 3 && e.title);
});

test("android-only items do not count on an iPhone", () => {
  const item = ITEMS.find((it) => it.only === "android");
  assert.ok(applies(item, fresh()) && !applies(item, fresh({ system: "ios" })));
  assert.ok(score(ITEMS, fresh()).total > score(ITEMS, fresh({ system: "ios" })).total);
});

test("score: 0 at the start, 100 when everything is done, weighted in between", () => {
  let st = fresh();
  assert.equal(score(ITEMS, st).score, 0);
  for (const it of ITEMS) st = setStatus(st, it.id, "done", "2026-12-01");
  assert.deepEqual([score(ITEMS, st).score, score(ITEMS, st).left], [100, 0]);
  const two = [{ id: "a", weight: 3 }, { id: "b", weight: 1 }];
  assert.equal(score(two, setStatus(fresh(), "a", "done", "2026-12-01")).score, 75);
  assert.equal(score(two, setStatus(fresh(), "b", "done", "2026-12-01")).score, 25);
});

test("score: '해당 없음' is left out instead of counting as done or missing", () => {
  const two = [{ id: "a", weight: 3 }, { id: "b", weight: 1 }];
  let st = setStatus(fresh(), "a", "skip", "2026-12-01");
  assert.deepEqual(score(two, st), { score: 0, done: 0, left: 1, total: 1 });
  st = setStatus(st, "b", "done", "2026-12-01");
  assert.equal(score(two, st).score, 100);
  assert.equal(score(two, setStatus(setStatus(fresh(), "a", "skip", "x"), "b", "skip", "x")).score, 0, "nothing left to score");
});

test("setStatus does not change the old state and can undo", () => {
  const a = fresh(), b = setStatus(a, "lock", "done", "2026-12-01");
  assert.deepEqual(a.items, {});
  assert.deepEqual(b.items.lock, { s: "done", at: "2026-12-01" });
  assert.deepEqual(setStatus(b, "lock", "todo", "2026-12-01").items, {});
});

test("status: done turns into 'review' after half a year", () => {
  const it = ITEMS[0], st = setStatus(fresh(), it.id, "done", "2026-01-01");
  assert.equal(statusOf(it, fresh(), "2026-12-01"), "todo");
  assert.equal(statusOf(it, st, "2026-03-01"), "done");
  assert.equal(statusOf(it, st, "2026-12-01"), "review");
  assert.equal(statusOf(it, setStatus(fresh(), it.id, "skip", "2026-01-01"), "2026-12-01"), "skip");
  assert.equal(REVIEW_DAYS, 180);
});

test("next up: unfinished, most important first", () => {
  const list = [{ id: "a", weight: 1 }, { id: "b", weight: 3 }, { id: "c", weight: 3 }, { id: "d", weight: 2 }];
  assert.deepEqual(nextUp(list, fresh(), 3).map((x) => x.id), ["b", "c", "d"]);
  assert.deepEqual(nextUp(list, setStatus(fresh(), "b", "done", "x"), 2).map((x) => x.id), ["c", "d"]);
  assert.ok(nextUp(ITEMS, fresh()).every((x) => x.weight === 3));
});

test("grades", () => {
  assert.deepEqual([0, 29, 30, 59, 60, 89, 90, 100].map((s) => grade(s).label), ["위험", "위험", "허술", "허술", "보통", "보통", "튼튼", "튼튼"]);
});

test("saved data is cleaned up before use", () => {
  const s = sanitize({ carrier: "hack", system: "ios", items: { lock: { s: "done", at: "2026-12-01" }, nope: { s: "done" }, usim: { s: "weird" }, msafer: { s: "skip", at: "<b>" } } }, CARRIERS, SYSTEMS, ITEMS);
  assert.deepEqual(s, { carrier: null, system: "ios", items: { lock: { s: "done", at: "2026-12-01" }, msafer: { s: "skip", at: null } } });
  assert.deepEqual(sanitize(null, CARRIERS, SYSTEMS, ITEMS), { carrier: null, system: null, items: {} });
});

console.log(`all ${n} tests passed`);
