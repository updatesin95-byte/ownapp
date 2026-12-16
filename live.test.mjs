import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "msedge" });
try {
  const p = await b.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(90000);
  await p.goto(process.env.TEST_URL || "http://localhost:4173");
  await p.locator("nav").getByTitle("Nutrition").click();
  await p.getByLabel("Protein daily total").fill("90");
  await p.locator("nav").getByTitle("Progress").click();
  await p.getByText("Live chat", { exact: true }).waitFor();
  async function send(q) {
    await p.getByLabel("Ask Progress AI").fill(q);
    await p.getByLabel("Send question").click();
  }
  async function reply() {
    await p.getByLabel("Send question").waitFor();
    const text = await p.locator(".reply").last().innerText();
    console.log(text.slice(0, 150));
    return text;
  }
  await send("How many grams of protein did I log? Give only the number.");
  assert.match(await reply(), /90/);
  await p.setViewportSize({ width: 375, height: 850 });
  await send("Double that number. Answer in digits.");
  assert.match(await reply(), /180/);
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await send("Write a long story about football.");
  await p.getByRole("button", { name: "Stop", exact: true }).click();
  assert.match(await reply(), /Stopped/);
} finally {
  await b.close();
}
