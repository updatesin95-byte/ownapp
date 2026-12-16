import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "msedge" });
try {
  const p = await b.newPage({ reducedMotion: "reduce" });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e);
    console.error(e);
  });
  p.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning")
      console.log(m.text().slice(0, 220));
  });
  p.setDefaultTimeout(12000);
  await p.goto(process.env.TEST_URL || "http://localhost:5173");
  const nav = (t) => p.locator("nav").getByTitle(t).click();
  await nav("Nutrition");
  await p.getByLabel("Protein daily total").fill("90");
  await p.getByLabel("Water daily total").fill("2");
  await nav("Progress");
  const facts = async () => {
    await p.getByLabel("Ask Progress AI").isEnabled();
    await p.waitForSelector(".coachPanel input:enabled");
    const button = p.getByText("Daily facts", { exact: true });
    if (await button.count()) await button.click();
  };
  await facts();
  assert.match(await p.innerText("main"), /90 g/);
  const ask = async (q) => {
    await p.getByLabel("Ask Progress AI").fill(q);
    await p.getByLabel("Send question").click();
    await p.waitForFunction(
      () =>
        !document
          .querySelector(".chatLog")
          .innerText.includes("Checking your day"),
      null,
      { timeout: 30000 },
    );
    console.log(await p.locator(".coachPanel small").first().innerText());
    const text = await p.locator(".reply").last().innerText();
    console.log(q, text);
    return text;
  };
  assert.match(await ask("How much protein do I need?"), /40 g left/);
  assert.match(
    await p.locator(".coachPanel small").first().innerText(),
    /On-device AI/,
  );
  assert.match(await ask("Have I had enough to drink?"), /Water: 2 L/);
  await p.screenshot({ path: "chat-check.png" });
  await p.getByLabel("Previous day").click();
  await facts();
  assert.equal(await p.locator(".asked").count(), 0);
  assert.match(await ask("Give me a summary"), /No entries/);
  await p.getByTitle("Clear conversation").click();
  await p.getByLabel("Next day").click();
  await p.setViewportSize({ width: 375, height: 850 });
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  assert.equal(errors.length, 0);
} finally {
  await b.close();
}
