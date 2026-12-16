import { chromium } from "playwright";
import assert from "node:assert/strict";
let b = await chromium.launch({ channel: "msedge" }),
  p = await b.newPage({ viewport: { width: 1440, height: 960 } });
p.setDefaultTimeout(3500);
let errors = [];
p.on("pageerror", (e) => {
  console.error(e);
  errors.push(e);
});
try {
  await p.goto(process.env.TEST_URL || "http://localhost:5173");
  const click = (t) => p.getByText(t, { exact: true }).first().click(),
    title = (t) => p.getByTitle(t, { exact: true }).first().click(),
    fill = (k, v) => p.locator('[name="' + k + '"]').fill(v),
    save = () => click("Save");
  await p.waitForSelector(".dailyFocus", { timeout: 12000 });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "desktop.png" });
  await click("Daily Tasks");
  await click("Quick add");
  await p.locator("[role=dialog]").getByText("Steps").click();
  await fill("value", "5500");
  await save();
  await click("Quick add");
  await p.locator("[role=dialog]").getByText("Water").click();
  await fill("value", "2.5");
  await save();
  await click("Add task");
  await fill("name", "My task");
  await save();
  await p.getByRole("checkbox").first().click();
  await p.reload();
  await p.waitForSelector(".dailyFocus");
  await click("Exercises");
  await click("Steps");
  assert.match(await p.innerText("body"), /5,500/);
  await click("Daily Tasks");
  assert.match(await p.innerText("body"), /1 of 1/);
  await click("Add task");
  await fill("name", "Test task");
  await save();
  await click("Exercises");
  await click("Workout");
  await p
    .locator("main section")
    .first()
    .locator(".item button")
    .first()
    .click();
  await click("Log");
  await fill("kg", "20");
  await save();
  await click("Nutrition");
  await click("Meals & food library");
  await p.getByRole("checkbox").first().click();
  assert.match(await p.innerText("main"), /788.6/);
  await click("Exercises");
  await click("Running");
  await click("Log run");
  await fill("km", "5");
  await fill("min", "30");
  await save();
  await p
    .getByText(/6:00 \/km/)
    .first()
    .waitFor();
  await click("Daily Tasks");
  if (await p.getByText("Return to today",{exact:true}).isVisible()) await click("Return to today");
  await p.getByText("Test task",{exact:true}).waitFor();
  await p.getByRole("checkbox").first().click();
  await click("Settings");
  await click("Light mode");
  await click("Dark mode");
  await click("Dashboard");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(500);
  await p.screenshot({ path: "mobile.png" });
  for (let i = 0; i < 6; i++) {
    await p.locator(".bottomNav button").nth(i).click();
    await p.waitForTimeout(250);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Overflow " + i,
    );
  }
  assert.equal(errors.length, 0);
  console.log("passed");
} finally {
  await b.close();
}
