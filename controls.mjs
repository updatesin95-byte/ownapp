import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "msedge" });
try {
  const p = await b.newPage();
  p.setDefaultTimeout(5000);
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e);
    console.error(e);
  });
  p.on("dialog", (d) => d.accept());
  await p.goto(process.env.TEST_URL || "http://localhost:5173");
  const nav = (t) => p.locator("nav").getByTitle(t).click();
  const click = (t) =>
    p.locator("main").getByText(t, { exact: true }).first().click();
  const title = (t) => p.getByTitle(t, { exact: true }).first().click();
  const fill = (k, x) => p.locator("#entry-" + k).fill(x);
  const save = () => p.locator("button[type=submit]").last().click();
  const row = (s) => p.locator("main .item").filter({ hasText: s }).first();
  const match = async (re) => assert.match(await p.innerText("main"), re);
  await nav("Daily Tasks");
  await title("Reminders");
  await title("Close");
  await nav("Daily Tasks");
  for (const name of ["Wake up", "Read"]) {
    await click("Add task");
    await fill("name", name);
    await save();
  }
  for (const name of ["Morning", "Afternoon", "Evening", "Pending", "All"])
    await click(name);
  await title("Move down");
  await row("Wake up").getByTitle("Move up").click();
  await title("Edit");
  await fill("name", "New morning");
  await fill("time", "06:33");
  await save();
  await row("New morning").getByTitle("Delete").click();
  await click("Remove all");
  await match(/No tasks yet/);
  await p.reload();
  await nav("Daily Tasks");
  await match(/No tasks yet/);
  await nav("Progress");
  await click("Habits");
  await click("Habit");
  await fill("name", "Stretch");
  await save();
  await row("Stretch").getByTitle("Edit").click();
  await fill("name", "Stretching");
  await save();
  await row("Stretching").getByTitle("Delete").click();
  await nav("Exercises");
  await click("Workout");
  await p
    .locator("main section")
    .first()
    .locator(".item button.grow")
    .first()
    .click();
  await title("Edit split");
  await fill("name", "Push A");
  await save();
  await title("Start 90 second rest");
  await p.locator(".toast").click();
  for (const t of [30, 60, 90, 120]) {
    await click(t + "s");
    await p.locator(".toast").click();
  }
  await click("Start timer");
  await p.getByLabel("Stop timer").click();
  for (const width of [375, 1280]) {
    await p.setViewportSize({ width, height: 850 });
    await click("90s");
    for (const timer of [".restCountdown strong"]) {
      assert(
        await p
          .locator(timer)
          .evaluate((e) => parseFloat(getComputedStyle(e).fontSize) >= 44),
      );
    }
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p.getByLabel("Cancel rest timer").click();
  }
  await click("0 min").catch(async () =>
    p.locator("main section").last().locator("button.ml-auto").click(),
  );
  await fill("minutes", "45");
  await save();
  await title("Edit");
  await fill("name", "Alternate press");
  await save();
  await row("Alternate press").getByTitle("Delete").click();
  await click("Restore hybrid plan");
  await match(/Incline Dumbbell Press/);
  await click("Running");
  await click("Log run");
  await fill("km", "3");
  await fill("min", "18");
  await save();
  await title("Edit");
  await fill("min", "19");
  await save();
  await title("Delete");
  await nav("Nutrition");
  await click("Meals & food library");
  await click("Custom food");
  await fill("name", "Trial");
  for (const k of ["Calories", "Protein", "Carbs", "Fat", "Fibre"])
    await fill(k, k === "Calories" ? "100" : "5");
  await save();
  await p.locator("input[type=search]").fill("Trial");
  await click("Trial");
  await fill("qty", "50");
  await save();
  await match(/50 \/ 2,140/);
  await row("Trial").getByTitle("Edit").click();
  await fill("qty", "100");
  await save();
  await match(/100 \/ 2,140/);
  await click("Save meal");
  await save();
  await title("Remove favourite");
  await row("Trial").getByTitle("Delete").click();
  await nav("Progress");
  await click("Measurements");
  await p.locator("main section").nth(1).locator("header button").click();
  await fill("weight", "66");
  await fill("waist", "80");
  await save();
  await match(/66 kg/);
  assert.equal(await p.locator("nav button").count(), 6);
  assert.equal(await p.getByTitle("Calendar", { exact: true }).count(), 0);
  await p.getByLabel("Previous day").click();
  await p.getByLabel("Next day").click();
  await nav("Settings");
  await p.locator("main section").first().locator("header button").click();
  await fill("name", "Alex");
  await save();
  const download = p.waitForEvent("download");
  await click("Export journal (JSON)");
  assert((await download).suggestedFilename().endsWith(".json"));
  await nav("Dashboard");
  assert.match(await p.innerText("aside"), /Alex/);
  assert.equal(errors.length, 0);
  console.log("Editing, deletion, timers, records, profile and export passed");
} finally {
  await b.close();
}
