import { chromium } from "playwright";
import assert from "node:assert/strict";
let b = await chromium.launch({ channel: "msedge" });
try {
  for (let width of [1366, 375]) {
    let p = await b.newPage({ viewport: { width, height: 900 } });
    p.setDefaultTimeout(4800);
    let errors = [];
    p.on("pageerror", (e) => {
      errors.push(e);
      console.error(e);
    });
    await p.goto(process.env.TEST_URL || "http://localhost:5173");
    await p.waitForSelector(".dailyFocus", { timeout: 12000 });
    const click = (t) => p.getByText(t, { exact: true }).first().click(),
      nav = async (t) => {
        await p
          .locator(
            width < 930
              ? ` .bottomNav [aria-label="${t}"]`
              : `nav [title="${t}"]`,
          )
          .click();
      },
      fill = (k, v) => p.locator('[name="' + k + '"]').fill(v),
      save = () => click("Save"),
      contains = async (r) => assert.match(await p.innerText("main"), r);
    await nav("Exercises");
    await click("Overview");
    await p.waitForTimeout(500);
    await p.screenshot({ path: "hybrid" + width + ".png" });
    await contains(/Weekly split/);
    await click("Fatigued");
    await contains(/Prioritize rest/);
    await p.locator("input[type=checkbox]").last().check();
    await nav("Progress");
    await click("Transformation");
    await p.getByLabel("Transformation metric").selectOption("Waist");
    await p.getByRole("button", { name: "Week 2", exact: true }).click();
    await nav("Exercises");
    await click("Workout");
    for (let i = 0; i < 7; i++) {
      await p
        .locator("main section")
        .first()
        .locator(".item button.grow")
        .nth(i)
        .click();
      await contains(
        [
          /Incline Dumbbell Press/,
          /Pull-ups/,
          /Cable Crunches/,
          /Chest Supported Row/,
          /45 sec/,
          /Foam Rolling/,
          /Weekly Progress Review/,
        ][i],
      );
    }
    await p.getByRole("checkbox").first().click();
    await contains(/33%/);
    await p
      .locator("main section")
      .first()
      .locator(".item button.grow")
      .first()
      .click();
    await click("Log");
    await fill("kg", "24");
    await fill("actualReps", "12");
    await save();
    await contains(/17%/);
    await click("Exercise");
    await fill("name", "Extra row");
    await fill("muscle", "Back");
    await save();
    await contains(/Extra row/);
    await click("Running");
    await click("Log run");
    await fill("km", "5");
    await fill("min", "25");
    await save();
    await contains(/12 km\/h/);
    await contains(/25:00/);
    await nav("Nutrition");
    await click("Meals & food library");
    await contains(/2,140/);
    await contains(/Snacks/);
    await nav("Progress");
    await click("Measurements");
    for (let name of ["192", "512"]) {
      await p
        .locator("input[type=file]")
        .setInputFiles("public/" + name + ".png");
      await p.locator("img[alt=Progress]").last().waitFor();
      await p.waitForTimeout(300);
    }
    await contains(/24 kg/);
    await click("Transformation");
    assert.equal(await p.locator("main img").count(), 2);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.equal(errors.length, 0);
    console.log(width, "passed");
    await p.close();
  }
} finally {
  await b.close();
}
