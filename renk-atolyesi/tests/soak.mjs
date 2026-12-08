import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { fixture } from "./fixture.mjs";
const { browser, server, url } = await fixture();
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 600 } }),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    const counts = (window.gpuSample = {
      contexts: 0,
      buffers: 0,
      textures: 0,
      draws: 0,
    });
    const contexts = new WeakSet(),
      get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      const value = get.call(this, type, ...args);
      if (type === "webgl2" && value && !contexts.has(value)) {
        contexts.add(value);
        counts.contexts++;
      }
      return value;
    };
    const proto = WebGL2RenderingContext.prototype;
    for (const [name, counter, delta] of [
      ["createBuffer", "buffers", 1],
      ["deleteBuffer", "buffers", -1],
      ["createTexture", "textures", 1],
      ["deleteTexture", "textures", -1],
      ["drawElements", "draws", 1],
      ["drawArrays", "draws", 1],
    ]) {
      const original = proto[name];
      proto[name] = function (...args) {
        const result = original.apply(this, args);
        counts[counter] += delta;
        return result;
      };
    }
    localStorage.setItem(
      "renk-atolyesi.settings",
      JSON.stringify({
        colors: ["kirmizi", "mavi", "sari", "yesil"],
        level: 5,
        count: 0,
        reduced: true,
        volume: 0,
        adaptive: false,
      }),
    );
  });
  await page.goto(url);
  await page.locator("[data-mode=basket]").click();
  const cdp = await page.context().newCDPSession(page);
  async function sample() {
    await cdp.send("HeapProfiler.collectGarbage");
    const heap = (await cdp.send("Runtime.getHeapUsage")).usedSize;
    return {
      ...(await page.evaluate(() => window.gpuSample)),
      heapMiB: +(heap / 1048576).toFixed(2),
    };
  }
  const checkpoints = [],
    start = performance.now();
  for (let n = 1; n <= 120; n++) {
    await page.waitForFunction(
      (expected) =>
        document.querySelector(".progress")?.textContent ===
          "Deneme " + expected && !!document.querySelector(".workbench"),
      n,
    );
    await page.evaluate(() => {
      const source = document.querySelector(".source"),
        c = source.querySelector(".model").dataset.colorId;
      source.click();
      document.querySelector('.choice[data-color="' + c + '"]').click();
    });
    if ([40, 80, 120].includes(n))
      checkpoints.push({ round: n, ...(await sample()) });
  }
  await page.waitForFunction(
    () => document.querySelector(".progress")?.textContent === "Deneme 121",
  );
  await page.waitForTimeout(250);
  const before = await sample();
  await page.waitForTimeout(1000);
  const after = await sample();
  assert.equal(after.draws, before.draws);
  assert.equal(after.contexts, 1);
  assert(
    checkpoints[2].heapMiB - checkpoints[1].heapMiB < 12,
    "JS heap growth",
  );
  assert(
    checkpoints[2].textures - checkpoints[1].textures < 8,
    "unreleased textures",
  );
  assert(
    checkpoints[2].buffers - checkpoints[1].buffers < 55,
    "unreleased buffers",
  );
  assert.deepEqual(errors, []);
  console.log(
    JSON.stringify(
      {
        rounds: 120,
        elapsedSeconds: +((performance.now() - start) / 1000).toFixed(1),
        checkpoints,
        idleDrawsInOneSecond: after.draws - before.draws,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
  server.close();
}
