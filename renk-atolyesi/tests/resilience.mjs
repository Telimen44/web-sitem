import assert from "node:assert/strict";
import { fixture } from "./fixture.mjs";
const { browser, server, url } = await fixture();
const errors = [];
async function tab(config, legacy = false) {
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(
    ({ config, legacy }) => {
      if (!localStorage.getItem("renk-atolyesi.settings"))
        localStorage.setItem(
          "renk-atolyesi.settings",
          JSON.stringify({
            colors: ["kirmizi", "mavi"],
            volume: 0,
            count: 0,
            reduced: true,
            ...config,
          }),
        );
      if (legacy)
        localStorage.setItem(
          "renk-atolyesi.progress",
          JSON.stringify({
            mavi: { solo: 2, help: 0, wrong: 0, seen: 0, trials: 2 },
          }),
        );
      Object.defineProperty(window, "speechSynthesis", {
        value: {
          cancel() {},
          getVoices() {
            return [];
          },
        },
      });
      window.played = 0;
      const play = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        window.played++;
        return play.apply(this, args);
      };
    },
    { config, legacy },
  );
  await p.goto(url);
  return p;
}
const action = (p, id) => p.locator('[data-action="' + id + '"]').first();
const correctIndex = (p) =>
  p.evaluate(() => {
    const color = document
      .querySelector("#instruction")
      .textContent.split(" ")[0];
    return [...document.querySelectorAll(".choice")].findIndex(
      (e) => e.getAttribute("aria-label") === color + " oyuncak",
    );
  });
try {
  const audio = await tab({ oralOnly: true, volume: 65, count: 1 });
  let recovered = false,
    requests = 0;
  await audio.route("**/find-*.mp3", (r) => {
    requests++;
    return recovered ? r.continue() : r.abort();
  });
  await audio.locator("[data-mode=find]").click();
  await action(audio, "written").waitFor();
  await audio.locator(".choice").first().click();
  assert.equal(await audio.locator(".report").count(), 0);
  const before = await audio.evaluate(() => window.played);
  recovered = true;
  await action(audio, "listen").click();
  await audio.waitForFunction((n) => window.played > n, before);
  await audio.waitForTimeout(1850);
  assert.equal(await action(audio, "written").count(), 0);
  assert(requests >= 2);
  await action(audio, "end").click();
  await action(audio, "menu").click();
  // An unfinished request must time out and let the teacher opt into the written prompt.
  await audio.reload();
  await audio.unroute("**/find-*.mp3");
  await audio.route("**/find-*.mp3", () => {});
  await audio.locator("[data-mode=find]").click();
  await action(audio, "written").waitFor({ timeout: 7000 });
  await action(audio, "written").click();
  await audio
    .locator(".choice")
    .nth(await correctIndex(audio))
    .click();
  await audio.locator(".report").waitFor();
  await audio.close();

  const p = await tab({}, true);
  await action(p, "settings").click();
  await p
    .getByText("V1 arşivi · öğrenci atanmamış")
    .waitFor({ state: "attached" });
  p.once("dialog", (d) => d.accept("Öğrenci 07"));
  await action(p, "create").click();
  await p.waitForFunction(
    () =>
      document.querySelector(".profile-tools select")?.selectedOptions[0]
        ?.text === "Öğrenci 07",
  );
  const id = await p.locator(".profile-tools select").inputValue();
  await action(p, "close").click();
  await p.locator("[data-mode=find]").click();
  await p.waitForSelector(".workbench");
  const right = await correctIndex(p);
  await p.evaluate((index) => {
    const bad = document.querySelectorAll(".choice")[1 - index];
    for (let i = 0; i < 10; i++) bad.click();
  }, right);
  const stored = () =>
    p.evaluate(
      (id) =>
        JSON.parse(localStorage.getItem("renk-atolyesi.v2.profile." + id)),
      id,
    );
  assert.equal(
    Object.values((await stored()).last).reduce((a, row) => a + row.wrong, 0),
    1,
  );
  await p.waitForTimeout(350);
  const cdp = await p.context().newCDPSession(p),
    b = await p.locator(".choice").nth(right).boundingBox();
  await p.evaluate(() =>
    document.addEventListener(
      "pointerdown",
      (e) => (window.lastPointer = e.pointerType),
      { once: true },
    ),
  );
  for (const type of ["mousePressed", "mouseReleased"])
    await cdp.send("Input.dispatchMouseEvent", {
      type,
      x: b.x + b.width * 0.5,
      y: b.y + b.height * 0.5,
      button: "left",
      clickCount: 1,
      pointerType: "pen",
    });
  assert.equal(await p.evaluate(() => window.lastPointer), "pen");
  await action(p, "end").click();
  await action(p, "menu").click();
  await p.locator("[data-mode=match]").click();
  await p.waitForTimeout(900);
  assert.match(await p.locator(".mode-tag").innerText(), /Eşleştir/);
  assert.match(await p.locator(".progress").innerText(), /1/);
  const data = await stored();
  assert.equal(
    Object.values(data.skills.find).reduce((sum, r) => sum + r.assisted, 0),
    1,
  );
  await action(p, "settings").click();
  await p.locator(".profile-tools select").selectOption("guest");
  await p.waitForFunction(
    () =>
      document.querySelector(".profile-tools select")?.value === "guest" &&
      !document.querySelector(".board"),
  );
  assert.equal(
    await p.evaluate(() =>
      localStorage.getItem("renk-atolyesi.v2.profile.guest"),
    ),
    null,
  );
  await p.locator(".profile-tools select").selectOption(id);
  p.once("dialog", (d) => d.accept("07B"));
  await action(p, "rename").click();
  await p.waitForFunction(
    () =>
      document.querySelector(".profile-tools select")?.selectedOptions[0]
        ?.text === "07B",
  );
  p.once("dialog", (d) => d.dismiss());
  await action(p, "delete").click();
  assert.equal(await p.locator(".profile-tools select").inputValue(), id);
  await action(p, "close").click();
  await p.reload();
  await action(p, "settings").click();
  assert.equal(await p.locator(".profile-tools select").inputValue(), id);
  p.once("dialog", (d) => d.accept());
  await action(p, "delete").click();
  await p.waitForFunction(
    () => document.querySelector(".profile-tools select")?.value === "guest",
  );
  assert.equal(await stored(), null);
  assert.equal(
    await p.evaluate(
      () =>
        JSON.parse(localStorage.getItem("renk-atolyesi.progress")).mavi.solo,
    ),
    2,
  );
  await action(p, "close").click();
  await p.locator("[data-mode=basket]").click();
  await p.waitForSelector(".workbench");
  await p.evaluate(() =>
    document
      .querySelector(".workbench")
      .getContext("webgl2")
      .getExtension("WEBGL_lose_context")
      .loseContext(),
  );
  await p.waitForFunction(
    () =>
      !document.querySelector(".workbench") &&
      document.querySelector(".flat-basket"),
  );
  await action(p, "pick").click();
  const color = await p.locator(".source .model").getAttribute("data-color-id");
  await p.locator('.choice[data-color="' + color + '"]').click();
  await p.locator(".progress").filter({ hasText: "Deneme 2" }).waitFor();
  await p.close();
  assert.deepEqual(errors, []);
  console.log(
    "PASS: audio retry/timeout and written consent, profile CRUD and legacy archive, pen input, repeated taps, fast mode switch, live context loss.",
  );
} finally {
  await browser.close();
  server.close();
}
