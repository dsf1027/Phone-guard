// End-to-end check in headless Chromium. Needs `playwright` and a static server serving this folder.
//   BASE_URL=http://localhost:8080/index.html NODE_PATH=$(npm root -g) node tests/e2e.cjs [screenshot-dir]
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const URL = process.env.BASE_URL || "http://localhost:8080/index.html";
const SHOTS = process.argv[2];
let failed = 0;
const ok = (c, msg) => { console.log(c ? "ok  " : "FAIL", msg); if (!c) failed++; };

(async () => {
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(URL);
  const shot = (name) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, name + ".png"), fullPage: true }) : null);
  const state = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__guard.state)));

  /* first run */
  ok(await page.locator("#setup").isVisible() && await page.locator("#btnBegin").isDisabled(), "first run asks for carrier and phone type");
  await page.click('#carriers button[data-v="kt"]');
  ok(await page.locator("#btnBegin").isDisabled(), "both choices are needed");
  await page.click('#systems button[data-v="android"]');
  await shot("1-setup");
  await page.click("#btnBegin");
  ok(await page.locator("#main").isVisible() && (await page.locator("#score").innerText()) === "0", "the checklist opens at 0 points");
  ok(/KT · 안드로이드/.test(await page.locator("#btnPhone").innerText()), "the chosen phone is shown");
  const total = await page.locator("#groups .item").count();
  ok(total === 18 && (await page.locator("#next .item").count()) === 3, `18 items for an Android phone, 3 suggested first`);
  await shot("2-list");

  /* open an item: carrier-specific steps */
  await page.click('.item[data-id="micropay"] .head');
  const body = await page.locator('.item[data-id="micropay"] .body').innerText();
  ok(/마이케이티/.test(body) && !/T world/.test(body), "steps are written for the chosen carrier (KT)");
  ok(/확인일 \d{4}-\d{2}-\d{2}/.test(body) && /일반 안내/.test(body), "each item says how sure it is and when it was checked");
  await shot("3-open");
  await page.click('.item[data-id="micropay"] [data-act="done"]');
  let st = await state();
  ok(st.items.micropay.s === "done" && Number(await page.locator("#score").innerText()) > 0, "'했어요' marks it done and raises the score");
  ok(await page.locator('.item[data-id="micropay"].done').count() === 1 && await page.locator('.item[data-id="micropay"] .body').count() === 0, "it is ticked and folded");

  /* official item with a link */
  await page.click('.item[data-id="msafer"] .head');
  const link = page.locator('.item[data-id="msafer"] .links a');
  ok((await link.getAttribute("href")) === "https://www.msafer.or.kr/" && (await link.getAttribute("target")) === "_blank" && /noopener/.test(await link.getAttribute("rel")), "official link opens outside the app");
  ok(/정부·운영기관 자료/.test(await page.locator('.item[data-id="msafer"] .body').innerText()), "official items are labelled");

  /* not applicable, undo */
  await page.click('.item[data-id="msafer"] [data-act="skip"]');
  ok((await state()).items.msafer.s === "skip", "'해당 없음' is remembered");
  await page.click('.item[data-id="msafer"] .head');
  await page.click('.item[data-id="msafer"] [data-act="todo"]');
  ok(!(await state()).items.msafer, "'되돌리기' clears it");

  /* suggested item jumps to it */
  const first = await page.locator("#next .item").first().getAttribute("data-jump");
  await page.locator("#next .item").first().click();
  ok(await page.locator(`.item[data-id="${first}"] .body`).isVisible(), "tapping a suggestion opens that item");

  /* reload keeps everything */
  const before = await page.locator("#score").innerText();
  await page.reload();
  ok(await page.locator("#main").isVisible() && (await page.locator("#score").innerText()) === before, "results survive a reload");

  /* iPhone: fewer items, different steps */
  await page.click("#btnPhone");
  await page.click('#systems button[data-v="ios"]'); await page.click('#carriers button[data-v="mvno"]'); await page.click("#btnBegin");
  ok((await page.locator("#groups .item").count()) === 17 && (await page.locator('.item[data-id="unknownapps"]').count()) === 0, "iPhone: the Android-only item is gone");
  await page.click('.item[data-id="lock"] .head');
  ok(/Face ID/.test(await page.locator('.item[data-id="lock"] .body').innerText()), "iPhone steps are shown");
  await page.click('.item[data-id="usim"] .head');
  ok(/알뜰폰 회사/.test(await page.locator('.item[data-id="usim"] .body').innerText()), "budget-carrier steps are shown");
  ok((await state()).items.micropay.s === "done", "changing the phone keeps what was done");

  /* everything done -> 100 */
  for (const id of await page.locator("#groups .item").evaluateAll((els) => els.map((e) => e.dataset.id))) {
    if ((await state()).items[id]) continue;
    if (!(await page.locator(`.item[data-id="${id}"] .body`).count())) await page.click(`.item[data-id="${id}"] .head`);
    await page.click(`.item[data-id="${id}"] [data-act="done"]`);
  }
  ok((await page.locator("#score").innerText()) === "100" && (await page.locator("#grade").innerText()) === "튼튼" && await page.locator("#nextWrap").isHidden(), "all done: 100 points, '튼튼', nothing suggested");
  await shot("4-all-done");

  /* an item done long ago asks for a re-check */
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("phone-guard:v1")); s.items.lock.at = "2025-01-01"; localStorage.setItem("phone-guard:v1", JSON.stringify(s)); });
  await page.reload();
  ok(await page.locator('.item[data-id="lock"].review').count() === 1, "an item finished over 6 months ago is flagged for review");

  /* emergency tab */
  await page.click("#navHelp");
  ok((await page.locator(".em").count()) === 4, "four 'what to do now' guides");
  const tels = await page.locator('.em a[href^="tel:"]').evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  ok(tels.includes("tel:112") && tels.includes("tel:118") && tels.includes("tel:1332"), "call buttons: " + [...new Set(tels)].join(", "));
  await shot("5-help");
  await page.click("#navCheck");
  ok(await page.locator("#tabCheck").isVisible(), "back to the checklist");

  /* small screen: nothing wider than the screen */
  await page.setViewportSize({ width: 320, height: 568 });
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "no sideways scrolling on a small phone");

  ok(errors.length === 0, "no page errors " + JSON.stringify(errors));
  await browser.close();
  console.log(failed ? `${failed} FAILED` : "all e2e checks passed");
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
