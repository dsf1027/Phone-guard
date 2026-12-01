import { ITEMS, GROUPS, CARRIERS, SYSTEMS, EMERGENCY, CHECKED } from "./data.js";
import { applies, stepsFor, statusOf, score, grade, nextUp, setStatus, sanitize } from "./logic.js";

const $ = (id) => document.getElementById(id);
const KEY = "phone-guard:v1";
const today = () => { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let state = sanitize((() => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } })(), CARRIERS, SYSTEMS, ITEMS);
let open = null; // id of the expanded item
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: keep going without saving */ } };

/* ---------- first run ---------- */
function renderSetup() {
  const row = (list, key) => list.map((c) => `<button data-k="${key}" data-v="${c.id}" aria-pressed="${state[key] === c.id}">${esc(c.name)}</button>`).join("");
  $("carriers").innerHTML = row(CARRIERS, "carrier");
  $("systems").innerHTML = row(SYSTEMS, "system");
  $("btnBegin").disabled = !(state.carrier && state.system);
}
$("setup").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-k]");
  if (!b) return;
  state = { ...state, [b.dataset.k]: b.dataset.v };
  renderSetup();
});
$("btnBegin").addEventListener("click", () => { save(); show(); });
$("btnPhone").addEventListener("click", () => { $("main").hidden = true; $("setup").hidden = false; renderSetup(); });

/* ---------- checklist ---------- */
const TAGS = { 3: ["꼭", ""], 2: ["권장", "w2"], 1: ["선택", "w1"] };
const MARK = { done: "✓", review: "↻", skip: "–", todo: "" };

function itemHtml(it) {
  const st = statusOf(it, state, today()), rec = state.items[it.id];
  const [tag, cls] = TAGS[it.weight];
  let body = "";
  if (open === it.id) {
    const steps = stepsFor(it, state).map((s) => `<li>${esc(s)}</li>`).join("");
    const links = it.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)} ↗</a>`).join("");
    const basis = it.basis === "official" ? "정부·운영기관 자료로 확인한 서비스입니다." : "일반 안내입니다. 메뉴 이름과 위치는 앱 버전에 따라 다를 수 있어요.";
    body = `<div class="body">
      <p>${esc(it.why)}</p>
      <ol>${steps}</ol>
      ${it.note ? `<p class="note">⚠️ ${esc(it.note)}</p>` : ""}
      ${links ? `<div class="links">${links}</div>` : ""}
      <p class="basis">${basis} (확인일 ${CHECKED})${st === "review" ? ` · ${esc(rec.at)}에 완료 — 6개월이 지났어요. 다시 확인해 보세요.` : rec && rec.at && st === "done" ? ` · ${esc(rec.at)}에 완료` : ""}</p>
      <div class="acts">
        ${st === "todo" ? `<button data-act="skip">해당 없음</button><button class="yes" data-act="done">했어요</button>`
          : st === "review" ? `<button data-act="todo">되돌리기</button><button class="yes" data-act="done">다시 확인했어요</button>`
          : `<button data-act="todo">되돌리기</button>`}
      </div>
    </div>`;
  }
  return `<div class="item ${st}" data-id="${it.id}">
    <button class="head" aria-expanded="${open === it.id}"><span class="mark">${MARK[st]}</span><span class="title">${esc(it.title)}</span><span class="tag ${cls}">${tag}</span></button>${body}</div>`;
}

function render() {
  const list = ITEMS.filter((it) => applies(it, state));
  const sc = score(ITEMS, state), g = grade(sc.score);
  $("score").textContent = sc.score;
  $("ring").style.setProperty("--p", sc.score); $("ring").style.setProperty("--c", g.color);
  $("grade").textContent = g.label; $("grade").style.color = g.color;
  $("summary").textContent = sc.left ? `${sc.done}개 완료, ${sc.left}개 남았어요` : sc.done ? "모두 마쳤어요. 6개월 뒤에 다시 확인해요." : "점검할 항목이 없어요";
  const nx = nextUp(ITEMS, state, 3);
  $("nextWrap").hidden = !nx.length;
  $("next").innerHTML = nx.map((it) => `<button class="item todo" data-jump="${it.id}" style="width:100%;border:0;text-align:left"><span class="head" style="display:flex;align-items:center;gap:10px;padding:14px"><span class="mark"></span><span class="title">${esc(it.title)}</span><span class="tag ${TAGS[it.weight][1]}">${TAGS[it.weight][0]}</span></span></button>`).join("");
  $("groups").innerHTML = GROUPS.map((gr) => {
    const its = list.filter((it) => it.group === gr.id);
    if (!its.length) return "";
    const done = its.filter((it) => state.items[it.id]).length;
    return `<div class="group-h"><h2>${gr.emoji} ${esc(gr.name)}</h2><small>${done}/${its.length}</small></div>` + its.map(itemHtml).join("");
  }).join("");
  const c = CARRIERS.find((x) => x.id === state.carrier), s = SYSTEMS.find((x) => x.id === state.system);
  $("btnPhone").textContent = `${c.name} · ${s.name} ✎`;
  $("foot").textContent = `안내 내용은 ${CHECKED} 기준입니다. 통신사·기관의 메뉴와 절차는 바뀔 수 있고, 이 앱은 공식 서비스가 아닌 참고용 체크리스트입니다. 점검 결과는 이 폰에만 저장됩니다.`;
}

$("tabCheck").addEventListener("click", (e) => {
  const jump = e.target.closest("[data-jump]");
  if (jump) { open = jump.dataset.jump; render(); document.querySelector(`.item[data-id="${open}"]`).scrollIntoView({ block: "start", behavior: "smooth" }); return; }
  const item = e.target.closest(".item[data-id]");
  if (!item) return;
  const id = item.dataset.id, act = e.target.closest("[data-act]");
  if (act) { state = setStatus(state, id, act.dataset.act, today()); if (act.dataset.act !== "todo") open = null; save(); render(); return; }
  if (e.target.closest(".head")) { open = open === id ? null : id; render(); }
});

/* ---------- emergency ---------- */
function renderHelp() {
  $("emergency").innerHTML = EMERGENCY.map((em) => `<div class="em"><h3>${em.emoji} ${esc(em.title)}</h3><ol>${em.steps.map((s) =>
    `<li>${esc(s.text)}${s.tel ? `<br><a class="act tel" href="tel:${s.tel}">📞 ${s.tel} 전화</a>` : ""}${s.url ? `<br><a class="act" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(new URL(s.url).host.replace(/^www\./, ""))} 열기 ↗</a>` : ""}</li>`).join("")}</ol></div>`).join("");
}
function tab(which) {
  $("tabCheck").hidden = which !== "check"; $("tabHelp").hidden = which !== "help";
  $("navCheck").classList.toggle("on", which === "check"); $("navHelp").classList.toggle("on", which === "help");
  scrollTo(0, 0);
}
$("navCheck").addEventListener("click", () => tab("check"));
$("navHelp").addEventListener("click", () => tab("help"));

function show() {
  const ready = state.carrier && state.system;
  $("setup").hidden = !!ready; $("main").hidden = !ready;
  if (ready) { render(); renderHelp(); } else renderSetup();
}
show();
window.__guard = { get state() { return state; } };

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
