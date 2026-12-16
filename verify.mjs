import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "msedge" });
try {
  const p = await b.newPage({
    timezoneId: "America/Los_Angeles",
    viewport: { width: 820, height: 1060 },
  });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e);
    console.error(e);
  });
  p.on("dialog", (dialog) => dialog.accept());
  p.setDefaultTimeout(4200);
  const nav = (t) => p.locator('.bottomNav [aria-label="' + t + '"]').click();
  const click = (t) =>
    p.locator("main").getByText(t, { exact: true }).first().click();
  const txt = async (re) => assert.match(await p.innerText("main"), re);
  const title = (t) => p.getByTitle(t, { exact: true }).first().click();
  const save = () => p.locator("[type=submit]").last().click();
  const val = (k, x) => p.locator('[name="' + k + '"]').fill(x);
  const journal = () => p.getByLabel("Journal date").inputValue();
  await p.clock.install({ time: new Date("2026-12-15T18:28:00Z") });
  await p.goto(process.env.TEST_URL || "http://localhost:5173");
  await p.waitForSelector(".dailyFocus", { timeout: 12000 });
  await txt(/11:58:.. PM/);
  await txt(/1% Better/);
  const before = await p.innerText(".liveTime");
  await p.clock.fastForward(2000);
  await p.waitForTimeout(150);
  assert.notEqual(before, await p.innerText(".liveTime"));
  await nav("Exercises");
  await click("Steps");
  await txt(/12,000/);
  for (let s of ["+500", "+1,000", "+2,000"]) await click(s);
  await txt(/3,500/);
  await click("Enter steps");
  await val("value", "12000");
  await save();
  await txt(/12,000 \/ 12,000/);
  await nav("Daily Tasks");
  await click("Add task");
  await val("name", "Wake up");
  await save();
  await p.locator(".check").first().check();
  await click("Completed");
  await txt(/Wake up/);
  await click("All");
  await click("Add task");
  await val("name", "Today only");
  await p.locator("[name=repeat]").selectOption("Once");
  await save();
  await txt(/Today only/);
  await nav("Nutrition");
  await click("Meals & food library");
  await p.locator(".check").first().check();
  await txt(/788.6/);
  await click("Save meal");
  await save();
  await nav("Dashboard");
  await p.clock.fastForward(125000);
  await p.waitForTimeout(250);
  await txt(/16 December 2026/);
  await txt(/0%/);
  await nav("Daily Tasks");
  assert.equal(await journal(), "2026-12-16");
  await txt(/No tasks yet/);

  await nav("Nutrition");
  await click("Meals & food library");
  await click("Copy yesterday");
  await txt(/0 \/ 2,140/);
  await p.locator("main section").nth(1).locator("button").nth(1).click();
  assert.equal(await p.locator(".bottomNav button").count(), 6);
  await p.getByLabel("Previous day").click();
  await txt(/788.6/);
  await nav("Daily Tasks");
  await txt(/Today only/);
  await click("Add task");
  await val("name", "Historical change");
  await save();
  await click("Return to today");
  assert.doesNotMatch(
    await p.innerText("main"),
    /Historical change|Today only/,
  );
  await nav("Progress");
  await click("Analytics");
  await click("Last 90 days");
  await p.getByLabel("Metric", { exact: true }).selectOption("Steps");
  await txt(/12,000 steps/);
  await click("Custom");
  await p.getByLabel("From", { exact: true }).fill("2026-12-18");
  await txt(/Select an end date/);
  await p.getByLabel("From", { exact: true }).fill("2026-12-15");
  await nav("Settings");
  await p.locator("main section").nth(1).locator("header button").click();
  await val("Steps", "13333");
  await save();
  await nav("Dashboard");
  await nav("Exercises");
  await click("Steps");
  await txt(/13,333/);
  await nav("Daily Tasks");
  await click("Quick add");
  await p.locator("[role=dialog]").getByText("Water", { exact: true }).click();
  await val("value", "2");
  await save();
  await p.reload();
  await p.waitForSelector(".dailyFocus");
  await nav("Exercises");
  await click("Steps");
  await txt(/13,333/);
  for (let w of [320, 768, 1024, 1440]) {
    await p.setViewportSize({ width: w, height: 900 });
    for (let i = 0; i < 6; i++) {
      await p
        .locator(w < 931 ? ".bottomNav button" : "nav button")
        .nth(i)
        .click();
      await p.waitForTimeout(150);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "overflow " + w + " " + i,
      );
    }
  }
  await title("Toggle sidebar");
  assert(await p.locator(".compact").count());
  await title("Toggle sidebar");
  assert.equal(errors.length, 0);
  console.log(
    "IST rollover, data isolation, meal, date navigation, step, progress and navigation checks passed",
  );
} finally {
  await b.close();
}
