import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "msedge" });
try {
  const p = await b.newPage({ reducedMotion: "reduce" });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e));
  p.setDefaultTimeout(7000);
  await p.goto(process.env.TEST_URL || "http://localhost:5173");
  const nav = (t) => p.locator("nav").getByTitle(t).click();
  const input = (k) => p.getByLabel(k + " daily total", { exact: true });
  const entries = {
    Calories: "1675",
    Protein: "130",
    Carbs: "170",
    Fat: "40",
    Fibre: "18.5",
    Water: "2.5",
    Creatine: "5",
    "Fish Oil": "1",
  };
  await nav("Nutrition");
  assert.equal(await p.locator(".mealTools[open]").count(), 0);
  for (const [k, v] of Object.entries(entries)) await input(k).fill(v);
  await input("Fish Oil").fill("-2");
  await input("Fish Oil").blur();
  assert.equal(await input("Fish Oil").inputValue(), "1");
  await nav("Dashboard");
  assert.match(await p.innerText(".scoreDial"), /33%|50%/);
  await p.reload();
  await nav("Nutrition");
  for (const [k, v] of Object.entries(entries))
    assert.equal(await input(k).inputValue(), v);
  await p.getByLabel("Next day").click();
  assert.equal(await input("Protein").inputValue(), "0");
  await p.getByLabel("Previous day").click();
  await p.locator(".mealTools summary").click();
  await p.locator(".mealTools .check").first().check();
  assert.equal(await input("Protein").inputValue(), "130");
  await p.getByTitle("Use meal total for Protein").click();
  assert.equal(await input("Protein").inputValue(), "46.75");
  await p.locator(".mealTools summary").click();
  for (let width of [1440, 1024, 375, 320]) {
    await p.setViewportSize({ width, height: 820 });
    await p.waitForTimeout(200);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  assert.equal(errors.length, 0);
  console.log(
    "Manual nutrition, persistence, validation, score, date changes, meal override and responsive checks passed",
  );
} finally {
  await b.close();
}
