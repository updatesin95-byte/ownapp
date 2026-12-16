import { chromium } from "playwright";
import assert from "node:assert/strict";
import { atmosphere } from "./landscape.ts";
assert.deepEqual(atmosphere(0), atmosphere(24));
assert.equal(atmosphere(12)[0], 1);
assert.equal(atmosphere(22)[0], 0);
assert(atmosphere(7)[1] > 0.5 && atmosphere(18)[2] > 0.5);
for (let h = 0; h < 24; h += 0.01)
  assert(
    atmosphere(h).every((v, i) => Math.abs(v - atmosphere(h + 0.01)[i]) < 0.02),
  );
const base = process.env.TEST_URL || "http://localhost:5173";
const b = await chromium.launch({ channel: "msedge" });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() => {
    window.framesDrawn = 0;
    const original = WebGL2RenderingContext.prototype.drawArrays;
    WebGL2RenderingContext.prototype.drawArrays = function (...args) {
      window.framesDrawn++;
      return original.apply(this, args);
    };
  });
  const nav = (name) => p.locator("nav").getByTitle(name).click();
  const frameCount = () => p.evaluate(() => window.framesDrawn);
  p.setDefaultTimeout(10000);
  await p.goto(base);
  await p.locator(".focusPortrait").evaluate((img) => img.decode());
  await nav("Settings");
  await p.getByLabel("Dashboard background").selectOption("mountains");
  await nav("Dashboard");
  await p.waitForSelector("canvas.painted");
  await p.mouse.move(1100, 440);
  const start = await frameCount();
  await p.waitForTimeout(1250);
  assert((await frameCount()) > start);
  await p.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  const paused = await frameCount();
  await p.waitForTimeout(500);
  assert.equal(await frameCount(), paused);
  await p.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await p.waitForFunction((n) => window.framesDrawn > n, paused);
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(550);
    assert(
      await p
        .locator("canvas")
        .evaluate(
          (el) =>
            el.clientWidth > 0 &&
            el.width * el.height <= 2110000 &&
            Math.abs(el.width / el.height - el.clientWidth / el.clientHeight) <
              0.02 &&
            document.documentElement.scrollWidth <= innerWidth,
        ),
    );
  }
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.locator(".mountains canvas").waitFor({ state: "detached" });
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.waitForSelector("canvas.painted");
  await nav("Settings");
  await p.getByRole("switch", { name: "Background animation" }).click();
  await p.reload();
  await p.waitForSelector(".mountains img");
  assert.equal(await p.locator("canvas").count(), 0);
  await nav("Settings");
  await p.getByLabel("Dashboard background").selectOption("portrait");
  await nav("Dashboard");
  await p.waitForSelector(".focusPortrait");
  assert.equal(errors.length, 0);
  const fallback = await b.newPage();
  await fallback.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl2" ? null : original.call(this, type, ...args);
    };
  });
  await fallback.goto(base);
  await fallback.locator("nav").getByTitle("Settings").click();
  await fallback.getByLabel("Dashboard background").selectOption("mountains");
  await fallback.locator("nav").getByTitle("Dashboard").click();
  await fallback.waitForSelector(".mountains img");
  await fallback.locator(".mountains img").evaluate((img) => img.decode());
  assert.equal(await fallback.locator(".painted").count(), 0);
  console.log(
    "Atmosphere, parallax rendering, sizing, pause/resume, reduced motion, preferences and fallback passed",
  );
} finally {
  await b.close();
}
