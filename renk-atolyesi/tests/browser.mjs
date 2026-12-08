import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fixture } from "./fixture.mjs";
const output = process.env.SCREENSHOTS;
const { url, browser, server } = await fixture();
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error" && page.url().endsWith("/renkler.html"))
    errors.push(m.text());
});
const action = (id, p = page) => p.locator('[data-action="' + id + '"]');
async function shot(id, p = page) {
  if (output) {
    await mkdir(output, { recursive: true });
    await p.screenshot({
      path: path.join(output, id + ".jpg"),
      quality: 88,
      animations: "disabled",
    });
  }
}
async function noOverflow(p = page) {
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    "horizontal overflow",
  );
  for (const choice of await p.locator(".choice,.source").all()) {
    const b = await choice.boundingBox();
    assert(
      b &&
        b.width >= 44 &&
        b.height >= 44 &&
        b.y >= 0 &&
        b.y + b.height <= (await p.viewportSize()).height + 1,
      "choice outside viewport",
    );
  }
}
async function settings(values = {}, p = page) {
  await action("settings", p).first().click();
  const dialog = p.locator("dialog");
  for (const [key, value] of Object.entries(values)) {
    const input = dialog.locator('[name="' + key + '"]');
    if (await input.evaluate((el) => el.tagName === "SELECT"))
      await input.selectOption(String(value));
    else await input.fill(String(value));
  }
  await dialog.getByRole("button", { name: "Ayarları kaydet" }).click();
  await dialog.waitFor({ state: "detached" });
}
async function start(mode, p = page) {
  await p.locator('[data-mode="' + mode + '"]').click();
  await p
    .locator(mode === "learn" ? ".lesson-color" : ".choice")
    .first()
    .waitFor();
}
async function target(p = page) {
  const ref = p.locator(".reference .model,.source .model");
  if (await ref.count())
    return p
      .locator(".choice")
      .filter({
        has: p.locator(
          '.model[data-color-id="' +
            (await ref.getAttribute("data-color-id")) +
            '"]',
        ),
      });
  const words = (await p.locator("#instruction").innerText()).split(" ");
  const color =
    words[0] === "Şimdi"
      ? words[1][0].toLocaleUpperCase("tr") + words[1].slice(1)
      : words[0];
  return p.getByRole("button", { name: color + " oyuncak", exact: true });
}
async function correct(p = page) {
  await (await target(p)).click();
}
async function wrong(p = page) {
  const targetColor = await (await target(p)).getAttribute("data-color");
  await p
    .locator('.choice:not([data-color="' + targetColor + '"])')
    .first()
    .click();
}
async function turn(n, p = page) {
  await p
    .locator(".progress")
    .filter({ hasText: new RegExp("^(Deneme|Keşif) " + n + "( /|$)") })
    .waitFor();
}
async function home(p = page) {
  await action("menu", p).click();
}
const posted = () =>
  page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("renk-atolyesi.v2.profile.guest")).last,
  );
try {
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".hero-art img").evaluate((i) => i.decode());
  await shot("01-menu-1366");
  await noOverflow();
  await action("full").click();
  assert(await page.evaluate(() => !!document.fullscreenElement));
  await action("full").click();
  const clips = new Set();
  page.on("response", (r) => {
    if (r.url().endsWith(".mp3") && r.ok()) clips.add(r.url());
  });
  await page.addInitScript(() => {
    window.__played = 0;
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.__played++;
      return start.apply(this, args);
    };
  });
  await page.reload();
  await settings({ count: 2, volume: 65 });
  await page.reload();
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("renk-atolyesi.settings")).volume,
    ),
    65,
  );
  await start("learn");
  await page.waitForFunction(() => window.__played > 0);
  const before = await page.evaluate(() => window.__played);
  await action("listen").click();
  await page.waitForFunction((n) => window.__played > n, before);
  assert(await action("next").isDisabled());
  await action("chip").click();
  await action("next").click();
  await page.waitForSelector(".workbench");
  assert(await action("next").isDisabled());
  const colorCount = await page
    .locator(".choice")
    .evaluateAll((list) => new Set(list.map((x) => x.dataset.color)).size);
  assert.equal(colorCount, 1);
  for (const obj of await page.locator(".choice").all()) await obj.click();
  await shot("02-ogren");
  await action("next").click();
  await page.locator(".choice.hint").waitFor();
  await correct();
  await page.waitForFunction(
    () =>
      !document.querySelector(".choice.hint") &&
      document.querySelector(".mode-tag")?.textContent === "Birlikte bul",
  );
  await correct();
  await page.locator(".mode-tag").filter({ hasText: "Kendin bul" }).waitFor();
  await wrong();
  await page.locator(".choice.hint").waitFor();
  await action("settings").first().click();
  await page.locator("[name=step]").selectOption("3");
  await action("applyStep").click();
  await correct();
  await page
    .locator(".mode-tag")
    .filter({ hasText: "Farklı oyuncaklarda bul" })
    .waitFor();
  await correct();
  await page.locator(".report").waitFor();
  assert.equal(
    Object.values(await posted()).reduce((sum, r) => sum + r.seen, 0),
    1,
  );
  assert(clips.size >= 4);
  await home();
  await settings({ count: 6, level: 1, window: 2, criterion: 2, volume: 0 });
  await start("find");
  assert.equal(await page.locator(".choice").count(), 2);
  assert.equal(
    await page
      .locator(".choice .model")
      .evaluateAll((nodes) => new Set(nodes.map((n) => n.dataset.model)).size),
    1,
  );
  const first = await page.locator("#instruction").innerText();
  await wrong();
  assert.equal(await page.locator(".hint").count(), 0);
  await page.waitForTimeout(330);
  await wrong();
  assert.equal(await page.locator(".hint").count(), 1);
  await page.waitForTimeout(330);
  await wrong();
  assert.equal(await page.locator(".modeled").count(), 1);
  await shot("03-ipucu");
  await page.waitForTimeout(330);
  await correct();
  await turn(2);
  assert.equal(await page.locator("#instruction").innerText(), first);
  assert.equal(await page.locator(".hint").count(), 0);
  await correct();
  await turn(3);
  await correct();
  await turn(4);
  assert.equal(await page.locator(".choice").count(), 2);
  await wrong();
  await page.waitForTimeout(330);
  await wrong();
  await page.waitForTimeout(330);
  await correct();
  await turn(5);
  assert.equal(await page.locator(".choice").count(), 2);
  await correct();
  await turn(6);
  await correct();
  await page.locator(".report").waitFor();
  const tally = Object.values(await posted()).reduce(
    (a, r) => [a[0] + r.solo, a[1] + r.help, a[2] + r.wrong],
    [0, 0, 0],
  );
  assert.deepEqual(tally, [2, 2, 5]);
  await shot("04-sonuclar");
  await home();
  await settings({ level: 5, count: 1 });
  await start("match");
  await page.waitForSelector(".workbench");
  await noOverflow();
  const sample = page.locator(".reference .model"),
    choice = (await target()).locator(".model");
  assert.notEqual(
    await sample.getAttribute("data-model"),
    await choice.getAttribute("data-model"),
  );
  await shot("05-eslestir");
  await correct();
  await page.locator(".report").waitFor();
  await home();
  await settings({ level: 2, count: 2 });
  await start("basket");
  await (await target()).click();
  assert.equal(await page.locator(".source.selected").count(), 0);
  await action("pick").click();
  await correct();
  await turn(2);
  await page.waitForSelector(".workbench");
  await shot("06-sepet");
  const source = await page.locator(".source").boundingBox(),
    dest = await (await target()).boundingBox();
  await page.mouse.move(
    source.x + source.width / 2,
    source.y + source.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(dest.x + dest.width / 2, dest.y + dest.height / 2, {
    steps: 15,
  });
  await page.mouse.up();
  await page.locator(".report").waitFor();
  assert.equal(
    Object.values(await posted()).reduce((n, r) => n + r.solo, 0),
    2,
  );
  await home();
  await action("settings").first().click();
  await shot("07-ogretmen");
  await page.locator("dialog details summary").first().click();
  assert((await page.locator("dialog table tbody tr").count()) > 0);
  await action("close").click();
  await page.setViewportSize({ width: 1920, height: 1080 });
  await shot("08-menu-1920");
  await noOverflow();
  await action("settings").first().click();
  for (const input of await page.locator("input[name=color]").all()) {
    const id = await input.getAttribute("value"),
      checked = await input.isChecked();
    if (checked !== ["beyaz", "siyah"].includes(id))
      await input.locator("..").click();
  }
  await page.getByRole("button", { name: "Ayarları kaydet" }).click();
  await start("find");
  assert.deepEqual(
    (
      await page
        .locator(".choice")
        .evaluateAll((es) => es.map((e) => e.dataset.color))
    ).sort(),
    ["beyaz", "siyah"],
  );
  await page.waitForSelector(".workbench");
  await noOverflow();
  await shot("11-siyah-beyaz");
  await action("end").click();
  await home();
  await action("settings").first().click();
  for (const input of await page.locator("input[name=color]").all()) {
    if (!(await input.isChecked())) await input.locator("..").click();
  }
  await page.getByRole("button", { name: "Ayarları kaydet" }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("09-mobil-menu");
  await noOverflow();
  await settings({ count: 0, level: 5, reduced: 1 });
  await start("match");
  await page.waitForSelector(".workbench");
  await noOverflow();
  await shot("10-mobil-oyun");
  await correct();
  await turn(2);
  await action("end").click();
  await home();
  await page.setViewportSize({ width: 844, height: 390 });
  await start("basket");
  await noOverflow();
  await shot("12-yatay");
  await action("end").click();
  await home();
  await page.setViewportSize({ width: 820, height: 1180 });
  await start("basket");
  await noOverflow();
  await action("end").click();
  await home();
  // Verify touch placement without a WebGL context, narration file, or Turkish browser voice.
  const touch = await browser.newPage({
    viewport: { width: 390, height: 730 },
    hasTouch: true,
  });
  await touch.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, ...args) {
      return t === "webgl2" ? null : get.call(this, t, ...args);
    };
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        cancel() {},
        getVoices() {
          return [];
        },
      },
    });
  });
  await touch.route("**/*.mp3", (route) =>
    route.fulfill({ status: 404, body: "" }),
  );
  await touch.goto(url);
  await settings({ mode: "basket", count: 1 }, touch);
  await touch.locator('[data-action="start"]').tap();
  await touch.waitForSelector(".flat-basket");
  await touch.locator(".source").tap();
  assert.match(await touch.locator("#instruction").innerText(), /sepeti seç/);
  await (await target(touch)).tap();
  await touch.locator(".report").waitFor();
  await home(touch);
  await settings({ mode: "find", oral: 1 }, touch);
  await start("find", touch);
  await action("written", touch).waitFor();
  assert.match(await touch.locator("#instruction").innerText(), /olanı bul/);
  await (await target(touch)).tap();
  assert.equal(await touch.locator(".report").count(), 0);
  await action("written", touch).tap();
  await (await target(touch)).tap();
  await touch.locator(".report").waitFor();
  await touch.close();
  await page.getByRole("link", { name: "Telimen Eğitim" }).click();
  await page.waitForURL("**/index.html");
  await page.locator('a[href="renkler.html"]').first().click();
  await page.waitForURL("**/renkler.html");
  await page.locator(".hero").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS: four modes, five teaching stages, EMA playback and replay, hints, independent reassessment, per-colour scoring, mouse drag and touch, storage, reports, fullscreen, 2D/silent fallback, navigation, mobile/tablet/board layouts.",
  );
} catch (error) {
  console.error(
    await page
      .locator("main")
      .innerText({ timeout: 2000 })
      .catch(() => ""),
    errors,
  );
  throw error;
} finally {
  await browser.close();
  server.close();
}
